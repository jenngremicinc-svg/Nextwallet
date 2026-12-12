import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Data
let PROJECTS = [
  { id: 'proj-1', name: 'Sentinel AI Core', status: 'Active', qualActivities: 12, estCredit: 55000 },
  { id: 'proj-2', name: 'Quantum Ledger Protocol', status: 'In Review', qualActivities: 4, estCredit: 25000 },
];

let EXPENSES = [
  { id: 'exp-1', projId: 'proj-1', type: 'Cloud Compute', amount: 15000, date: '2026-07-01' },
  { id: 'exp-2', projId: 'proj-1', type: 'Materials', amount: 5000, date: '2026-07-15' },
];

export function registerRandDTaxRoutes(app: Express, db: Firestore | null) {
  
  app.get('/api/v1/randd/projects', async (req: Request, res: Response) => {
    res.json({ projects: PROJECTS });
  });

  app.get('/api/v1/randd/expenses/:projId', async (req: Request, res: Response) => {
    const { projId } = req.params;
    res.json({ expenses: EXPENSES.filter(e => e.projId === projId) });
  });

  app.post('/api/v1/randd/projects', async (req: Request, res: Response) => {
    const { name, status } = req.body;
    const newProj = { id: `proj-${Date.now()}`, name, status, qualActivities: 0, estCredit: 0 };
    PROJECTS.push(newProj);
    res.status(201).json(newProj);
  });
}
