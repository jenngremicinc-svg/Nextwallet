import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Initial Product Catalog Data
let PRODUCT_CATALOG = [
  { id: 'prod-1', name: 'Trust Checking', type: 'Deposit', code: 'TC-001', status: 'Active', owner: 'Treasury', currency: 'USD', bitasMapping: 'L-1000', riskRating: 'Low' },
  { id: 'prod-2', name: 'Trust Savings', type: 'Deposit', code: 'TS-001', status: 'Active', owner: 'Treasury', currency: 'USD', bitasMapping: 'L-1100', riskRating: 'Low' },
  { id: 'prod-3', name: 'Brokerage Account', type: 'Investment', code: 'BA-001', status: 'Active', owner: 'Investments', currency: 'USD', bitasMapping: 'L-2000', riskRating: 'Medium' },
  { id: 'prod-4', name: 'Stablecoin Wallet', type: 'Digital Asset', code: 'SW-001', status: 'Active', owner: 'Digital Assets', currency: 'USDC', bitasMapping: 'L-3000', riskRating: 'High' }
];

export function registerSprint16_1Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Products
  app.get('/api/v1/products', async (req: Request, res: Response) => {
    try {
      res.json({ products: PRODUCT_CATALOG });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch financial products' });
    }
  });

  // 2. Add New Product
  app.post('/api/v1/products', async (req: Request, res: Response) => {
    try {
      const { name, type, code, owner, currency, riskRating } = req.body;
      const newProduct = {
        id: `prod-${Date.now()}`,
        name,
        type,
        code,
        status: 'Pending Approval',
        owner: owner || 'Treasury',
        currency: currency || 'USD',
        bitasMapping: `L-${Math.floor(Math.random() * 9000) + 1000}`,
        riskRating: riskRating || 'Medium'
      };
      
      PRODUCT_CATALOG.push(newProduct);
      res.status(201).json({ success: true, product: newProduct });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create financial product' });
    }
  });

  // 3. Get Product Statistics
  app.get('/api/v1/products/stats', async (req: Request, res: Response) => {
    try {
      const stats = {
        totalActive: PRODUCT_CATALOG.filter(p => p.status === 'Active').length,
        pendingApproval: PRODUCT_CATALOG.filter(p => p.status === 'Pending Approval').length,
        inactive: PRODUCT_CATALOG.filter(p => p.status === 'Inactive').length,
        breakdown: {
          deposit: PRODUCT_CATALOG.filter(p => p.type === 'Deposit').length,
          investment: PRODUCT_CATALOG.filter(p => p.type === 'Investment').length,
          digitalAsset: PRODUCT_CATALOG.filter(p => p.type === 'Digital Asset').length
        }
      };
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch product stats' });
    }
  });
}
