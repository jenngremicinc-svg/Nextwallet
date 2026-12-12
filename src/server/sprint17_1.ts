import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Asset Data
let ASSETS = [
  { id: 'ast-1', name: 'Alpha Brokerage', class: 'Brokerage', custodian: 'Fidelity', value: 5000000, basis: 4500000 },
  { id: 'ast-2', name: 'Stablecoin Reserves', class: 'Digital Asset', custodian: 'Fireblocks', value: 250000, basis: 250000 },
  { id: 'ast-3', name: 'Precious Metals Vault', class: 'Vault', custodian: 'Internal', value: 120000, basis: 100000 }
];

export function registerSprint17_1Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Assets
  app.get('/api/v1/assets', async (req: Request, res: Response) => {
    try {
      res.json({ assets: ASSETS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch assets' });
    }
  });

  // 2. Add New Asset
  app.post('/api/v1/assets', async (req: Request, res: Response) => {
    try {
      const { name, class: assetClass, custodian, value, basis } = req.body;
      const newAsset = {
        id: `ast-${Date.now()}`,
        name,
        class: assetClass,
        custodian,
        value,
        basis
      };
      
      ASSETS.push(newAsset);
      res.status(201).json({ success: true, asset: newAsset });
    } catch (error) {
      res.status(500).json({ error: 'Failed to add asset' });
    }
  });
}
