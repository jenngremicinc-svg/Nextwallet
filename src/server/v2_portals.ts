import { Router, Request, Response } from 'express';
import { logger } from '../services/FirestoreService';

export const portalsRouter = Router();

// --- BENEFICIARY DATA ---
portalsRouter.get('/beneficiary/overview', (req: Request, res: Response) => {
  res.json({
    trustName: "My Family Trust",
    totalValue: 0.00,
    distributionSchedule: "Not Set",
    nextDistribution: "N/A",
    remainingLifetimeLimit: 0.00,
    recentDistributions: [],
    documents: []
  });
});

// --- GRANTOR DATA ---
portalsRouter.get('/grantor/overview', (req: Request, res: Response) => {
  res.json({
    monitoredTrusts: [],
    pendingApprovals: [],
    fundingHistory: []
  });
});

// --- SECURE MESSAGING ---
portalsRouter.get('/messages', (req: Request, res: Response) => {
  res.json({
    threads: []
  });
});

portalsRouter.post('/messages/send', (req: Request, res: Response) => {
  const { threadId, content } = req.body;
  logger.info('Message sent', { threadId, length: content.length });
  res.json({ status: 'SENT', timestamp: new Date().toISOString() });
});
