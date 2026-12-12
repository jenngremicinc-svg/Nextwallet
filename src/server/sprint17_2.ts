import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Performance Data
const PERFORMANCE_METRICS = {
  totalReturn: 12.5,
  income: 150000,
  assetAllocation: [
    { class: 'Brokerage', percentage: 60 },
    { class: 'Digital Asset', percentage: 20 },
    { class: 'Vault', percentage: 10 },
    { class: 'Cash', percentage: 10 }
  ],
  historicalTrends: [
    { month: 'Jan', value: 5000000 },
    { month: 'Feb', value: 5200000 },
    { month: 'Mar', value: 5100000 },
    { month: 'Apr', value: 5500000 }
  ]
};

export function registerSprint17_2Routes(app: Express, db: Firestore | null) {
  
  // 1. Get Performance Metrics
  app.get('/api/v1/performance', async (req: Request, res: Response) => {
    try {
      res.json({ metrics: PERFORMANCE_METRICS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch performance metrics' });
    }
  });
}
