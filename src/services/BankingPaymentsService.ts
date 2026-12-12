export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  routingNumber: string;
  accountType: 'CHECKING' | 'SAVINGS' | 'SETTLEMENT' | 'CUSTODIAL';
  currency: string;
  balance: number;
  status: 'ACTIVE' | 'VERIFIED' | 'PENDING';
}

export interface PaymentTransaction {
  id: string;
  sourceBankId: string;
  destinationAccount: string;
  beneficiaryName: string;
  amount: number;
  currency: string;
  rail: 'FEDWIRE' | 'FEDNOW' | 'SWIFT' | 'ACH' | 'RTP';
  status: 'PENDING_APPROVAL' | 'PROCESSING' | 'SETTLED' | 'FAILED' | 'FLAGGED_FOR_REVIEW';
  requiresDualControl: boolean;
  approvedBy?: string;
  timestamp: string;
  auditHash: string;
}

export interface SettlementBatch {
  id: string;
  batchReference: string;
  rail: string;
  totalTransactions: number;
  totalAmount: number;
  currency: string;
  status: 'SETTLED' | 'PENDING_RECONCILIATION' | 'EXCEPTION';
  timestamp: string;
}

class BankingPaymentsEngine {
  private bankAccounts: Map<string, BankAccount> = new Map();
  private payments: PaymentTransaction[] = [];
  private settlements: SettlementBatch[] = [];

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData() {
    const defaultBanks: BankAccount[] = [
      { id: 'BNK-01', bankName: 'JPMorgan Chase Master', accountNumber: '****9921', routingNumber: '021000021', accountType: 'SETTLEMENT', currency: 'USD', balance: 28500000, status: 'VERIFIED' },
      { id: 'BNK-02', bankName: 'Federal Reserve Bank NY', accountNumber: '****1004', routingNumber: '021000018', accountType: 'CUSTODIAL', currency: 'USD', balance: 75000000, status: 'VERIFIED' },
      { id: 'BNK-03', bankName: 'Silicon Valley Bank / First Citizens', accountNumber: '****4402', routingNumber: '121144882', accountType: 'CHECKING', currency: 'USD', balance: 12400000, status: 'VERIFIED' }
    ];
    defaultBanks.forEach(b => this.bankAccounts.set(b.id, b));

    this.payments.push({
      id: 'PAY-2026-9001',
      sourceBankId: 'BNK-01',
      destinationAccount: '****3821 (Citibank NA)',
      beneficiaryName: 'Global Custody Services Ltd',
      amount: 1500000,
      currency: 'USD',
      rail: 'FEDWIRE',
      status: 'SETTLED',
      requiresDualControl: true,
      approvedBy: 'Chief Risk Officer (A. Vance)',
      timestamp: new Date().toISOString(),
      auditHash: '0x8f2a9c11b4e3d2f10982348a1c9e8211'
    });

    this.settlements.push({
      id: 'STL-8801',
      batchReference: 'BATCH-EOD-2026-07-21',
      rail: 'FEDWIRE / FEDNOW',
      totalTransactions: 42,
      totalAmount: 18450000,
      currency: 'USD',
      status: 'SETTLED',
      timestamp: new Date().toISOString()
    });
  }

  public getBankAccounts(): BankAccount[] {
    return Array.from(this.bankAccounts.values());
  }

  public getPayments(): PaymentTransaction[] {
    return this.payments;
  }

  public getSettlements(): SettlementBatch[] {
    return this.settlements;
  }

  public initiatePayment(data: {
    sourceBankId: string;
    destinationAccount: string;
    beneficiaryName: string;
    amount: number;
    currency: string;
    rail: 'FEDWIRE' | 'FEDNOW' | 'SWIFT' | 'ACH' | 'RTP';
  }): PaymentTransaction {
    const bank = this.bankAccounts.get(data.sourceBankId);
    if (!bank) {
      throw new Error('Invalid source bank account ID');
    }
    if (bank.balance < data.amount) {
      throw new Error(`Insufficient funds in bank account ${bank.bankName}. Available: $${bank.balance.toLocaleString()}`);
    }

    const requiresDualControl = data.amount > 500000;
    const payment: PaymentTransaction = {
      id: `PAY-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      sourceBankId: data.sourceBankId,
      destinationAccount: data.destinationAccount,
      beneficiaryName: data.beneficiaryName,
      amount: data.amount,
      currency: data.currency || 'USD',
      rail: data.rail,
      status: requiresDualControl ? 'PENDING_APPROVAL' : 'SETTLED',
      requiresDualControl,
      timestamp: new Date().toISOString(),
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}`
    };

    if (!requiresDualControl) {
      bank.balance -= data.amount;
    }

    this.payments.unshift(payment);
    return payment;
  }

  public approvePayment(paymentId: string, approverName: string): PaymentTransaction {
    const payment = this.payments.find(p => p.id === paymentId);
    if (!payment) throw new Error('Payment not found');
    if (payment.status !== 'PENDING_APPROVAL') throw new Error('Payment is not pending approval');

    const bank = this.bankAccounts.get(payment.sourceBankId);
    if (bank) {
      if (bank.balance < payment.amount) {
        throw new Error('Insufficient bank balance upon approval execution');
      }
      bank.balance -= payment.amount;
    }

    payment.status = 'SETTLED';
    payment.approvedBy = approverName;
    return payment;
  }
}

export const bankingPaymentsEngine = new BankingPaymentsEngine();
