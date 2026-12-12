
import { 
  DebtInstrument, 
  AuditEnvelope, 
  AuditEventType, 
  TokenHolder, 
  UserState, 
  PayoutCard,
  Token,
  Loan,
  LoanStatus,
  PayoutTransaction,
  Asset,
  Delegate
} from '../types';
import { liveDebtInstruments, liveTokenHolders, liveLoans, CAF_AGENT_ID, livePayoutTransactions, liveAssets } from '../liveData';

interface SystemState {
  debtInstruments: DebtInstrument[];
  auditLogs: AuditEnvelope[];
  tokenHolders: TokenHolder[];
  payoutCards: PayoutCard[];
  payoutTransactions: PayoutTransaction[];
  assets: Asset[];
  loans: Loan[];
  user: UserState;
  delegates: Delegate[];
}

const STORAGE_KEY = 'centurion_forensic_ledger_v1';

class BackendCore {
  private state: SystemState;

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): SystemState {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure all keys are present, add defaults for new keys
        return {
          ...this.getDefaultState(),
          ...parsed,
        };
      } catch (e) {
        console.error("Forensic Load Failed, reverting to default context.", e);
      }
    }

    return this.getDefaultState();
  }
  
  private getDefaultState(): SystemState {
    return {
      debtInstruments: [],
      auditLogs: [],
      tokenHolders: [],
      loans: [],
      assets: [],
      payoutCards: [],
      payoutTransactions: [],
      delegates: [],
      user: {
        role: 'Admin',
        isVerified: true,
        walletConnected: true,
        walletAddress: '0xf7858c44cddb6a900fa2b58aec7efb125889e49d',
        entityName: 'JENNIFER MARIE GARCIA REMIC INC',
        cafAgentId: CAF_AGENT_ID
      }
    };
  }

  private saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  public getState(): SystemState {
    return this.state;
  }

  public onboardAsset(assetData: Omit<Asset, 'id' | 'documents' | 'trusteeApproval'>): Asset {
    const newAsset: Asset = {
        ...assetData,
        id: `ast-${Math.floor(Math.random() * 900 + 100).toString()}`,
        documents: [],
        trusteeApproval: false,
    };
    this.state.assets.unshift(newAsset);
    this.logTransaction({
        type: AuditEventType.ASSET_ONBOARDED,
        txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
        blockNumber: 12560900 + this.state.auditLogs.length,
        network: 'MONAD MAINNET',
        gasUsed: '0.0021 MONAD',
        origin: 'VAULT_MANAGER_UI',
        destination: 'ASSET_REGISTRY',
        amount: `$${newAsset.value.toLocaleString()}`,
        status: 'CONFIRMED',
        metadata: { assetName: newAsset.name, assetType: newAsset.type, jurisdiction: newAsset.jurisdiction }
    });
    this.saveState();
    return newAsset;
  }

  public originateLoan(loan: Loan) {
    this.state.loans.unshift(loan);
    this.saveState();
  }

  public updateLoanStatus(loanId: string, status: LoanStatus) {
    const loan = this.state.loans.find(l => l.id === loanId);
    if (loan) {
      const oldStatus = loan.status;
      loan.status = status;
      this.saveState();

      this.logTransaction({
        type: AuditEventType.SYSTEM_ACCESS,
        txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
        blockNumber: 52847500,
        network: 'MONAD MAINNET',
        gasUsed: '0.048 MONAD',
        origin: 'LOAN_FACILITY_CONTROLLER',
        destination: loanId,
        amount: `STATUS_CHANGE: ${oldStatus} -> ${status}`,
        status: 'CONFIRMED'
      });
    }
  }

  public logTransaction(log: Omit<AuditEnvelope, 'id' | 'timestamp' | 'cafAgentId'>) {
    const envelope: AuditEnvelope = {
      ...log,
      id: `AE-${Math.floor(Math.random() * 1000000)}`,
      timestamp: new Date().toISOString(),
      cafAgentId: this.state.user.cafAgentId
    };
    this.state.auditLogs.unshift(envelope);
    this.saveState();
    return envelope;
  }

  public executeWaterfallSweep(amount: number) {
    const distributions = [
      { name: 'Trustee & Agent Fees', amount: amount * 0.01, priority: 1 },
      { name: 'Super-Senior Notes', amount: amount * 0.50, priority: 2 },
      { name: 'Senior Secured Notes', amount: amount * 0.30, priority: 3 },
      { name: 'Junior Tranches', amount: amount * 0.19, priority: 4 },
    ];

    this.logTransaction({
      type: AuditEventType.WATERFALL_DISTRIBUTION,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
      blockNumber: 52847391,
      network: 'MONAD MAINNET',
      gasUsed: '0.042 MONAD',
      origin: 'REMIC MASTER VAULT',
      destination: 'FIDUCIARY WALLET MESH',
      amount: `$${amount.toLocaleString()}`,
      status: 'CONFIRMED'
    });

    const holder = this.state.tokenHolders.find(h => h.id === 'h-01');
    if (holder) {
      holder.totalValue += amount;
      this.saveState();
    }

    return distributions;
  }

  public updateCardPocket(cardId: string, pocketId: string, newBalance: number) {
    const card = this.state.payoutCards.find(c => c.id === cardId);
    if (card) {
      const pocket = card.pockets.find(p => p.id === pocketId);
      if (pocket) {
        pocket.balance = newBalance;
        pocket.lastUpdated = new Date().toISOString();
        card.balance = card.pockets.reduce((sum, p) => sum + p.balance, 0);
        this.saveState();
      }
    }
  }

  public addDelegate(name: string, role: string): void {
    const delegate: Delegate = {
      id: `dlg-${Math.random().toString(36).substr(2, 6)}`,
      name,
      role,
      status: 'ACTIVE'
    };
    this.state.delegates.push(delegate);
    this.saveState();
    this.logTransaction({
      type: AuditEventType.SYSTEM_ACCESS,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
      blockNumber: 52847600,
      network: 'MONAD MAINNET',
      gasUsed: '0.001 MONAD',
      origin: 'ADMIN_CONSOLE',
      destination: 'DELEGATE_REGISTRY',
      amount: `ADD_DELEGATE: ${name}`,
      status: 'CONFIRMED'
    });
  }
}

export const backendCore = new BackendCore();
