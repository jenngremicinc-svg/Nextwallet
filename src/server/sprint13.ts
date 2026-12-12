import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

const MOCK_NET_WORTH = {
  totalAssets: 52450000,
  totalLiabilities: 1200000,
  netWorth: 51250000,
  lastUpdated: new Date().toISOString(),
  breakdown: [
    { id: 'cat-1', category: 'Corporate Equity', value: 25000000, percentage: 47.6, trend: '+5.2%' },
    { id: 'cat-2', category: 'Intellectual Property', value: 12500000, percentage: 23.8, trend: '+12.0%' },
    { id: 'cat-3', category: 'Cash & Treasury', value: 8500000, percentage: 16.2, trend: '-1.5%' },
    { id: 'cat-4', category: 'Brokerage & Investments', value: 4200000, percentage: 8.0, trend: '+2.1%' },
    { id: 'cat-5', category: 'Digital Assets', value: 1750000, percentage: 3.3, trend: '+8.4%' },
    { id: 'cat-6', category: 'Vault Physical Assets', value: 500000, percentage: 1.1, trend: '0.0%' }
  ]
};

const MOCK_ASSET_REGISTRY = [
  { id: 'ar-01', name: '82% OmniTrust Ecosystems Shares', type: 'Corporate Equity', custodian: 'Internal Ledger', value: 25000000, status: 'VERIFIED' },
  { id: 'ar-02', name: 'Sovereign Trust OS IP', type: 'Intellectual Property', custodian: 'Self-Custody (Vault)', value: 10000000, status: 'VERIFIED' },
  { id: 'ar-03', name: 'Fidelity Revocable Trust Acc', type: 'Brokerage', custodian: 'Fidelity Investments', value: 4200000, status: 'SYNCED' },
  { id: 'ar-04', name: 'Treasury Operating Cash', type: 'Cash', custodian: 'Fiserv Banking', value: 8500000, status: 'SYNCED' },
  { id: 'ar-05', name: 'BTC Institutional Cold Storage', type: 'Digital Assets', custodian: 'Fireblocks', value: 1750000, status: 'SYNCED' },
  { id: 'ar-06', name: 'Physical Gold Bullion (12oz)', type: 'Vault Assets', custodian: 'Sovereign Vault', value: 25000, status: 'VERIFIED' }
];

const MOCK_INSTITUTIONS = [
  { id: 'inst-1', name: 'Fiserv', type: 'Banking & Treasury', status: 'CONNECTED', lastSync: new Date().toISOString(), accounts: 3 },
  { id: 'inst-2', name: 'Fidelity', type: 'Brokerage & Investments', status: 'CONNECTED', lastSync: new Date(Date.now() - 3600000).toISOString(), accounts: 2 },
  { id: 'inst-3', name: 'Fireblocks', type: 'Digital Asset Custody', status: 'CONNECTED', lastSync: new Date(Date.now() - 1800000).toISOString(), accounts: 4 },
  { id: 'inst-4', name: 'DocuSign', type: 'Legal & E-Signature', status: 'CONNECTED', lastSync: new Date(Date.now() - 86400000).toISOString(), accounts: 1 },
  { id: 'inst-5', name: 'Persona', type: 'Identity & KYC', status: 'CONNECTED', lastSync: new Date(Date.now() - 43200000).toISOString(), accounts: 1 }
];

const MOCK_FAMILY_OFFICE_ROLES = [
  { id: 'role-1', name: 'Jennifer Marie Garcia', role: 'Grantor & Primary Trustee', access: 'FULL_ADMIN', status: 'ACTIVE' },
  { id: 'role-4', name: 'A. Chen (CPA)', role: 'Tax Advisor', access: 'READ_ONLY_FINANCIALS', status: 'ACTIVE' },
  { id: 'role-5', name: 'R. Wright (Esq)', role: 'Legal Counsel', access: 'READ_ONLY_LEGAL', status: 'ACTIVE' }
];

const MOCK_AI_EXECUTIVE_ADVISOR = [
  { id: 'adv-1', category: 'PORTFOLIO_PERFORMANCE', query: 'How has trust net worth changed over the last year?', response: 'Trust Net Worth has increased by 18.4% ($7.95M) year-over-year, primarily driven by the IP valuation increase of Sovereign Trust OS and the recent Series A equity recalculation.', timestamp: new Date().toISOString() },
  { id: 'adv-2', category: 'RISK_MANAGEMENT', query: 'Which assets are underperforming?', response: 'The Cash & Treasury segment is currently underperforming inflation benchmarks by 1.2%. Consider sweeping $2M excess operating cash into short-term T-bills or high-yield brokerage sweeps via the Fidelity connector.', timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: 'adv-3', category: 'COMPLIANCE', query: 'What compliance items expire in the next 30 days?', response: 'One item requires attention: Legal Entity Identifier (LEI) renewal for the trust is due in 24 days.', timestamp: new Date(Date.now() - 172800000).toISOString() }
];

export function registerSprint13Routes(app: Express, db: Firestore | null) {
  app.get('/api/v1/wealth/net-worth', async (req: Request, res: Response) => {
    try {
      res.json(MOCK_NET_WORTH);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch net worth data' });
    }
  });

  app.get('/api/v1/wealth/asset-registry', async (req: Request, res: Response) => {
    try {
      res.json({ assets: MOCK_ASSET_REGISTRY });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch asset registry' });
    }
  });

  app.get('/api/v1/wealth/institutions', async (req: Request, res: Response) => {
    try {
      res.json({ institutions: MOCK_INSTITUTIONS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch institutions' });
    }
  });

  app.get('/api/v1/wealth/family-office', async (req: Request, res: Response) => {
    try {
      res.json({ members: MOCK_FAMILY_OFFICE_ROLES });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch family office roles' });
    }
  });

  app.get('/api/v1/wealth/ai-advisor', async (req: Request, res: Response) => {
    try {
      res.json({ insights: MOCK_AI_EXECUTIVE_ADVISOR });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch AI executive advisor insights' });
    }
  });
}
