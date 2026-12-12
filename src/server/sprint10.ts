import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { collection, getDocs, addDoc, logger } from '../services/FirestoreService';

const MOCK_DIGITAL_TWIN_NODES = [
  { id: 'treasury-root', type: 'CORE_ASSET', label: 'Treasury Reserves', value: '$18.5M', status: 'HEALTHY' },
  { id: 'vault-root', type: 'CORE_ASSET', label: 'Physical Vault', value: '$18.6K', status: 'HEALTHY' },
  { id: 'stablecoin-root', type: 'CORE_ASSET', label: 'MPC Wallet', value: '$3.24M', status: 'HEALTHY' },
  { id: 'trust-garcia', type: 'TRUST_ENTITY', label: 'Garcia Legacy Trust', value: 'Active', status: 'HEALTHY' },
  { id: 'trust-garcia', type: 'TRUST_ENTITY', label: 'Garcia REMIC', value: 'Active', status: 'WARNING' },
  { id: 'workflow-engine', type: 'INFRASTRUCTURE', label: 'Workflow Engine', value: '2 Active', status: 'HEALTHY' },
  { id: 'ai-copilot', type: 'INFRASTRUCTURE', label: 'AI Copilot', value: 'Online', status: 'HEALTHY' }
];

const MOCK_DIGITAL_TWIN_EDGES = [
  { source: 'treasury-root', target: 'trust-garcia', label: 'Yield Allocation' },
  { source: 'vault-root', target: 'trust-garcia', label: 'Asset Backing' },
  { source: 'stablecoin-root', target: 'workflow-engine', label: 'Settlement' },
  { source: 'ai-copilot', target: 'workflow-engine', label: 'Rules Evaluation' }
];

const MOCK_AIOPS_INSIGHTS = [
  {
    id: 'aiops-01',
    category: 'LIQUIDITY_FORECAST',
    severity: 'INFO',
    message: 'Predicted treasury yield sufficient to cover all scheduled Q3 beneficiary distributions without liquidating principal.',
    confidence: 0.98,
    timestamp: new Date(Date.now() - 1000 * 3600 * 2).toISOString()
  },
  {
    id: 'aiops-02',
    category: 'BOTTLENECK_PREDICTION',
    severity: 'WARNING',
    message: 'Workflow approval queues for KYC updates are approaching SLA limits. Recommend re-routing to secondary compliance officer.',
    confidence: 0.89,
    timestamp: new Date(Date.now() - 1000 * 3600 * 5).toISOString()
  },
  {
    id: 'aiops-03',
    category: 'ANOMALY_DETECTION',
    severity: 'CRITICAL',
    message: 'Unusual velocity of API requests originating from external integration webhook. Rate limits auto-applied.',
    confidence: 0.95,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  }
];

const MOCK_GOVERNANCE_POLICIES = [
  {
    id: 'POL-001',
    name: 'Transaction Approval Quorum',
    version: '2.4',
    status: 'ACTIVE',
    lastModified: new Date(Date.now() - 1000 * 3600 * 24 * 30).toISOString(),
    description: 'Requires 2 of 3 fiduciary signatures for outgoing transfers > $50,000.'
  },
  {
    id: 'POL-002',
    name: 'Automated AML Thresholds',
    version: '1.2',
    status: 'PENDING_APPROVAL',
    lastModified: new Date(Date.now() - 1000 * 3600 * 48).toISOString(),
    description: 'Adjusts automated flags for external wire transfers to $10,000 based on new FinCEN guidance.'
  }
];

const MOCK_EVIDENCE_VAULT = [
  {
    id: 'EV-8831',
    type: 'SIGNED_AGREEMENT',
    name: 'Garcia Trust Deed Amendment v3',
    hash: 'sha256:8f2a9c1b...442a',
    timestamp: new Date(Date.now() - 1000 * 3600 * 24 * 14).toISOString(),
    storedIn: 'Glacier Deep Archive'
  },
  {
    id: 'EV-8832',
    type: 'AUDIT_LOG_BUNDLE',
    name: 'Q2 2026 Operations Audit Package',
    hash: 'sha256:3c4d5e6f...118b',
    timestamp: new Date(Date.now() - 1000 * 3600 * 24 * 5).toISOString(),
    storedIn: 'WORM Bucket'
  }
];

export function registerSprint10Routes(app: Express, db: Firestore | null) {
  
  app.get('/api/v1/omnitrust/digital-twin', async (req: Request, res: Response) => {
    try {
      res.json({
        nodes: MOCK_DIGITAL_TWIN_NODES,
        edges: MOCK_DIGITAL_TWIN_EDGES,
        lastSync: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch digital twin topology' });
    }
  });

  app.get('/api/v1/omnitrust/aiops', async (req: Request, res: Response) => {
    try {
      res.json({ insights: MOCK_AIOPS_INSIGHTS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch AIOps insights' });
    }
  });

  app.get('/api/v1/omnitrust/governance', async (req: Request, res: Response) => {
    try {
      res.json({ policies: MOCK_GOVERNANCE_POLICIES });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch governance policies' });
    }
  });

  app.get('/api/v1/omnitrust/evidence', async (req: Request, res: Response) => {
    try {
      res.json({ evidence: MOCK_EVIDENCE_VAULT });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch evidence vault' });
    }
  });
}
