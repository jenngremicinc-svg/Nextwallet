export interface TrialBalanceEntry {
  account_code: string;
  total_debits: string;
  total_credits: string;
}

export interface LedgerPostLine {
  account_code: string;
  direction: 'DEBIT' | 'CREDIT';
  amount_cents: number;
  currency?: string;
}

export interface LedgerAuditFinding {
  severity: string;
  account_or_ref: string;
  summary: string;
  recommended_action: string;
}

export interface LedgerAuditResponse {
  ok: boolean;
  entity_id: string;
  audit?: {
    overall_status: string;
    net_position_cents: number;
    findings: LedgerAuditFinding[];
  };
  error?: string;
}

function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('jmg_auth_session') : null;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export const sentinelApi = {
  async checkNeonHealth() {
    const res = await fetch('/api/v1/health/neon');
    return res.json();
  },

  async getTrialBalance(entityId?: string): Promise<{ ok: boolean; balances: TrialBalanceEntry[]; error?: string }> {
    const query = entityId ? `?entity_id=${encodeURIComponent(entityId)}` : '';
    const res = await fetch(`/api/v1/ledger/trial-balance${query}`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async postLedgerTransaction(payload: {
    reference_id: string;
    entity_id?: string;
    description: string;
    lines: LedgerPostLine[];
    idempotencyKey?: string;
  }) {
    const idempotencyKey =
      payload.idempotencyKey ||
      (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `idem-${Date.now()}`);

    const res = await fetch('/api/v1/ledger/transactions', {
      method: 'POST',
      headers: getAuthHeaders({ 'Idempotency-Key': idempotencyKey }),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async runAiLedgerAudit(entityId = 'DEFAULT_TRUST'): Promise<LedgerAuditResponse> {
    const res = await fetch('/api/v1/ai/audit-ledger', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ entity_id: entityId }),
    });
    return res.json();
  },

  async generateTaxPacket(params: {
    entity_id?: string;
    form_type: 'FORM_7203' | 'SCHEDULE_K1' | 'FORM_8038_TC';
    tax_year: number;
    google_access_token?: string;
  }) {
    const res = await fetch('/api/v1/tax/generate-packet', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(params),
    });
    return res.json();
  },

  async getXrplStatus() {
    const res = await fetch('/api/xrpl/status', {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async issueXrplIpMpt(payload: {
    network: 'mainnet' | 'testnet';
    issuer?: string;
    pubKeyHex?: string;
    name?: string;
    ticker?: string;
    legalDocText?: string;
    legalDocSha256?: string;
    assetScale?: number;
    maxAmount?: string;
    transferFee?: number;
    metadataUri?: string;
  }) {
    const idempotencyKey =
      typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `xrpl-issue-${Date.now()}`;
    const res = await fetch('/api/xrpl/ip/issue', {
      method: 'POST',
      headers: getAuthHeaders({ 'Idempotency-Key': idempotencyKey }),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async authorizeXrplHolder(payload: {
    network: 'mainnet' | 'testnet';
    issuer?: string;
    pubKeyHex?: string;
    mptIssuanceId: string;
    holder?: string;
    action: 'authorize' | 'unauthorize' | 'lock' | 'unlock';
  }) {
    const res = await fetch('/api/xrpl/ip/authorize', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async snapshotXrplIpHolders(payload: {
    network: 'mainnet' | 'testnet';
    mptIssuanceId: string;
    issuerAddress?: string;
    excludeLocked?: boolean;
    ledgerIndex?: number;
  }) {
    const res = await fetch('/api/xrpl/ip/snapshot', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async payoutXrplRlusd(payload: {
    network: 'mainnet' | 'testnet';
    issuer?: string;
    pubKeyHex?: string;
    mptIssuanceId: string;
    rlusdTotal: number;
    distributionId?: string;
    idempotencyKey?: string;
  }) {
    const idempotencyKey =
      payload.idempotencyKey ||
      (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `xrpl-payout-${Date.now()}`);
    const res = await fetch('/api/xrpl/ip/payout-rlusd', {
      method: 'POST',
      headers: getAuthHeaders({ 'Idempotency-Key': idempotencyKey }),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async clawbackXrplMpt(payload: {
    network: 'mainnet' | 'testnet';
    issuer?: string;
    pubKeyHex?: string;
    mptIssuanceId: string;
    holder: string;
    amount: string;
    reason?: string;
  }) {
    const res = await fetch('/api/xrpl/ip/clawback', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },
};

