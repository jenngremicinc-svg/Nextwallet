import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { collection, getDocs, addDoc, logger } from '../services/FirestoreService';

const MOCK_BANK_ACCOUNTS = [
  { id: 'acc-01', bankName: 'First National Bank', type: 'Checking', accountMask: '****1234', balance: 12500000.00, currency: 'USD', status: 'ACTIVE', lastSync: new Date().toISOString() },
  { id: 'acc-02', bankName: 'Global Treasury Partners', type: 'Operating', accountMask: '****5678', balance: 4500000.00, currency: 'USD', status: 'ACTIVE', lastSync: new Date().toISOString() },
  { id: 'acc-03', bankName: 'Euro Settlement Bank', type: 'Wire Account', accountMask: '****9012', balance: 1500000.00, currency: 'EUR', status: 'ACTIVE', lastSync: new Date().toISOString() }
];

const MOCK_PAYMENT_QUEUE = [
  { id: 'pay-001', type: 'ACH', amount: 25000.00, destination: 'Beneficiary Acc ****4432', trustId: 'Garcia Legacy', status: 'PROCESSING', scheduledFor: new Date().toISOString() },
  { id: 'pay-002', type: 'WIRE', amount: 1500000.00, destination: 'Real Estate Escrow ****9921', trustId: 'Garcia REMIC', status: 'PENDING_APPROVAL', scheduledFor: new Date().toISOString() },
  { id: 'pay-003', type: 'RTP', amount: 5000.00, destination: 'Legal Services ****1111', trustId: 'Jennifer Marie Garcia Sovereign', status: 'SETTLED', scheduledFor: new Date(Date.now() - 3600000).toISOString() },
  { id: 'pay-004', type: 'ACH', amount: 12000.00, destination: 'Tax Authority ****0000', trustId: 'Garcia Legacy', status: 'FAILED', reason: 'Insufficient Funds Code R01', scheduledFor: new Date(Date.now() - 7200000).toISOString() }
];

const MOCK_TREASURY_INSIGHTS = [
  { id: 't-insight-01', type: 'LIQUIDITY', message: 'Projected shortfall in Operating Account (****5678) within 48 hours due to upcoming Wire transfers.', recommendation: 'Initiate $2M transfer from Checking (****1234).' },
  { id: 't-insight-02', type: 'OPTIMIZATION', message: 'Excess cash of $4M detected in Checking (****1234).', recommendation: 'Sweep to short-term Treasury bills for 4.5% annualized yield.' },
  { id: 't-insight-03', type: 'RECONCILIATION', message: '3 RTP transactions successfully auto-reconciled with BITAS Ledger.', recommendation: 'No action required.' }
];

export function registerSprint11Routes(app: Express, db: Firestore | null) {
  
  app.get('/api/v1/fiserv/accounts', async (req: Request, res: Response) => {
    try {
      res.json({ accounts: MOCK_BANK_ACCOUNTS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch bank accounts' });
    }
  });

  app.get('/api/v1/fiserv/payments', async (req: Request, res: Response) => {
    try {
      res.json({ queue: MOCK_PAYMENT_QUEUE });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch payment queue' });
    }
  });

  app.get('/api/v1/fiserv/insights', async (req: Request, res: Response) => {
    try {
      res.json({ insights: MOCK_TREASURY_INSIGHTS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch treasury insights' });
    }
  });

  app.post('/api/v1/fiserv/payments/initiate', async (req: Request, res: Response) => {
    try {
      const { type, amount, destination, trustId } = req.body;
      const newPayment = {
        id: `pay-${Math.floor(Math.random() * 1000)}`,
        type,
        amount,
        destination,
        trustId,
        status: 'PROCESSING',
        scheduledFor: new Date().toISOString()
      };
      
      // In a real app, we'd save to DB here and interact with Fiserv API
      MOCK_PAYMENT_QUEUE.unshift(newPayment);

      res.json({ success: true, payment: newPayment });
    } catch (error) {
      res.status(500).json({ error: 'Failed to initiate payment' });
    }
  });
}
