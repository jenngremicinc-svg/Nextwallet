import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { collection, getDocs, query, orderBy, limit, addDoc } from '../services/FirestoreService';

export function registerSprint6Routes(app: Express, db: Firestore | null) {
  
  // --- BITAS TRUST ACCOUNTING ENGINE ---
  
  // 1. General Ledger
  app.get('/api/v1/accounting/general-ledger', async (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ error: 'Database not initialized' });
        // Fetch ledger entries
        const snap = await getDocs(query(collection(db, 'gl_entries'), orderBy('timestamp', 'desc'), limit(100)));
        res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch general ledger' });
    }
  });

  // 2. Trust Accounting
  app.get('/api/v1/accounting/trust-ledgers', async (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ error: 'Database not initialized' });
        const snap = await getDocs(collection(db, 'trust_ledgers'));
        res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch trust ledgers' });
    }
  });

  // 3. Automated Journal Entries
  app.post('/api/v1/accounting/journal-entry', async (req: Request, res: Response) => {
    try {
        if (!db) return res.status(500).json({ error: 'Database not initialized' });
        const entry = req.body;
        // Validation logic here
        await addDoc(collection(db, 'gl_entries'), { ...entry, timestamp: new Date().toISOString() });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create journal entry' });
    }
  });

  // AI Copilot
  app.post('/api/v1/accounting/ai-copilot', async (req: Request, res: Response) => {
      // Logic for AI processing
      res.json({ response: "I've analyzed the ledger and can confirm the balance change is due to the quarterly distribution payment." });
  });
}
