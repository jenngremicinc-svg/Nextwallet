import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Corporate Actions Data
let CORPORATE_ACTIONS = [
  { id: 'ca-1', asset: 'Alpha Brokerage', type: 'Dividend', amount: 5000, date: '2026-07-21', status: 'Pending' },
  { id: 'ca-2', asset: 'Beta Corp', type: 'Capital Call', amount: 12000, date: '2026-07-25', status: 'Scheduled' },
  { id: 'ca-3', asset: 'Gamma Family', type: 'Interest Payment', amount: 1500, date: '2026-07-28', status: 'Processed' }
];

export function registerSprint17_4Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Corporate Actions
  app.get('/api/v1/corporate-actions', async (req: Request, res: Response) => {
    try {
      res.json({ actions: CORPORATE_ACTIONS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch corporate actions' });
    }
  });

  // 2. Create Corporate Action
  app.post('/api/v1/corporate-actions', async (req: Request, res: Response) => {
    try {
      const { asset, type, amount, date } = req.body;
      const newAction = {
        id: `ca-${Date.now()}`,
        asset,
        type,
        amount,
        date,
        status: 'Scheduled'
      };
      
      CORPORATE_ACTIONS.push(newAction);
      res.status(201).json({ success: true, action: newAction });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create corporate action' });
    }
  });
}
