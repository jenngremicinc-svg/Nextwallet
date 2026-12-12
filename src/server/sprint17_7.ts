import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Document/Entity Data
let DOCUMENTS = [
  { id: 'doc-1', name: 'Trust Agreement - Alpha Trust', type: 'Trust Agreement', entity: 'Alpha Trust', date: '2026-01-15' },
  { id: 'doc-2', name: 'Stock Transfer Assignment', type: 'Assignment', entity: 'Alpha Trust', date: '2026-02-10' },
  { id: 'doc-3', name: 'Resolution - Investment Policy', type: 'Resolution', entity: 'Beta Corp', date: '2026-03-05' }
];

export function registerSprint17_7Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Documents
  app.get('/api/v1/legal-registry', async (req: Request, res: Response) => {
    try {
      res.json({ documents: DOCUMENTS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch legal documents' });
    }
  });

  // 2. Add Document
  app.post('/api/v1/legal-registry', async (req: Request, res: Response) => {
    try {
      const { name, type, entity } = req.body;
      const newDoc = {
        id: `doc-${Date.now()}`,
        name,
        type,
        entity,
        date: new Date().toISOString().split('T')[0]
      };
      
      DOCUMENTS.push(newDoc);
      res.status(201).json({ success: true, document: newDoc });
    } catch (error) {
      res.status(500).json({ error: 'Failed to add legal document' });
    }
  });
}
