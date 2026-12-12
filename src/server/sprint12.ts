import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { collection, getDocs, addDoc, logger } from '../services/FirestoreService';

let MOCK_IP_PORTFOLIO = [
  { id: 'ip-01', name: 'Sovereign Trust OS', type: 'Software Platform', status: 'COMPLETED', ownership: 'Revocable Living Trust', share: 100, estimatedValue: 25000000, revenue: 428050, repo: 'github.com/sovereign/trust-os', hash: 'sha256:7f83b165...9d41' },
  { id: 'ip-02', name: 'Software Product #2', type: 'Software Application', status: 'COMPLETED', ownership: 'Corporate Entity', share: 100, estimatedValue: 5000000, revenue: 120000, repo: 'github.com/sovereign/prod-2', hash: 'sha256:1a2b3c4d...5e6f' },
  { id: 'ip-03', name: 'Software Product #3', type: 'Software Application', status: 'COMPLETED', ownership: 'Corporate Entity', share: 100, estimatedValue: 4500000, revenue: 95000, repo: 'github.com/sovereign/prod-3', hash: 'sha256:8b9c0d1e...2f3a' },
  { id: 'ip-04', name: 'Software Product #4', type: 'Software Application', status: 'IN_DEVELOPMENT', ownership: 'Revocable Living Trust', share: 82, estimatedValue: 2000000, revenue: 0, repo: 'github.com/sovereign/prod-4', hash: 'PENDING' },
  { id: 'ip-05', name: 'Software Product #5', type: 'Software Application', status: 'IN_DEVELOPMENT', ownership: 'Revocable Living Trust', share: 82, estimatedValue: 1500000, revenue: 0, repo: 'github.com/sovereign/prod-5', hash: 'PENDING' }
];

const MOCK_EQUITY_CAP_TABLE = [
  { id: 'eq-01', entity: 'Garcia Trust Holding LLC', class: 'Common', shares: 820000, percentage: 82.0, owner: 'Revocable Living Trust', issuedDate: '2024-01-15' },
  { id: 'eq-02', entity: 'Garcia Trust Holding LLC', class: 'Common', shares: 100000, percentage: 10.0, owner: 'Founder A', issuedDate: '2024-01-15' },
  { id: 'eq-03', entity: 'Garcia Trust Holding LLC', class: 'Common', shares: 80000, percentage: 8.0, owner: 'Employee Pool', issuedDate: '2024-01-15' },
  { id: 'eq-04', entity: 'OmniTrust Ecosystems Inc', class: 'Preferred Series A', shares: 1500000, percentage: 100.0, owner: 'Revocable Living Trust', issuedDate: '2025-03-10' }
];

let MOCK_AI_VALUATION = [
  { id: 'val-01', asset: 'Sovereign Trust OS', methodology: 'Discounted Cash Flow (DCF)', assumption: '20% YoY Growth for 5 years', estimatedValue: '$25.0M', confidence: 'HIGH', timestamp: new Date().toISOString() },
  { id: 'val-02', asset: 'Software Product #2', methodology: 'Market Comparables', assumption: '3.5x ARR Multiple', estimatedValue: '$5.0M', confidence: 'MEDIUM', timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: 'val-03', asset: 'Software Product #3', methodology: 'Market Comparables', assumption: '3.5x ARR Multiple', estimatedValue: '$4.5M', confidence: 'MEDIUM', timestamp: new Date(Date.now() - 86400000).toISOString() }
];

export function registerSprint12Routes(app: Express, db: Firestore | null) {
  
  app.get('/api/v1/ip-portfolio', async (req: Request, res: Response) => {
    try {
      res.json({ portfolio: MOCK_IP_PORTFOLIO });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch IP portfolio' });
    }
  });

  app.post('/api/v1/ip-portfolio/update-value', async (req: Request, res: Response) => {
    try {
      const { id, estimatedValue } = req.body;
      const asset = MOCK_IP_PORTFOLIO.find(item => item.id === id);
      if (asset) {
        asset.estimatedValue = Number(estimatedValue);
        
        // Also update matching AI valuation if it exists
        const valItem = MOCK_AI_VALUATION.find(item => item.asset === asset.name);
        if (valItem) {
          const millions = (Number(estimatedValue) / 1000000).toFixed(1);
          valItem.estimatedValue = `$${millions}M`;
          valItem.timestamp = new Date().toISOString();
        }
        
        res.json({ success: true, asset });
      } else {
        res.status(404).json({ error: 'Asset not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to update IP asset value' });
    }
  });

  app.get('/api/v1/equity-management', async (req: Request, res: Response) => {
    try {
      res.json({ capTable: MOCK_EQUITY_CAP_TABLE });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch equity cap table' });
    }
  });

  app.get('/api/v1/ai-valuation', async (req: Request, res: Response) => {
    try {
      res.json({ valuations: MOCK_AI_VALUATION });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch AI valuations' });
    }
  });

  app.get('/api/v1/ip-metrics', async (req: Request, res: Response) => {
    try {
      const totalIpValue = MOCK_IP_PORTFOLIO.reduce((sum, item) => sum + item.estimatedValue, 0);
      const completedProducts = MOCK_IP_PORTFOLIO.filter(item => item.status === 'COMPLETED').length;
      const totalRevenue = MOCK_IP_PORTFOLIO.reduce((sum, item) => sum + item.revenue, 0);

      res.json({
        metrics: {
          totalIpValue,
          completedProducts,
          totalProducts: MOCK_IP_PORTFOLIO.length,
          totalRevenue
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch IP metrics' });
    }
  });
}
