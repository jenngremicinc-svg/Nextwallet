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

-- 6. XRPL Multi-Sig Approval Queue (Web KMS + Android Knox Vault)
CREATE TABLE IF NOT EXISTS xrpl_multisig_proposals (
  proposal_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key VARCHAR(128) UNIQUE NOT NULL,
  source_account VARCHAR(64) NOT NULL,
  destination_account VARCHAR(64) NOT NULL,
  amount_drops BIGINT NOT NULL,
  currency VARCHAR(32) NOT NULL DEFAULT 'XRP',
  issuer VARCHAR(64),
  tx_json JSONB NOT NULL,
  required_weight INT NOT NULL DEFAULT 2,
  current_weight INT NOT NULL DEFAULT 0,
  signatures JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING_SIGNATURES',
  tx_hash VARCHAR(128),
  created_by VARCHAR(128) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours')
);

-- 7. XRPL Native Escrows & Vesting Schedules
CREATE TABLE IF NOT EXISTS xrpl_escrows (
  escrow_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_account VARCHAR(64) NOT NULL,
  destination_account VARCHAR(64) NOT NULL,
  amount_drops BIGINT NOT NULL,
  offer_sequence BIGINT NOT NULL,
  condition_hex VARCHAR(128),
  encrypted_fulfillment TEXT,
  finish_after TIMESTAMPTZ NOT NULL,
  cancel_after TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'LOCKED',
  create_tx_hash VARCHAR(128) NOT NULL,
  settle_tx_hash VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. FinCEN Travel Rule (IVMS101) Compliance Packets
CREATE TABLE IF NOT EXISTS travel_rule_packets (
  packet_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tx_reference VARCHAR(128) UNIQUE NOT NULL,
  usd_equivalent NUMERIC(18, 2) NOT NULL,
  originator_ivms101 JSONB NOT NULL,
  beneficiary_ivms101 JSONB NOT NULL,
  vasp_did VARCHAR(255),
  compliance_status VARCHAR(32) NOT NULL DEFAULT 'VERIFIED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Proof-of-Reserve (PoR) Daily Cryptographic Attestations
CREATE TABLE IF NOT EXISTS proof_of_reserve_attestations (
  attestation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ledger_index BIGINT NOT NULL,
  onchain_assets_drops BIGINT NOT NULL,
  neon_liabilities_drops BIGINT NOT NULL,
  reserve_ratio NUMERIC(10, 6) NOT NULL,
  merkle_root VARCHAR(128) NOT NULL,
  kms_signature TEXT NOT NULL,
  attested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

