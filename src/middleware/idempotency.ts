import { Request, Response, NextFunction } from 'express';
import { getPool, isDatabaseConfigured } from '../lib/neon';

const memoryIdempotencyCache = new Map<string, { status: number; body: any; createdAt: number }>();

export async function checkAndRecordIdempotency(
  key: string,
  endpoint: string
): Promise<{ replay: boolean; status?: number; body?: any }> {
  const scopedKey = `${endpoint}:${key}`;

  if (!isDatabaseConfigured()) {
    const existing = memoryIdempotencyCache.get(scopedKey);
    if (existing) {
      return { replay: true, status: existing.status, body: existing.body };
    }
    return { replay: false };
  }

  const res = await getPool().query(
    'SELECT response_status, response_body FROM idempotency_keys WHERE key = $1 LIMIT 1',
    [scopedKey]
  );
  if (res.rows.length > 0 && res.rows[0].response_status !== null) {
    return {
      replay: true,
      status: Number(res.rows[0].response_status),
      body: res.rows[0].response_body,
    };
  }
  return { replay: false };
}

export async function saveIdempotencyResponse(
  key: string,
  endpoint: string,
  status: number,
  body: any
): Promise<void> {
  const scopedKey = `${endpoint}:${key}`;

  if (!isDatabaseConfigured()) {
    if (memoryIdempotencyCache.size > 1000) {
      const oldestKey = memoryIdempotencyCache.keys().next().value;
      if (oldestKey) memoryIdempotencyCache.delete(oldestKey);
    }
    memoryIdempotencyCache.set(scopedKey, { status, body, createdAt: Date.now() });
    return;
  }

  await getPool().query(
    `INSERT INTO idempotency_keys (key, endpoint, response_status, response_body)
     VALUES ($1, $2, $3, $4::jsonb)
     ON CONFLICT (key) DO UPDATE SET
       response_status = EXCLUDED.response_status,
       response_body = EXCLUDED.response_body`,
    [scopedKey, endpoint, status, JSON.stringify(body ?? {})]
  );
}

/**
 * Express middleware checking `Idempotency-Key` or `X-Idempotency-Key` headers.
 */
export async function enforceIdempotency(req: Request, res: Response, next: NextFunction) {
  const rawKey = (req.header('Idempotency-Key') || req.header('X-Idempotency-Key') || '').trim();
  if (!rawKey) {
    return next();
  }

  const endpoint = req.baseUrl + req.path;
  try {
    const cached = await checkAndRecordIdempotency(rawKey, endpoint);
    if (cached.replay) {
      res.setHeader('X-Idempotent-Replay', 'true');
      return res.status(cached.status || 200).json(cached.body);
    }

    const originalJson = res.json.bind(res);
    res.json = ((body: any) => {
      const statusCode = res.statusCode || 200;
      if (statusCode < 500) {
        void saveIdempotencyResponse(rawKey, endpoint, statusCode, body).catch((err) =>
          console.error('[IDEMPOTENCY] Failed to persist response:', err)
        );
      }
      return originalJson(body);
    }) as typeof res.json;

    return next();
  } catch (err: any) {
    console.error('[IDEMPOTENCY] Middleware lookup failed:', err.message);
    return next();
  }
}
