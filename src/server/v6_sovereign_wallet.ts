import { Router, Request, Response } from 'express';

export const sovereignWalletRouter = Router();

// --- SOVEREIGN WALLET ---
sovereignWalletRouter.get('/dashboard', (req: Request, res: Response) => {
  res.json([
    {
      owner: 'Jennifer Garcia',
      availableBalance: 18452.90,
      currency: 'USD',
      stablecoin: { amount: 15000, symbol: 'STC' },
      trustAssets: 2100000,
      todaysSpending: 243.91,
      treasuryHealth: 'HEALTHY',
      securityScore: 99,
      aiAdvisor: 'No unusual activity detected.'
    },
    {
      owner: 'Gabriella Garcia',
      availableBalance: 52300.50,
      currency: 'USD',
      stablecoin: { amount: 50000, symbol: 'STC' },
      trustAssets: 1500000,
      todaysSpending: 120.00,
      treasuryHealth: 'HEALTHY',
      securityScore: 98,
      aiAdvisor: 'No unusual activity detected.'
    },
    {
      owner: 'Lillian Garcia',
      availableBalance: 12400.00,
      currency: 'USD',
      stablecoin: { amount: 10000, symbol: 'STC' },
      trustAssets: 800000,
      todaysSpending: 50.00,
      treasuryHealth: 'HEALTHY',
      securityScore: 95,
      aiAdvisor: 'No unusual activity detected.'
    }
  ]);
});
