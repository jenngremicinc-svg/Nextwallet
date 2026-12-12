import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Treasury Data
let TREASURY_POSITIONS = [
  { institution: 'Trust Operating', balance: 1250000.00, type: 'Operating' },
  { institution: 'Settlement Account', balance: 450000.50, type: 'Settlement' },
  { institution: 'Brokerage Sweep', balance: 2100000.00, type: 'Investment' },
  { institution: 'Stablecoin Custody', balance: 500000.00, type: 'Digital Asset' }
];

let FORECAST_DATA = [
  { period: 'Today', inflows: 50000, outflows: 20000, net: 30000 },
  { period: 'Tomorrow', inflows: 10000, outflows: 60000, net: -50000 },
  { period: '7 Days', inflows: 200000, outflows: 150000, net: 50000 }
];

export function registerSprint16_5Routes(app: Express, db: Firestore | null) {
  
  // 1. Get Treasury Positions
  app.get('/api/v1/treasury/positions', async (req: Request, res: Response) => {
    try {
      res.json({ positions: TREASURY_POSITIONS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch treasury positions' });
    }
  });

  // 2. Get Liquidity Forecast
  app.get('/api/v1/treasury/forecast', async (req: Request, res: Response) => {
    try {
      res.json({ forecast: FORECAST_DATA });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch liquidity forecast' });
    }
  });
}
