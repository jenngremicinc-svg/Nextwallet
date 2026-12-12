import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Valuation Data
let VALUATIONS = [
  { id: 'val-1', asset: 'Alpha Brokerage', date: '2026-07-20', method: 'Market', value: 5100000, status: 'Approved' },
  { id: 'val-2', asset: 'Beta Corp', date: '2026-07-15', method: 'Income', value: 2500000, status: 'Pending' },
  { id: 'val-3', asset: 'Precious Metals Vault', date: '2026-07-20', method: 'Market', value: 125000, status: 'Approved' }
];

export function registerSprint17_6Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Valuations
  app.get('/api/v1/valuations', async (req: Request, res: Response) => {
    try {
      res.json({ valuations: VALUATIONS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch valuations' });
    }
  });

  // 2. Create Valuation
  app.post('/api/v1/valuations', async (req: Request, res: Response) => {
    try {
      const { asset, method, value } = req.body;
      const newValuation = {
        id: `val-${Date.now()}`,
        asset,
        date: new Date().toISOString().split('T')[0],
        method,
        value,
        status: 'Pending'
      };
      
      VALUATIONS.push(newValuation);
      res.status(201).json({ success: true, valuation: newValuation });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create valuation' });
    }
  });
}
