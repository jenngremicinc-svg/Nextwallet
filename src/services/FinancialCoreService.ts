export interface ChartOfAccount {
  code: string;
  name: string;
  type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
  currency: string;
  balance: number;
}

export interface JournalEntryLine {
  accountCode: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  reference: string;
  lines: JournalEntryLine[];
  status: 'POSTED' | 'PENDING_APPROVAL' | 'REJECTED';
  auditHash: string;
}

export interface TreasuryAccount {
  id: string;
  name: string;
  bank: string;
  accountNumber: string;
  currency: string;
  balance: number;
  availableLiquidity: number;
  status: 'ACTIVE' | 'FROZEN';
}

export interface InternalTransfer {
  id: string;
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  currency: string;
  status: 'PENDING_APPROVAL' | 'COMPLETED' | 'FAILED';
  approvalRequired: boolean;
  timestamp: string;
  auditHash: string;
}

export interface ReconciliationException {
  id: string;
  entityType: 'GATEWAY_SETTLEMENT' | 'BANK_STATEMENT' | 'LEDGER_ENTRY';
  referenceId: string;
  discrepancyAmount: number;
  currency: string;
  reason: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED';
  timestamp: string;
}

export interface RiskEvaluationRequest {
  gatewayId: string;
  amount: number;
  currency: string;
  originCountry: string;
  customerEmail: string;
  isDuplicate?: boolean;
}

export interface RiskEvaluationResult {
  allowed: boolean;
  riskScore: number;
  actionRequired: 'APPROVE' | 'HOLD_FOR_REVIEW' | 'BLOCK';
  reason: string;
}

class FinancialCoreEngine {
  private accounts: Map<string, ChartOfAccount> = new Map();
  private journalEntries: JournalEntry[] = [];
  private treasuryAccounts: Map<string, TreasuryAccount> = new Map();
  private transfers: InternalTransfer[] = [];
  private exceptions: ReconciliationException[] = [];

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData() {
    // Chart of Accounts
    const defaultCoa: ChartOfAccount[] = [
      { code: '1010', name: 'Operating Cash - JPM Chase', type: 'ASSET', currency: 'USD', balance: 14250000.00 },
      { code: '1020', name: 'Reserve Vault - Federal Reserve', type: 'ASSET', currency: 'USD', balance: 50000000.00 },
      { code: '1030', name: 'Gateway Clearing Account - Stripe/Adyen', type: 'ASSET', currency: 'USD', balance: 3420000.00 },
      { code: '2010', name: 'Client Trust Deposits Payable', type: 'LIABILITY', currency: 'USD', balance: 45000000.00 },
      { code: '3010', name: 'Sovereign Capital & Retained Earnings', type: 'EQUITY', currency: 'USD', balance: 22670000.00 },
      { code: '4010', name: 'Platform Processing Revenue', type: 'REVENUE', currency: 'USD', balance: 1845000.00 },
      { code: '5010', name: 'Gateway Processing Fees', type: 'EXPENSE', currency: 'USD', balance: 125000.00 }
    ];
    defaultCoa.forEach(acc => this.accounts.set(acc.code, acc));

    // Treasury Accounts
    const defaultTreasury: TreasuryAccount[] = [
      { id: 'tr_jpm_01', name: 'Operating Master', bank: 'JPMorgan Chase', accountNumber: '****4921', currency: 'USD', balance: 14250000, availableLiquidity: 14000000, status: 'ACTIVE' },
      { id: 'tr_fed_02', name: 'Federal Reserve Settlement', bank: 'Federal Reserve Bank', accountNumber: '****8810', currency: 'USD', balance: 50000000, availableLiquidity: 50000000, status: 'ACTIVE' },
      { id: 'tr_svb_03', name: 'Secondary Liquidity Reserve', bank: 'Silicon Valley Bank / First Citizens', accountNumber: '****3012', currency: 'USD', balance: 8500000, availableLiquidity: 8000000, status: 'ACTIVE' }
    ];
    defaultTreasury.forEach(t => this.treasuryAccounts.set(t.id, t));

    // Initial Journal Entry
    this.journalEntries.push({
      id: 'JE-2026-0001',
      date: new Date().toISOString(),
      description: 'Initial Sovereign Trust Capital & Operating Fund capitalization',
      reference: 'INIT-CAP-001',
      lines: [
        { accountCode: '1010', debit: 14250000, credit: 0 },
        { accountCode: '1020', debit: 50000000, credit: 0 },
        { accountCode: '3010', debit: 0, credit: 64250000 }
      ],
      status: 'POSTED',
      auditHash: '0x4a8f9c2d11e83b4a9281f6d3910248a1'
    });

    // Reconciliation Exceptions
    this.exceptions.push({
      id: 'EX-9012',
      entityType: 'GATEWAY_SETTLEMENT',
      referenceId: 'st_batch_9921',
      discrepancyAmount: 142.50,
      currency: 'USD',
      reason: 'Unmatched gateway fee deduction on Adyen batch settlement',
      status: 'OPEN',
      timestamp: new Date().toISOString()
    });
  }

