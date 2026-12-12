import crypto from 'crypto';

const BASE_URL = (process.env.PREFLIGHT_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const BEARER_TOKEN = process.env.PREFLIGHT_JWT_TOKEN || '';
const WEBHOOK_SECRET = process.env.WEBHOOK_SIGNING_SECRET || '';

async function checkEndpoint(name: string, url: string, init?: RequestInit) {
  const start = Date.now();
  try {
    const res = await fetch(url, init);
    const text = await res.text();
    let parsed: any = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // plain text body
    }
    const elapsed = Date.now() - start;
    console.log(`[PREFLIGHT] ${name} -> HTTP ${res.status} (${elapsed}ms)`, parsed);
    return res.ok;
  } catch (err: any) {
    console.error(`[PREFLIGHT] ${name} FAILED:`, err.message);
    return false;
  }
}

async function main() {
  console.log(`Running Sentinel Trust OS preflight against ${BASE_URL}`);

  await checkEndpoint('Neon Health', `${BASE_URL}/api/v1/health/neon`);

  if (BEARER_TOKEN) {
    await checkEndpoint('Trial Balance', `${BASE_URL}/api/v1/ledger/trial-balance`, {
      headers: { Authorization: `Bearer ${BEARER_TOKEN}` },
    });
    await checkEndpoint('AI Ledger Audit', `${BASE_URL}/api/v1/ai/audit-ledger`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${BEARER_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entity_id: 'DEFAULT_TRUST' }),
    });
  } else {
    console.log('[PREFLIGHT] Skipping authenticated ledger & AI audit checks (set PREFLIGHT_JWT_TOKEN).');
  }

  if (WEBHOOK_SECRET) {
    const payload = {
      event_id: `evt_preflight_${Date.now()}`,
      provider: 'PREFLIGHT_CHECK',
      event_type: 'SETTLEMENT_VERIFY',
      amount_cents: 100,
    };
    const sig = crypto
      .createHmac('sha256', WEBHOOK_SECRET)
      .update(JSON.stringify(payload))
      .digest('hex');
    await checkEndpoint('Settlement Webhook HMAC', `${BASE_URL}/api/v1/webhooks/settlement`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': sig,
      },
      body: JSON.stringify(payload),
    });
  } else {
    console.log('[PREFLIGHT] Skipping webhook HMAC test (set WEBHOOK_SIGNING_SECRET).');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
