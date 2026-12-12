import { Router, Request, Response } from 'express';

export const financialProductsRouter = Router();

// --- PRODUCT CATALOG ---
financialProductsRouter.get('/products', (req: Request, res: Response) => {
  res.json({
    products: [
      { id: 'PRD-01', name: 'Trust Checking', type: 'Deposit', aum: '$45M', accounts: 124, status: 'ACTIVE' },
      { id: 'PRD-02', name: 'Yield Bearing Escrow', type: 'Escrow', aum: '$120M', accounts: 42, status: 'ACTIVE' },
      { id: 'PRD-03', name: 'Institutional Stablecoin Wallet', type: 'Digital Asset', aum: '$85M', accounts: 24, status: 'BETA' },
    ]
  });
});

// --- PAYMENT HUB ---
financialProductsRouter.get('/payments/recent', (req: Request, res: Response) => {
  res.json({
    metrics: {
      volume24h: '$4.2M',
      completed: 142,
      processing: 18,
      failed: 2
    },
    payments: [
      { id: 'PAY-8812', type: 'Wire', amount: '$45,000.00', dest: 'JPMorgan Chase (****8192)', status: 'COMPLETED', date: 'Just now' },
      { id: 'PAY-8813', type: 'ACH', amount: '$12,400.00', dest: 'Bank of America (****1124)', status: 'PROCESSING', date: '5m ago' },
      { id: 'PAY-8814', type: 'Internal', amount: '$5,000.00', dest: 'Escrow Account (ESC-491)', status: 'COMPLETED', date: '12m ago' },
      { id: 'PAY-8815', type: 'Digital Asset', amount: '50,000 USDC', dest: '0x8f...1a4', status: 'PENDING_APPROVAL', date: '1h ago' },
      { id: 'PAY-8816', type: 'Wire', amount: '$1,250,000.00', dest: 'Goldman Sachs (****9912)', status: 'FAILED', date: '2h ago' }
    ]
  });
});

// --- CARD MANAGEMENT ---
financialProductsRouter.get('/cards/status', (req: Request, res: Response) => {
  res.json({
    activeCards: 4,
    frozenCards: 0,
    recentActivity: [
      { id: 1, merchant: 'AWS EMEA', amount: '-$145.20', date: 'Today, 14:32', status: 'Approved' },
      { id: 2, merchant: 'GitHub Inc.', amount: '-$24.00', date: 'Yesterday', status: 'Approved' },
      { id: 3, merchant: 'Equinix Datacenter', amount: '-$1,250.00', date: '15 Jul 2026', status: 'Approved' },
      { id: 4, merchant: 'Unknown Terminal', amount: '-$500.00', date: '14 Jul 2026', status: 'Declined (Limit)' }
    ]
  });
});

// --- BILLING & COLLECTIONS ---
financialProductsRouter.get('/billing/invoices', (req: Request, res: Response) => {
  res.json({
    metrics: {
      outstanding: '$12,400.00',
      overdue: '$8,250.00',
      collectedYTD: '$145,200.00'
    },
    invoices: [
      { id: 'INV-2026-001', client: 'Alpha Trust Partners', amount: '$4,500.00', date: '2026-07-01', status: 'PAID' },
      { id: 'INV-2026-002', client: 'Omega Holdings LLC', amount: '$12,400.00', date: '2026-07-15', status: 'SENT' },
      { id: 'INV-2026-003', client: 'Sigma Family Office', amount: '$8,250.00', date: '2026-06-01', status: 'OVERDUE' },
    ]
  });
});

// --- PAYMENT INTELLIGENCE ---
financialProductsRouter.get('/intelligence/insights', (req: Request, res: Response) => {
  res.json({
    forecast: {
      next7Days: '+$24,500.00',
      trend: 'UP'
    },
    insights: [
      { 
        id: 'ins-1', 
        type: 'OPTIMIZATION', 
        title: 'Liquidity Optimization Suggestion', 
        description: 'Based on upcoming scheduled mandate debits ($1,240.00 on Jul 22) and historical card spend ($4,500/mo), we recommend shifting $10,000 from the Yield Escrow into Liquid Cash to avoid potential overdraft and maximize yield retention.',
        actionable: true 
      },
      { 
        id: 'ins-2', 
        type: 'RISK', 
        title: 'Anomaly Detected', 
        description: 'A wire transfer attempt of $1,250,000 to Goldman Sachs was flagged and blocked due to a deviation from the established 30-day geographical footprint (Origin: SG). Awaiting manual review in the Governance Hub.',
        actionable: false 
      }
    ]
  });
});