  public getChartOfAccounts(): ChartOfAccount[] {
    return Array.from(this.accounts.values());
  }

  public getJournalEntries(): JournalEntry[] {
    return this.journalEntries;
  }

  public getTreasuryAccounts(): TreasuryAccount[] {
    return Array.from(this.treasuryAccounts.values());
  }

  public getInternalTransfers(): InternalTransfer[] {
    return this.transfers;
  }

  public getReconciliationExceptions(): ReconciliationException[] {
    return this.exceptions;
  }

  // Posting Engine: Every financial event must post balanced debits and credits
  public postJournalEntry(entry: { description: string; reference: string; lines: JournalEntryLine[] }): JournalEntry {
    const totalDebit = entry.lines.reduce((acc, l) => acc + l.debit, 0);
    const totalCredit = entry.lines.reduce((acc, l) => acc + l.credit, 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error(`Unbalanced journal entry: Total Debits ($${totalDebit.toFixed(2)}) must equal Total Credits ($${totalCredit.toFixed(2)}).`);
    }

    // Verify accounts exist
    for (const line of entry.lines) {
      if (!this.accounts.has(line.accountCode)) {
        throw new Error(`Account code ${line.accountCode} does not exist in Chart of Accounts.`);
      }
    }

    const needsApproval = totalDebit > 1000000;
    const newJe: JournalEntry = {
      id: `JE-2026-${String(this.journalEntries.length + 1).padStart(4, '0')}`,
      date: new Date().toISOString(),
      description: entry.description,
      reference: entry.reference,
      lines: entry.lines,
      status: needsApproval ? 'PENDING_APPROVAL' : 'POSTED',
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}`
    };

    if (newJe.status === 'POSTED') {
      // Update account balances
      entry.lines.forEach(l => {
        const acc = this.accounts.get(l.accountCode);
        if (acc) {
          if (acc.type === 'ASSET' || acc.type === 'EXPENSE') {
            acc.balance += l.debit - l.credit;
          } else {
            acc.balance += l.credit - l.debit;
          }
        }
      });
    }

    this.journalEntries.unshift(newJe);
    return newJe;
  }

  // Enterprise Risk Engine Evaluation
  public evaluateRisk(req: RiskEvaluationRequest): RiskEvaluationResult {
    let riskScore = 0.01;
    let reasons: string[] = [];

    if (req.amount > 500000) {
      riskScore += 0.25;
      reasons.push('High amount threshold exceeded ($500k)');
    }

    if (req.isDuplicate) {
      riskScore += 0.60;
      reasons.push('Potential duplicate transaction detected');
    }

    if (['IR', 'KP', 'SY', 'CU'].includes(req.originCountry)) {
      riskScore += 0.90;
      reasons.push('High-risk sanctions jurisdiction');
    }

    let actionRequired: 'APPROVE' | 'HOLD_FOR_REVIEW' | 'BLOCK' = 'APPROVE';
    if (riskScore >= 0.8) {
      actionRequired = 'BLOCK';
    } else if (riskScore >= 0.3) {
      actionRequired = 'HOLD_FOR_REVIEW';
    }

    return {
      allowed: actionRequired !== 'BLOCK',
      riskScore: Number(riskScore.toFixed(2)),
      actionRequired,
      reason: reasons.length > 0 ? reasons.join('; ') : 'Passed standard velocity and anomaly checks'
    };
  }

  // Payment Orchestrator & Routing
  public routePayment(amount: number, currency: string, region: string): { selectedGateway: string; routingReason: string; estimatedFee: number } {
    if (currency === 'INR') {
      return { selectedGateway: 'upi', routingReason: 'Optimized local rail for INR (Zero MDR)', estimatedFee: 0 };
    }
    if (amount > 1000000) {
      return { selectedGateway: 'fedwire', routingReason: 'High value wire routing via Fedwire Funds Service', estimatedFee: 12.50 };
    }
    if (region === 'EU' || currency === 'EUR') {
      return { selectedGateway: 'adyen', routingReason: 'Optimized European acquiring and interchange', estimatedFee: amount * 0.015 + 0.10 };
    }
    return { selectedGateway: 'stripe', routingReason: 'Standard global routing via Stripe acquiring engine', estimatedFee: amount * 0.029 + 0.30 };
  }

  // Treasury Fund Transfers
  public executeTransfer(sourceId: string, destId: string, amount: number): InternalTransfer {
    const src = this.treasuryAccounts.get(sourceId);
    const dest = this.treasuryAccounts.get(destId);

    if (!src || !dest) {
      throw new Error('Invalid source or destination treasury account.');
    }
    if (src.availableLiquidity < amount) {
      throw new Error(`Insufficient liquidity in source treasury account ${src.name}. Available: $${src.availableLiquidity.toLocaleString()}`);
    }

    src.balance -= amount;
    src.availableLiquidity -= amount;
    dest.balance += amount;
    dest.availableLiquidity += amount;

    const approvalRequired = amount > 2000000;
    const transfer: InternalTransfer = {
      id: `TRF-${Math.floor(100000 + Math.random() * 900000)}`,
      sourceAccountId: sourceId,
      destinationAccountId: destId,
      amount,
      currency: src.currency,
      status: approvalRequired ? 'PENDING_APPROVAL' : 'COMPLETED',
      approvalRequired,
      timestamp: new Date().toISOString(),
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`
    };

    this.transfers.unshift(transfer);
    return transfer;
  }

  public getFinancialStatements() {
    const coa = this.getChartOfAccounts();
    const assets = coa.filter(c => c.type === 'ASSET').reduce((sum, c) => sum + c.balance, 0);
    const liabilities = coa.filter(c => c.type === 'LIABILITY').reduce((sum, c) => sum + c.balance, 0);
    const equity = coa.filter(c => c.type === 'EQUITY').reduce((sum, c) => sum + c.balance, 0);
    const revenue = coa.filter(c => c.type === 'REVENUE').reduce((sum, c) => sum + c.balance, 0);
    const expenses = coa.filter(c => c.type === 'EXPENSE').reduce((sum, c) => sum + c.balance, 0);

    return {
      balanceSheet: {
        totalAssets: assets,
        totalLiabilities: liabilities,
        totalEquity: equity,
        balanced: Math.abs(assets - (liabilities + equity)) < 1.0
      },
      incomeStatement: {
        totalRevenue: revenue,
        totalExpenses: expenses,
        netIncome: revenue - expenses
      }
    };
  }
}

export const financialCoreEngine = new FinancialCoreEngine();
