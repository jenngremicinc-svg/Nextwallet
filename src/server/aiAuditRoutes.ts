import { Router, Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { getPool, isDatabaseConfigured } from '../lib/neon';
import { NeonLedgerService } from '../services/NeonLedgerService';

const router = Router();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

/**
 * POST /api/v1/ai/audit-ledger
 * Audits live Neon PostgreSQL trial balances and recent transactions via Gemini structured JSON output.
 */
router.post('/ai/audit-ledger', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ ok: false, error: 'GEMINI_API_KEY is not configured' });
    }
    if (!isDatabaseConfigured()) {
      return res.status(503).json({ ok: false, error: 'DATABASE_URL is not configured for live ledger audits' });
    }

    const entityId = (req.body.entity_id as string) || 'DEFAULT_TRUST';
    const balances = await NeonLedgerService.getTrialBalance(entityId);

    const recentTx = await getPool().query(
      `SELECT id, reference_id, description, status, created_at
       FROM ledger_transactions
       WHERE entity_id = $1
       ORDER BY created_at DESC
       LIMIT 25`,
      [entityId]
    );

    const prompt = `You are a senior fiduciary & trust accounting auditor. Analyze the following live Neon PostgreSQL Trial Balance and recent transactions for entity "${entityId}". Identify any compliance risks, pending holds requiring release, or unusual account concentrations.

Trial Balance: ${JSON.stringify(balances)}
Recent Transactions: ${JSON.stringify(recentTx.rows)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overall_status: { type: Type.STRING, description: 'HEALTHY, WARNING, or CRITICAL' },
            net_position_cents: { type: Type.INTEGER },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  severity: { type: Type.STRING },
                  account_or_ref: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  recommended_action: { type: Type.STRING },
                },
                required: ['severity', 'account_or_ref', 'summary', 'recommended_action'],
              },
            },
          },
          required: ['overall_status', 'net_position_cents', 'findings'],
        },
      },
    });

    const auditReport = JSON.parse(response.text || '{}');
    return res.json({ ok: true, entity_id: entityId, audit: auditReport });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message || 'AI ledger audit failed' });
  }
});

/**
 * POST /api/v1/tax/generate-packet
 * Generates structured IRS filing packet (Form 7203, Schedule K-1, 8038-TC),
 * optionally uploads to Google Drive using OAuth access token, and records in tax_filings.
 */
router.post('/tax/generate-packet', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ ok: false, error: 'GEMINI_API_KEY is not configured' });
    }
    if (!isDatabaseConfigured()) {
      return res.status(503).json({ ok: false, error: 'DATABASE_URL is not configured' });
    }

    const {
      entity_id = 'DEFAULT_TRUST',
      form_type = 'FORM_7203',
      tax_year = 2026,
      google_access_token,
    } = req.body;

    const balances = await NeonLedgerService.getTrialBalance(entity_id);
    const prompt = `Generate a structured tax filing data payload for ${form_type} (Tax Year ${tax_year}) for entity "${entity_id}" derived from this live Trial Balance: ${JSON.stringify(balances)}. Return valid JSON fields matching official IRS line items.`;

    const aiRes = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const filingPayload = JSON.parse(aiRes.text || '{}');
    let driveFileUrl: string | null = null;

    if (google_access_token) {
      const boundary = 'sentinel_tax_packet_boundary_7203';
      const fileName = `${entity_id}_${form_type}_${tax_year}_Packet.json`;
      const metadata = JSON.stringify({ name: fileName, mimeType: 'application/json' });
      const fileContent = JSON.stringify(
        {
          entity_id,
          form_type,
          tax_year,
          generated_at: new Date().toISOString(),
          data: filingPayload,
        },
        null,
        2
      );

      const multipartBody =
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
        `--${boundary}\r\nContent-Type: application/json\r\n\r\n${fileContent}\r\n--${boundary}--`;

      const uploadRes = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${String(google_access_token)}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body: multipartBody,
        }
      );

      if (uploadRes.ok) {
        const uploaded = (await uploadRes.json()) as { id: string; webViewLink?: string };
        driveFileUrl = uploaded.webViewLink || null;
      }
    }

    const saved = await getPool().query(
      `INSERT INTO tax_filings (entity_id, form_type, tax_year, payload, drive_file_url, status)
       VALUES ($1, $2, $3, $4::jsonb, $5, 'READY')
       RETURNING id, entity_id, form_type, tax_year, drive_file_url, status, updated_at`,
      [String(entity_id), String(form_type), Number(tax_year), JSON.stringify(filingPayload), driveFileUrl]
    );

    return res.status(201).json({ ok: true, filing: saved.rows[0], payload: filingPayload });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message || 'Tax packet generation failed' });
  }
});

export default router;
