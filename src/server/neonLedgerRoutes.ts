import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { getPool, isDatabaseConfigured } from '../lib/neon';
import { enforceIdempotency } from '../middleware/idempotency';
import { NeonLedgerService } from '../services/NeonLedgerService';

export const neonLedgerRouter = Router();
export const neonPublicRouter = Router();

/**
 * GET /api/v1/health/neon
 * Verifies live Neon PostgreSQL connectivity.
 */
neonPublicRouter.get('/health/neon', async (_req: Request, res: Response) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({ status: 'unconfigured', message: 'DATABASE_URL is not set' });
  }
  try {
    const result = await getPool().query('SELECT NOW() AS db_time');
    return res.json({ status: 'ok', database: 'neon', db_time: result.rows[0].db_time });
  } catch (err: any) {
    return res.status(503).json({ status: 'error', message: err.message });
  }
});

/**
 * POST /api/v1/webhooks/settlement
 * HMAC-SHA256 verified settlement webhook with SQL webhook_events deduplication.
 */
neonPublicRouter.post('/webhooks/settlement', async (req: Request, res: Response) => {
  const signature = (req.headers['x-webhook-signature'] as string | undefined)?.trim() || '';
  const secret = process.env.WEBHOOK_SIGNING_SECRET || '';

  if (process.env.NODE_ENV === 'production' && !secret) {
    return res.status(503).json({ error: 'WEBHOOK_SIGNING_SECRET is not configured' });
  }

  if (secret) {
    const expectedHex = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');
    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedHex, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(401).json({ error: 'Invalid webhook HMAC signature' });
    }
  }

  const { event_id, provider, event_type, amount_cents, reference_id } = req.body;
  if (!event_id || !amount_cents) {
    return res.status(400).json({ error: 'Missing event_id or amount_cents' });
  }

  if (!isDatabaseConfigured()) {
    return res.status(503).json({ ok: false, error: 'DATABASE_URL is not configured' });
  }

  try {
    const dedup = await getPool().query(
      `INSERT INTO webhook_events (provider, event_id, event_type, payload)
       VALUES ($1, $2, $3, $4::jsonb)
       ON CONFLICT (event_id) DO NOTHING
       RETURNING id`,
      [provider || 'PAYMENT_RAIL', String(event_id), event_type || 'SETTLEMENT', JSON.stringify(req.body)]
    );

    if (dedup.rowCount === 0) {
      return res.status(200).json({ ok: true, status: 'duplicate_ignored' });
    }

    const tx = await NeonLedgerService.postTransaction({
      reference_id: reference_id || `WH-${event_id}`,
      description: `Live settlement (${provider || 'RAIL'}: ${event_type || 'SETTLEMENT'})`,
      status: 'POSTED',
      metadata: { event_id, provider },
      lines: [
        { account_code: '1010-CLEARING-CASH', direction: 'DEBIT', amount_cents: Number(amount_cents) },
        { account_code: '2010-TRUST-LIABILITY', direction: 'CREDIT', amount_cents: Number(amount_cents) },
      ],
    });

    return res.status(200).json({ ok: true, transaction_id: tx.id });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message || 'Settlement webhook failed' });
  }
});

/**
 * GET /trial-balance
 * Aggregates debits and credits from Neon PostgreSQL ledger_entries.
 */
neonLedgerRouter.get('/trial-balance', async (req: Request, res: Response) => {
  try {
    if (!isDatabaseConfigured()) {
      return res.status(503).json({
        ok: false,
        error: 'DATABASE_URL is not configured for Neon PostgreSQL ledger queries',
      });
    }

    const entityId = (req.query.entity_id as string | undefined)?.trim();
    const balances = await NeonLedgerService.getTrialBalance(entityId);
    return res.json({ ok: true, balances });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message || 'Trial balance query failed' });
  }
});

/**
 * POST /transactions
 * ACID double-entry posting enforced inside a single PostgreSQL transaction.
 */
neonLedgerRouter.post('/transactions', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    if (!isDatabaseConfigured()) {
      return res.status(503).json({
        ok: false,
        error: 'DATABASE_URL is not configured for Neon PostgreSQL ledger postings',
      });
    }

    const tx = await NeonLedgerService.postTransaction(req.body);
    return res.status(201).json({
      ok: true,
      transactionId: tx.id,
      reference_id: tx.reference_id,
      transaction: tx,
    });
  } catch (err: any) {
    const isDuplicate = err?.code === '23505';
    const isValidation =
      err?.message?.includes('Unbalanced') ||
      err?.message?.includes('requires') ||
      err?.message?.includes('Invalid');
    return res.status(isDuplicate ? 409 : isValidation ? 422 : 500).json({
      ok: false,
      error: isDuplicate ? 'Duplicate reference_id' : err.message || 'Ledger posting failed',
    });
  }
});
