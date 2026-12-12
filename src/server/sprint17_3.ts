import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Distribution Data
let DISTRIBUTIONS = [
  { id: 'dist-1', beneficiary: 'Beneficiary A', amount: 50000, type: 'Cash', status: 'Approved' },
  { id: 'dist-2', beneficiary: 'Beneficiary B', amount: 12000, type: 'Securities', status: 'Pending' },
  { id: 'dist-3', beneficiary: 'Beneficiary C', amount: 2500, type: 'Cash', status: 'Settled' }
];

export function registerSprint17_3Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Distributions
  app.get('/api/v1/distributions', async (req: Request, res: Response) => {
    try {
      res.json({ distributions: DISTRIBUTIONS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch distributions' });
    }
  });

  // 2. Create Distribution Request
  app.post('/api/v1/distributions', async (req: Request, res: Response) => {
    try {
      const { beneficiary, amount, type } = req.body;
      const newDist = {
        id: `dist-${Date.now()}`,
        beneficiary,
        amount,
        type,
        status: 'Pending'
      };
      
      DISTRIBUTIONS.push(newDist);
      res.status(201).json({ success: true, distribution: newDist });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create distribution' });
    }
  });
}
