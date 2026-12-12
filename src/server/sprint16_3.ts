import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

// Mock Card Data
let CARD_RECORDS = [
  { id: 'card-1', holder: 'Jennifer Garcia', type: 'Trust Debit', account: 'Trust Checking', limit: 10000, status: 'Active' },
  { id: 'card-2', holder: 'Institutional Admin', type: 'Corporate Debit', account: 'Operating Account', limit: 50000, status: 'Active' },
  { id: 'card-3', holder: 'Jennifer Garcia', type: 'Virtual', account: 'Trust Checking', limit: 2000, status: 'Frozen' }
];

export function registerSprint16_3Routes(app: Express, db: Firestore | null) {
  
  // 1. Get All Cards
  app.get('/api/v1/cards', async (req: Request, res: Response) => {
    try {
      res.json({ cards: CARD_RECORDS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch cards' });
    }
  });

  // 2. Issue New Card
  app.post('/api/v1/cards', async (req: Request, res: Response) => {
    try {
      const { holder, type, account, limit } = req.body;
      const newCard = {
        id: `card-${Date.now()}`,
        holder,
        type,
        account,
        limit,
        status: 'Active'
      };
      
      CARD_RECORDS.push(newCard);
      res.status(201).json({ success: true, card: newCard });
    } catch (error) {
      res.status(500).json({ error: 'Failed to issue card' });
    }
  });

  // 3. Freeze Card
  app.post('/api/v1/cards/:id/freeze', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const card = CARD_RECORDS.find(c => c.id === id);
      if (card) {
        card.status = card.status === 'Active' ? 'Frozen' : 'Active';
        res.json({ success: true, card });
      } else {
        res.status(404).json({ error: 'Card not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to toggle card status' });
    }
  });
}
