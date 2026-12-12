import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Payment Data
let PAYMENT_QUEUE = [
  { id: 'pay-1', source: 'Trust Checking', destination: 'Vendor A', product: 'ACH Service', amount: 5000, currency: 'USD', status: 'Settled' },
  { id: 'pay-2', source: 'Trust Savings', destination: 'Client B', product: 'Wire Service', amount: 25000, currency: 'USD', status: 'Processing' },
  { id: 'pay-3', source: 'Stablecoin Wallet', destination: 'Vault', product: 'Stablecoin Transfer', amount: 10000, currency: 'USDC', status: 'Pending Approval' }
];

export function registerSprint16_2Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Payments
  app.get('/api/v1/payments', async (req: Request, res: Response) => {
    try {
      res.json({ payments: PAYMENT_QUEUE });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch payments' });
    }
  });

  // 2. Create Payment
  app.post('/api/v1/payments', async (req: Request, res: Response) => {
    try {
      const { source, destination, product, amount, currency } = req.body;
      const newPayment = {
        id: `pay-${Date.now()}`,
        source,
        destination,
        product,
        amount,
        currency: currency || 'USD',
        status: 'Created'
      };
      
      PAYMENT_QUEUE.push(newPayment);
      res.status(201).json({ success: true, payment: newPayment });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create payment' });
    }
  });

  // 3. Approve Payment
  app.post('/api/v1/payments/:id/approve', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const payment = PAYMENT_QUEUE.find(p => p.id === id);
      if (payment) {
        payment.status = 'Processing';
        res.json({ success: true, payment });
      } else {
        res.status(404).json({ error: 'Payment not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to approve payment' });
    }
  });
}
