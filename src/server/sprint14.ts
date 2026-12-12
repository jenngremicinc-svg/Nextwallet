import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';

const MOCK_CONFIGS = {
  env: 'PRODUCTION-SIM',
  tenantId: 'tenant-sovereign-01',
  branding: {
    themeColor: '#2563eb',
    logoUrl: '/assets/logo.png',
    companyName: 'Sovereign Trust Family Office'
  },
  featureFlags: [
    { key: 'auto_reconcile', name: 'Automatic BITAS Ledger Reconciliation', enabled: true },
    { key: 'aiops_predictions', name: 'AIOps Predictive Analytics', enabled: true },
    { key: 'multisig_enforcement', name: 'mTLS Multi-Signature Quorum Enforcement', enabled: true },
    { key: 'realtime_payments_rail', name: 'Fiserv Real-Time Payments (RTP)', enabled: false }
  ]
};

const MOCK_DEPLOYMENTS = [
  { id: 'dep-01', name: 'Development Sandbox', url: 'https://sandbox.sovereigntrust.io', status: 'ACTIVE', version: 'v6.0-rc1', region: 'us-east1', lastDeploy: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: 'dep-02', name: 'Testing & Staging Cluster', url: 'https://staging.sovereigntrust.io', status: 'ACTIVE', version: 'v5.9-stable', region: 'us-east1', lastDeploy: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'dep-03', name: 'Primary Production Ingress', url: 'https://core.sovereigntrust.io', status: 'ACTIVE', version: 'v5.8-hardened', region: 'us-east1', lastDeploy: new Date(Date.now() - 86400000 * 14).toISOString() },
  { id: 'dep-04', name: 'Disaster Recovery (DR) Node', url: 'https://failover.sovereigntrust.io', status: 'STANDBY', version: 'v5.8-hardened', region: 'us-west2', lastDeploy: new Date(Date.now() - 86400000 * 14).toISOString() }
];

const MOCK_PLUGINS = [
  { id: 'plg-01', name: 'Fiserv Core Connector', category: 'Banking', publisher: 'Sovereign Core Labs', installed: true, version: 'v1.1.2', status: 'ACTIVE' },
  { id: 'plg-02', name: 'Fidelity Wealth Advisor API', category: 'Brokerage', publisher: 'Sovereign Core Labs', installed: true, version: 'v1.0.4', status: 'ACTIVE' },
  { id: 'plg-03', name: 'Fireblocks Digital Custody', category: 'Digital Assets', publisher: 'Fireblocks Inc.', installed: true, version: 'v2.4.0', status: 'ACTIVE' },
  { id: 'plg-04', name: 'DocuSign Trust Envelope Adapter', category: 'E-Signatures', publisher: 'DocuSign Partner Network', installed: false, version: 'v3.0.1', status: 'AVAILABLE' },
  { id: 'plg-05', name: 'Persona KYC Identity Vault', category: 'Identity Verification', publisher: 'Persona Inc.', installed: true, version: 'v1.8.9', status: 'ACTIVE' },
  { id: 'plg-06', name: 'Avalara Trust Tax Aggregator', category: 'Tax Compliance', publisher: 'Avalara', installed: false, version: 'v0.9.1', status: 'AVAILABLE' }
];

const MOCK_API_KEYS = [
  { id: 'key-01', label: 'Family Office Client SDK', prefix: 'st_live_512a...', scopes: ['READ_ASSETS', 'INITIATE_WORKFLOWS'], rateLimit: '1,000 req/min', created: '2025-05-12' },
  { id: 'key-02', label: 'Automated Compliance Auditor', prefix: 'st_live_992f...', scopes: ['READ_AUDIT_LOGS'], rateLimit: '500 req/min', created: '2025-07-01' }
];

const MOCK_OBSERVABILITY_METRICS = {
  cpuUsage: '14.2%',
  memoryUsage: '3.4 GB / 8 GB',
  uptime: '45d 12h 3m',
  activeConnections: 142,
  apiLatencyMs: 34,
  errorRate: '0.01%'
};

export function registerSprint14Routes(app: Express, db: Firestore | null) {
  app.get('/api/v1/platform/configs', async (req: Request, res: Response) => {
    try {
      res.json(MOCK_CONFIGS);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch platform configurations' });
    }
  });

  app.get('/api/v1/platform/deployments', async (req: Request, res: Response) => {
    try {
      res.json({ deployments: MOCK_DEPLOYMENTS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch platform deployments' });
    }
  });

  app.get('/api/v1/platform/plugins', async (req: Request, res: Response) => {
    try {
      res.json({ plugins: MOCK_PLUGINS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch plugins' });
    }
  });

  app.get('/api/v1/platform/api-keys', async (req: Request, res: Response) => {
    try {
      res.json({ apiKeys: MOCK_API_KEYS });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch API gateway keys' });
    }
  });

  app.get('/api/v1/platform/metrics', async (req: Request, res: Response) => {
    try {
      res.json(MOCK_OBSERVABILITY_METRICS);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch observability metrics' });
    }
  });

  app.post('/api/v1/platform/plugins/install', async (req: Request, res: Response) => {
    try {
      const { pluginId } = req.body;
      const plugin = MOCK_PLUGINS.find(p => p.id === pluginId);
      if (plugin) {
        plugin.installed = true;
        plugin.status = 'ACTIVE';
        res.json({ success: true, plugin });
      } else {
        res.status(404).json({ error: 'Plugin not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to install plugin' });
    }
  });
}
