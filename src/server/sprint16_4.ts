import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Invoice Data
let INVOICE_RECORDS = [
  { id: 'inv-1', client: 'Alpha Trust', service: 'Administration Fee', amount: 15000, status: 'Paid' },
  { id: 'inv-2', client: 'Beta Corp', service: 'Advisory Fee', amount: 5000, status: 'Partially Paid' },
  { id: 'inv-3', client: 'Gamma Family', service: 'Asset Management', amount: 25000, status: 'Open' }
];

export function registerSprint16_4Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Invoices
  app.get('/api/v1/invoices', async (req: Request, res: Response) => {
    try {
      res.json({ invoices: INVOICE_RECORDS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch invoices' });
    }
  });

  // 2. Create Invoice
  app.post('/api/v1/invoices', async (req: Request, res: Response) => {
    try {
      const { client, service, amount } = req.body;
      const newInvoice = {
        id: `inv-${Date.now()}`,
        client,
        service,
        amount,
        status: 'Open'
      };
      
      INVOICE_RECORDS.push(newInvoice);
      res.status(201).json({ success: true, invoice: newInvoice });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create invoice' });
    }
  });
}
