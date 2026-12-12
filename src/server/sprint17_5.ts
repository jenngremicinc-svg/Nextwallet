import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Reporting Categories
const REPORT_CATEGORIES = [
  { id: 'trust', name: 'Trust Administration', reports: ['Summary', 'Asset Inventory', 'Beneficiary Statement'] },
  { id: 'accounting', name: 'BITAS Accounting', reports: ['Balance Sheet', 'Income Statement', 'General Ledger'] },
  { id: 'investment', name: 'Investment', reports: ['Performance', 'Asset Allocation', 'Holdings'] },
  { id: 'treasury', name: 'Treasury', reports: ['Cash Position', 'Liquidity Forecast', 'Reconciliation'] },
  { id: 'compliance', name: 'Compliance', reports: ['Audit Trail', 'Corporate Actions Register'] }
];

export function registerSprint17_5Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Report Categories
  app.get('/api/v1/reports/categories', async (req: Request, res: Response) => {
    try {
      res.json({ categories: REPORT_CATEGORIES });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch report categories' });
    }
  });

  // 2. Mock Report Generation
  app.post('/api/v1/reports/generate', async (req: Request, res: Response) => {
    try {
      const { categoryId, reportName, format } = req.body;
      res.status(200).json({ 
        success: true, 
        message: `Report '${reportName}' in category '${categoryId}' generated successfully as ${format}.`,
        downloadUrl: `/downloads/report-${Date.now()}.${format.toLowerCase()}`
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate report' });
    }
  });
}
