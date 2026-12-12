import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { financialCoreEngine } from '../services/FinancialCoreService';

export function registerFinancialCoreRoutes(app: Express, db: Firestore | null) {
  // Chart of Accounts
  app.get('/api/v1/ledger/accounts', async (req: Request, res: Response) => {
    try {
      const accounts = financialCoreEngine.getChartOfAccounts();
      res.json({ success: true, accounts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Journal Entries
  app.get('/api/v1/ledger/journal', async (req: Request, res: Response) => {
    try {
      const entries = financialCoreEngine.getJournalEntries();
      res.json({ success: true, journalEntries: entries });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Post Journal Entry (Posting Engine)
  app.post('/api/v1/ledger/journal', async (req: Request, res: Response) => {
    try {
      const { description, reference, lines } = req.body;
      if (!description || !lines || !Array.isArray(lines)) {
        return res.status(400).json({ success: false, error: 'Missing description or journal lines' });
      }

      const entry = financialCoreEngine.postJournalEntry({ description, reference: reference || 'MANUAL-POST', lines });

      if (db) {
        try {
          await db.collection('journal_entries').add({ ...entry, createdAt: new Date().toISOString() });
        } catch (dbErr) {
          console.error('Failed to write journal entry to Firestore:', dbErr);
        }
      }

      res.json({ success: true, journalEntry: entry });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Financial Statements & Trial Balance
  app.get('/api/v1/ledger/balance-sheet', async (req: Request, res: Response) => {
    try {
      const statements = financialCoreEngine.getFinancialStatements();
      res.json({ success: true, balanceSheet: statements.balanceSheet });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/v1/ledger/income-statement', async (req: Request, res: Response) => {
    try {
      const statements = financialCoreEngine.getFinancialStatements();
      res.json({ success: true, incomeStatement: statements.incomeStatement });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Treasury Positions & Accounts
  app.get('/api/v1/treasury/positions', async (req: Request, res: Response) => {
    try {
      const accounts = financialCoreEngine.getTreasuryAccounts();
      const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
      const availableLiquidity = accounts.reduce((sum, a) => sum + a.availableLiquidity, 0);
      res.json({ success: true, totalBalance, availableLiquidity, accounts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Treasury Transfers
  app.post('/api/v1/treasury/transfers', async (req: Request, res: Response) => {
    try {
      const { sourceAccountId, destinationAccountId, amount } = req.body;
      if (!sourceAccountId || !destinationAccountId || typeof amount !== 'number') {
        return res.status(400).json({ success: false, error: 'Missing transfer parameters' });
      }

      const transfer = financialCoreEngine.executeTransfer(sourceAccountId, destinationAccountId, amount);
      res.json({ success: true, transfer });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Reconciliation Exceptions
  app.get('/api/v1/reconciliation/exceptions', async (req: Request, res: Response) => {
    try {
      const exceptions = financialCoreEngine.getReconciliationExceptions();
      res.json({ success: true, exceptions });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Risk Evaluation
  app.post('/api/v1/risk/evaluate', async (req: Request, res: Response) => {
    try {
      const evaluation = financialCoreEngine.evaluateRisk(req.body);
      res.json({ success: true, evaluation });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Payment Orchestrator Routing
  app.post('/api/v1/orchestrator/route', async (req: Request, res: Response) => {
    try {
      const { amount, currency, region } = req.body;
      const routing = financialCoreEngine.routePayment(amount || 100, currency || 'USD', region || 'US');
      res.json({ success: true, routing });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });
}
