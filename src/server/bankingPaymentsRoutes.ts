import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { bankingPaymentsEngine } from '../services/BankingPaymentsService';
import { financialCoreEngine } from '../services/FinancialCoreService';

export function registerBankingPaymentsRoutes(app: Express, db: Firestore | null) {
  // Get all bank accounts
  app.get('/api/v1/accounts', async (req: Request, res: Response) => {
    try {
      const accounts = bankingPaymentsEngine.getBankAccounts();
      res.json({ success: true, accounts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get all payments
  app.get('/api/v1/payments', async (req: Request, res: Response) => {
    try {
      const payments = bankingPaymentsEngine.getPayments();
      res.json({ success: true, payments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Initiate payment
  app.post('/api/v1/payments', async (req: Request, res: Response) => {
    try {
      const { sourceBankId, destinationAccount, beneficiaryName, amount, currency, rail } = req.body;
      if (!sourceBankId || !destinationAccount || !beneficiaryName || typeof amount !== 'number') {
        return res.status(400).json({ success: false, error: 'Missing required payment parameters' });
      }

      const payment = bankingPaymentsEngine.initiatePayment({
        sourceBankId,
        destinationAccount,
        beneficiaryName,
        amount,
        currency: currency || 'USD',
        rail: rail || 'FEDWIRE'
      });

      // Post corresponding entry to General Ledger if settled immediately
      if (payment.status === 'SETTLED') {
        try {
          financialCoreEngine.postJournalEntry({
            description: `Bank Payment via ${payment.rail} to ${beneficiaryName}`,
            reference: payment.id,
            lines: [
              { accountCode: '2010', debit: amount, credit: 0 }, // Accounts Payable reduction
              { accountCode: '1010', debit: 0, credit: amount }  // Cash reduction
            ]
          });
        } catch (ledgerErr) {
          console.warn('Ledger posting warning for payment:', ledgerErr);
        }
      }

      res.json({ success: true, payment });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Approve payment (Dual-control)
  app.post('/api/v1/payments/:id/approve', async (req: Request, res: Response) => {
    try {
      const { approverName } = req.body;
      const payment = bankingPaymentsEngine.approvePayment(req.params.id, approverName || 'Authorized Officer');

      // Post entry to General Ledger upon approval and settlement
      try {
        financialCoreEngine.postJournalEntry({
          description: `Approved Bank Payment via ${payment.rail} to ${payment.beneficiaryName}`,
          reference: payment.id,
          lines: [
            { accountCode: '2010', debit: payment.amount, credit: 0 },
            { accountCode: '1010', debit: 0, credit: payment.amount }
          ]
        });
      } catch (ledgerErr) {
        console.warn('Ledger posting warning for approved payment:', ledgerErr);
      }

      res.json({ success: true, payment });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Get settlements
  app.get('/api/v1/settlements', async (req: Request, res: Response) => {
    try {
      const settlements = bankingPaymentsEngine.getSettlements();
      res.json({ success: true, settlements });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
}
