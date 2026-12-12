CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS securities (
  ticker VARCHAR(32) PRIMARY KEY,
  parent_ticker VARCHAR(32),
  issuer_name TEXT,
  lei VARCHAR(20),
  ein VARCHAR(15),
  jurisdiction VARCHAR(50),
  instrument_type VARCHAR(50),
  class VARCHAR(50),
  asset_class VARCHAR(100),
  vintage_year INT,
  status VARCHAR(20),
  governing_law VARCHAR(50),
  cusip VARCHAR(12),
  isin VARCHAR(15),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS series_terms (
  ticker VARCHAR(32) PRIMARY KEY REFERENCES securities(ticker),
  series CHAR(1),
  priority INT,
  interest_rate VARCHAR(10),
  interest_type VARCHAR(20),
  payment_frequency VARCHAR(20),
  maturity_date DATE,
  day_count VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY,
  ticker VARCHAR(32),
  action VARCHAR(50),
  actor VARCHAR(100),
  payload JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1. Idempotency Guard (Prevents double-charges & duplicate webhook processing)
CREATE TABLE IF NOT EXISTS idempotency_keys (
  key TEXT PRIMARY KEY,
  endpoint TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  response_status INT,
  response_body JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Double-Entry Ledger Transactions
CREATE TABLE IF NOT EXISTS ledger_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT UNIQUE NOT NULL,
  entity_id TEXT NOT NULL DEFAULT 'DEFAULT_TRUST',
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'POSTED' CHECK (status IN ('PENDING_HOLD', 'POSTED', 'REVERSED')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Double-Entry Ledger Lines (Strict Cents & Direction)
CREATE TABLE IF NOT EXISTS ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES ledger_transactions(id) ON DELETE RESTRICT,
  account_code TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('DEBIT', 'CREDIT')),
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ledger_entries_tx ON ledger_entries(transaction_id);
CREATE INDEX IF NOT EXISTS idx_ledger_entries_account ON ledger_entries(account_code);
CREATE INDEX IF NOT EXISTS idx_ledger_transactions_entity ON ledger_transactions(entity_id);

-- 4. Webhook Event Log (Deduplicated by event_id)
CREATE TABLE IF NOT EXISTS webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tax & Fiduciary Filing Packets (Form 7203, K-1, 8038-TC)
CREATE TABLE IF NOT EXISTS tax_filings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id TEXT NOT NULL,
  form_type TEXT NOT NULL,
  tax_year INT NOT NULL,
  payload JSONB NOT NULL,
  drive_file_url TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'READY', 'FILED')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
