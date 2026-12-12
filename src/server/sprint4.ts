
import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy, 
  where,
  logStructured,
  logger
} from '../services/FirestoreService';

export function registerSprint4Routes(app: Express, db: Firestore | null) {
  
  // --- TREASURY ENDPOINTS ---
  
  app.get('/api/v1/treasury/accounts', async (req: Request, res: Response) => {
    try {
      const snap = await getDocs(collection(db, 'treasury_accounts'));
      res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch treasury accounts' });
    }
  });

  app.post('/api/v1/treasury/transfers', async (req: Request, res: Response) => {
    try {
      const transfer = req.body;
      const docRef = await addDoc(collection(db, 'treasury_transfers'), {
        ...transfer,
        status: 'PENDING',
        timestamp: new Date().toISOString()
      });
      
      logger.audit(`Treasury transfer initiated: ${transfer.amount} from ${transfer.fromAccountId} to ${transfer.toAccountId}`, "SYSTEM", "TRANSFER_INITIATED", { transferId: docRef.id });
      
      res.json({ id: docRef.id, status: 'PENDING' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to initiate transfer' });
    }
  });

  // --- TRUST ENDPOINTS ---
  
  app.get('/api/v1/trusts', async (req: Request, res: Response) => {
    try {
      const snap = await getDocs(collection(db, 'trusts'));
      res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch trusts' });
    }
  });

  app.post('/api/v1/trusts', async (req: Request, res: Response) => {
    try {
      const trust = req.body;
      const docRef = await addDoc(collection(db, 'trusts'), {
        ...trust,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      res.json({ id: docRef.id });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create trust' });
    }
  });

  // --- ASSET ENDPOINTS ---
  
  app.get('/api/v1/assets', async (req: Request, res: Response) => {
    try {
      const snap = await getDocs(collection(db, 'assets'));
      res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch assets' });
    }
  });

  app.post('/api/v1/assets', async (req: Request, res: Response) => {
    try {
      const asset = req.body;
      const docRef = await addDoc(collection(db, 'assets'), {
        ...asset,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      res.json({ id: docRef.id });
    } catch (error) {
      res.status(500).json({ error: 'Failed to register asset' });
    }
  });

  // --- WORKFLOW ENDPOINTS ---
  
  app.get('/api/v1/workflows/pending', async (req: Request, res: Response) => {
    try {
      const q = query(collection(db, 'approval_requests'), where('status', '==', 'PENDING'));
      const snap = await getDocs(q);
      res.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch pending workflows' });
    }
  });

  app.post('/api/v1/workflows/approve', async (req: Request, res: Response) => {
    try {
      const { requestId, userId } = req.body;
      const docRef = doc(db, 'approval_requests', requestId);
      const snap = await getDoc(docRef);
      
      if (!snap.exists()) {
        return res.status(404).json({ error: 'Request not found' });
      }
      
      const data = snap.data();
      const currentSignatures = data.currentSignatures || [];
      
      if (!currentSignatures.includes(userId)) {
        const newSigs = [...currentSignatures, userId];
        const newStatus = newSigs.length >= data.requiredSignatures ? 'APPROVED' : 'PENDING';
        
        await updateDoc(docRef, {
          currentSignatures: newSigs,
          status: newStatus,
          updatedAt: new Date().toISOString()
        });
        
        logger.audit(`Workflow approved by ${userId}: ${requestId}`, userId, "WORKFLOW_APPROVED", { requestId, status: newStatus });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to approve workflow' });
    }
  });
}
