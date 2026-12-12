import { isDatabaseConfigured, pool, withTransaction } from '../lib/neon';

export interface LedgerLineInput {
  account_code: string;
  direction: 'DEBIT' | 'CREDIT';
  amount_cents: number;
  currency?: string;
}

export interface PostTransactionInput {
  reference_id: string;
  entity_id?: string;
  description: string;
  status?: 'PENDING_HOLD' | 'POSTED';
  metadata?: Record<string, any>;
  lines: LedgerLineInput[];
}

export class NeonLedgerService {
  static async postTransaction(input: PostTransactionInput) {
    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured');
    }
    if (!input.lines || input.lines.length < 2) {
      throw new Error('A double-entry transaction requires at least two lines.');
    }

    let totalDebits = 0;
    let totalCredits = 0;

    for (const line of input.lines) {
      const amount = Number(line.amount_cents);
      if (!line.account_code || !Number.isInteger(amount) || amount <= 0) {
        throw new Error(`Invalid amount_cents on account ${line.account_code || 'UNKNOWN'}`);
      }
      if (line.direction === 'DEBIT') {
        totalDebits += amount;
      } else if (line.direction === 'CREDIT') {
        totalCredits += amount;
      } else {
        throw new Error(`Invalid direction "${line.direction}" on account ${line.account_code}`);
      }
    }

    if (totalDebits !== totalCredits) {
      throw new Error(`Unbalanced transaction: Debits (${totalDebits}) !== Credits (${totalCredits})`);
    }

    return withTransaction(async (client) => {
      const txRes = await client.query(
        `INSERT INTO ledger_transactions (reference_id, entity_id, description, status, metadata)
         VALUES ($1, $2, $3, $4, $5::jsonb)
         RETURNING id, reference_id, entity_id, description, status, created_at`,
        [
          String(input.reference_id),
          String(input.entity_id || 'DEFAULT_TRUST'),
          String(input.description),
          input.status || 'POSTED',
          JSON.stringify(input.metadata || {}),
        ]
      );

      const tx = txRes.rows[0];
      const insertedLines = [];

      for (const line of input.lines) {
        const lineRes = await client.query(
          `INSERT INTO ledger_entries (transaction_id, account_code, direction, amount_cents, currency)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, account_code, direction, amount_cents, currency`,
          [tx.id, line.account_code, line.direction, Number(line.amount_cents), (line.currency || 'USD').slice(0, 3)]
        );
        insertedLines.push(lineRes.rows[0]);
      }

      return { ...tx, lines: insertedLines };
    });
  }

  static async getTrialBalance(entityId?: string) {
    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured');
    }

    const query = entityId
      ? `SELECT e.account_code,
                COALESCE(SUM(CASE WHEN e.direction = 'DEBIT' THEN e.amount_cents ELSE 0 END), 0)::text AS total_debits,
                COALESCE(SUM(CASE WHEN e.direction = 'CREDIT' THEN e.amount_cents ELSE 0 END), 0)::text AS total_credits
         FROM ledger_entries e
         JOIN ledger_transactions t ON t.id = e.transaction_id
         WHERE t.status = 'POSTED' AND t.entity_id = $1
         GROUP BY e.account_code
         ORDER BY e.account_code ASC`
      : `SELECT e.account_code,
                COALESCE(SUM(CASE WHEN e.direction = 'DEBIT' THEN e.amount_cents ELSE 0 END), 0)::text AS total_debits,
                COALESCE(SUM(CASE WHEN e.direction = 'CREDIT' THEN e.amount_cents ELSE 0 END), 0)::text AS total_credits
         FROM ledger_entries e
         JOIN ledger_transactions t ON t.id = e.transaction_id
         WHERE t.status = 'POSTED'
         GROUP BY e.account_code
         ORDER BY e.account_code ASC`;

    const res = await pool.query(query, entityId ? [entityId] : []);
    return res.rows;
  }
}
