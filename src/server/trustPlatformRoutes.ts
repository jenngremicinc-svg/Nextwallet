import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { trustPlatformEngine } from '../services/TrustPlatformService';
import { financialCoreEngine } from '../services/FinancialCoreService';

export function registerTrustPlatformRoutes(app: Express, db: Firestore | null) {
  // Get all trusts
  app.get('/api/v1/trusts', async (req: Request, res: Response) => {
    try {
      const trusts = trustPlatformEngine.getAllTrusts();
      res.json({ success: true, trusts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Get trust by ID with details
  app.get('/api/v1/trusts/:id', async (req: Request, res: Response) => {
    try {
      const details = trustPlatformEngine.getTrustById(req.params.id);
      if (!details) {
        return res.status(404).json({ success: false, error: 'Trust not found' });
      }
      res.json({ success: true, ...details });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create trust
  app.post('/api/v1/trusts', async (req: Request, res: Response) => {
    try {
      const { name, grantor, trustee, protector, jurisdiction, status, formationDate } = req.body;
      if (!name || !grantor || !trustee) {
        return res.status(400).json({ success: false, error: 'Missing required trust fields' });
      }

      const trust = trustPlatformEngine.createTrust({
        name,
        grantor,
        trustee,
        protector: protector || 'Centurion Board of Protectors',
        jurisdiction: jurisdiction || 'Delaware',
        status: status || 'ACTIVE',
        formationDate: formationDate || new Date().toISOString().split('T')[0]
      });

      if (db) {
        try {
          await db.collection('trusts').doc(trust.id).set({ ...trust, createdAt: new Date().toISOString() });
        } catch (dbErr) {
          console.error('Failed to sync trust to Firestore:', dbErr);
        }
      }

      res.json({ success: true, trust });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Add Asset to Trust
  app.post('/api/v1/trusts/:id/assets', async (req: Request, res: Response) => {
    try {
      const { assetName, assetType, valuation, custodian, acquisitionDate, ledgerAccountCode } = req.body;
      if (!assetName || typeof valuation !== 'number') {
        return res.status(400).json({ success: false, error: 'Missing asset parameters' });
      }

      const asset = trustPlatformEngine.addAsset(req.params.id, {
        trustId: req.params.id,
        assetName,
        assetType: assetType || 'CASH',
        valuation,
        custodian: custodian || 'JPMorgan Chase',
        acquisitionDate: acquisitionDate || new Date().toISOString().split('T')[0],
        ledgerAccountCode: ledgerAccountCode || '1010'
      });

      // Post corresponding entry to General Ledger via Financial Core
      try {
        financialCoreEngine.postJournalEntry({
          description: `Trust Asset Registration: ${assetName} for trust ${req.params.id}`,
          reference: `TRST-AST-${asset.id}`,
          lines: [
            { accountCode: asset.ledgerAccountCode, debit: valuation, credit: 0 },
            { accountCode: '3010', debit: 0, credit: valuation }
          ]
        });
      } catch (ledgerErr) {
        console.warn('Ledger posting warning for trust asset:', ledgerErr);
      }

      res.json({ success: true, asset });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Add Beneficiary
  app.post('/api/v1/trusts/:id/beneficiaries', async (req: Request, res: Response) => {
    try {
      const { name, relationship, ownershipPercentage, vestingSchedule, distributionRule, status } = req.body;
      if (!name) {
        return res.status(400).json({ success: false, error: 'Beneficiary name is required' });
      }

      const beneficiary = trustPlatformEngine.addBeneficiary(req.params.id, {
        trustId: req.params.id,
        name,
        relationship: relationship || 'Beneficiary',
        ownershipPercentage: Number(ownershipPercentage) || 0,
        vestingSchedule: vestingSchedule || 'Standard Vesting',
        distributionRule: distributionRule || 'Quarterly Dividend',
        status: status || 'ACTIVE'
      });

      res.json({ success: true, beneficiary });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  // Record Distribution
  app.post('/api/v1/trusts/:id/distributions', async (req: Request, res: Response) => {
    try {
      const { beneficiaryId, amount, currency, paymentRail } = req.body;
      if (!beneficiaryId || typeof amount !== 'number') {
        return res.status(400).json({ success: false, error: 'Missing distribution parameters' });
      }

      const distribution = trustPlatformEngine.recordDistribution({
        trustId: req.params.id,
        beneficiaryId,
        amount,
        currency: currency || 'USD',
        status: 'PROCESSED',
        paymentRail: paymentRail || 'Fedwire / ACH'
      });

      // Post distribution to General Ledger
      try {
        financialCoreEngine.postJournalEntry({
          description: `Trust Distribution to Beneficiary ${beneficiaryId}`,
          reference: `DIST-${distribution.id}`,
          lines: [
            { accountCode: '2010', debit: amount, credit: 0 }, // Client Trust Deposits Payable reduction
            { accountCode: '1010', debit: 0, credit: amount }  // Operating Cash reduction
          ]
        });
      } catch (e) {
        console.warn('Ledger posting for distribution warning:', e);
      }

      res.json({ success: true, distribution });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });
}
