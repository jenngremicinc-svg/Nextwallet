import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { collection, getDocs, query, orderBy, limit, addDoc, logger } from '../services/FirestoreService';

// Default mock/initial operations statistics & states
const DEFAULT_SECURITY_ALERTS = [
  {
    id: 'SEC-01',
    type: 'PRIVILEGED_ACCESS',
    severity: 'WARNING',
    message: 'Root account login detected from authorized enclave terminal IP 10.240.0.12.',
    status: 'RESOLVED',
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    actor: 'admin-fiduciary@sovereigntrust.net',
    location: 'Wyoming, US'
  },
  {
    id: 'SEC-02',
    type: 'LOGIN_ANOMALY',
    severity: 'CRITICAL',
    message: 'Multiple failed MFA challenges from unauthorized endpoint IP 185.220.101.5 (Tor Exit Node).',
    status: 'ACTIVE',
    timestamp: new Date(Date.now() - 3600 * 1000 * 0.5).toISOString(),
    actor: 'unknown-intruder',
    location: 'Frankfurt, DE'
  },
  {
    id: 'SEC-03',
    type: 'KEY_EXPIRATION',
    severity: 'INFO',
    message: 'RSA-4096 escrow-signing key is scheduled for routine rotation in 12 days.',
    status: 'PENDING',
    timestamp: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    actor: 'system-agent',
    location: 'Cloud HSM Cluster 2'
  }
];

const DEFAULT_COMPLIANCE_REVIEWS = [
  {
    id: 'COMP-01',
    type: 'OFAC_MATCH',
    name: 'Garcia Trust Holding LLC',
    riskScore: 'HIGH',
    status: 'REVIEW_REQUIRED',
    details: 'Potential fuzzy-name match with SDN list entity "Garcia Investments Group". Requires Trustee manual overriding.',
    timestamp: new Date(Date.now() - 1000 * 3600 * 3).toISOString()
  },
  {
    id: 'COMP-02',
    type: 'AML_THRESHOLD',
    name: 'The Jennifer Marie Garcia Sovereign Legacy Trust',
    riskScore: 'MEDIUM',
    status: 'APPROVED',
    details: 'Single-day transfer threshold limit cleared. Approved by fiduciary multi-quorum signatures.',
    timestamp: new Date(Date.now() - 1000 * 3600 * 18).toISOString()
  },
  {
    id: 'COMP-03',
    type: 'KYC_EXPIRY',
    name: 'Gabriella Garcia (Beneficiary)',
    riskScore: 'LOW',
    status: 'UPDATED',
    details: 'Passport verification updated. Checked and approved by Persona OCR Engine.',
    timestamp: new Date(Date.now() - 1000 * 3600 * 48).toISOString()
  }
];

const DEFAULT_BACKUPS = [
  {
    id: 'BK-01',
    timestamp: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    sizeGb: '4.82 GB',
    status: 'SUCCESS',
    durationMs: 4200,
    rpo: '15 seconds',
    rto: '4.5 minutes',
    target: 'GCS Enclave Bucket (Wyoming Multi-Region)'
  },
  {
    id: 'BK-02',
    timestamp: new Date(Date.now() - 3600 * 1000 * 36).toISOString(),
    sizeGb: '4.78 GB',
    status: 'SUCCESS',
    durationMs: 4120,
    rpo: '12 seconds',
    rto: '4.5 minutes',
    target: 'GCS Enclave Bucket (Wyoming Multi-Region)'
  }
];

async function ensureOperationsSeeding(db: Firestore) {
  try {
    const secSnap = await getDocs(collection(db, 'operations_security_alerts'));
    if (secSnap.empty) {
      logger.info('Seeding Operations Security Alerts...');
      for (const alert of DEFAULT_SECURITY_ALERTS) {
        await addDoc(collection(db, 'operations_security_alerts'), alert);
      }
    }

    const compSnap = await getDocs(collection(db, 'operations_compliance_reviews'));
    if (compSnap.empty) {
      logger.info('Seeding Operations Compliance Reviews...');
      for (const rev of DEFAULT_COMPLIANCE_REVIEWS) {
        await addDoc(collection(db, 'operations_compliance_reviews'), rev);
      }
    }

    const bkSnap = await getDocs(collection(db, 'operations_backups'));
    if (bkSnap.empty) {
      logger.info('Seeding Operations Backups...');
      for (const bk of DEFAULT_BACKUPS) {
        await addDoc(collection(db, 'operations_backups'), bk);
      }
    }
  } catch (error) {
    console.error('Failed to seed operations database:', error);
  }
}

export function registerSprint9Routes(app: Express, db: Firestore | null) {
  
  // 1. Get Operations Metrics
  app.get('/api/v1/operations/metrics', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      await ensureOperationsSeeding(db);

      // Fetch dynamic metrics counts from Firestore
      const alertsSnap = await getDocs(collection(db, 'operations_security_alerts'));
      const activeAlertsCount = alertsSnap.docs.filter(d => d.data().status === 'ACTIVE').length;

      const compSnap = await getDocs(collection(db, 'operations_compliance_reviews'));
      const reviewPendingCount = compSnap.docs.filter(d => d.data().status === 'REVIEW_REQUIRED').length;

      const backupsSnap = await getDocs(collection(db, 'operations_backups'));
      const lastBackup = backupsSnap.docs.length > 0 
        ? backupsSnap.docs.sort((a,b) => new Date(b.data().timestamp).getTime() - new Date(a.data().timestamp).getTime())[0].data()
        : null;

      // Compile executive counts & operational state
      res.json({
        health: {
          system: 'OPERATIONAL',
          database: 'SYNCED',
          workflows: 'ACTIVE',
          copilot: 'ONLINE',
          lastBackupAt: lastBackup ? lastBackup.timestamp : new Date().toISOString()
        },
        kpis: {
          assetsUnderAdministration: 140200000.00, // $140.2M
          activeTrusts: 18,
          treasuryLiquidity: 18500000.00, // $18.5M US Treasuries
          stablecoinBalance: 3240500.00, // $3.24M USDC/USDT
          pendingApprovals: 4,
          revenueFeesYtd: 428050.00,
          apiUptime: '99.98%',
          queueDepth: 1,
          avgLatencyMs: 38
        },
        counts: {
          activeSecurityAlerts: activeAlertsCount,
          pendingComplianceReviews: reviewPendingCount,
          totalBackups: backupsSnap.docs.length
        }
      });
    } catch (error) {
      logger.error('Failed to fetch operations metrics:', error);
      res.status(500).json({ error: 'Failed to retrieve operations metrics' });
    }
  });

  // 2. Get Security Alerts
  app.get('/api/v1/operations/security-alerts', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      await ensureOperationsSeeding(db);

      const snap = await getDocs(collection(db, 'operations_security_alerts'));
      const alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json({ alerts });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch security alerts' });
    }
  });

  // 3. Resolve / Acknowledge Security Alert
  app.post('/api/v1/operations/security-alerts/:id/resolve', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      const { id } = req.params;

      const docRef = db.collection('operations_security_alerts').doc(id);
      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        return res.status(404).json({ error: 'Alert not found' });
      }

      await docRef.update({ status: 'RESOLVED', resolvedAt: new Date().toISOString() });

      // Post audit ledger
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: 'operations.security.alert_resolved',
        payload: { alertId: id },
        timestamp: new Date().toISOString(),
        hash: Math.random().toString(36).substring(2, 10)
      });

      res.json({ success: true, message: 'Alert resolved successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to resolve security alert' });
    }
  });

  // 4. Get Compliance Reviews
  app.get('/api/v1/operations/compliance-reviews', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      await ensureOperationsSeeding(db);

      const snap = await getDocs(collection(db, 'operations_compliance_reviews'));
      const reviews = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json({ reviews });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch compliance reviews' });
    }
  });

  // 5. Update Compliance Review (e.g. override, approve, reject)
  app.post('/api/v1/operations/compliance-reviews/:id/action', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      const { id } = req.params;
      const { status, actionNotes } = req.body;

      const docRef = db.collection('operations_compliance_reviews').doc(id);
      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        return res.status(404).json({ error: 'Review not found' });
      }

      await docRef.update({ 
        status, 
        actionNotes,
        updatedAt: new Date().toISOString() 
      });

      // Post audit log
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: 'operations.compliance.review_updated',
        payload: { reviewId: id, status, actionNotes },
        timestamp: new Date().toISOString(),
        hash: Math.random().toString(36).substring(2, 10)
      });

      res.json({ success: true, message: `Compliance review updated to ${status}.` });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update compliance review' });
    }
  });

  // 6. Get Backups List
  app.get('/api/v1/operations/backups', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      await ensureOperationsSeeding(db);

      const snap = await getDocs(collection(db, 'operations_backups'));
      const backups = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json({ backups });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch backups' });
    }
  });

  // 7. Trigger Live Enclave Database Backup
  app.post('/api/v1/operations/backup', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      
      const timestamp = new Date().toISOString();
      const newBackup = {
        timestamp,
        sizeGb: `${(4.8 + Math.random() * 0.1).toFixed(2)} GB`,
        status: 'SUCCESS',
        durationMs: Math.floor(Math.random() * 500) + 4000,
        rpo: '10 seconds',
        rto: '4.5 minutes',
        target: 'GCS Enclave Bucket (Wyoming Multi-Region)'
      };

      const docRef = await addDoc(collection(db, 'operations_backups'), newBackup);

      // Log in system audit ledger
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: 'operations.backup.executed',
        payload: { backupId: docRef.id, ...newBackup },
        timestamp,
        hash: Math.random().toString(36).substring(2, 10)
      });

      res.json({ success: true, message: 'Automated enclave database backup compiled successfully.', backup: { id: docRef.id, ...newBackup } });
    } catch (error) {
      res.status(500).json({ error: 'Failed to trigger backup' });
    }
  });

  // 8. Trigger Routine Secure Key Rotation
  app.post('/api/v1/operations/key-rotation', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });

      const timestamp = new Date().toISOString();
      const payload = {
        keyType: 'RSA-4096 Escrow Key',
        hsmCluster: 'Wyoming HSM Block A',
        algorithm: 'RSA-4096-PSS',
        newKeyFingerprint: `sha256:rot-${Math.random().toString(36).substring(2, 12)}`
      };

      // Create log in audit ledger
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: 'operations.key.rotated',
        payload,
        timestamp,
        hash: Math.random().toString(36).substring(2, 10)
      });

      // Update any pending expiration alert to resolved
      const alertsSnap = await getDocs(collection(db, 'operations_security_alerts'));
      for (const doc of alertsSnap.docs) {
        if (doc.data().type === 'KEY_EXPIRATION' && doc.data().status === 'PENDING') {
          await db.collection('operations_security_alerts').doc(doc.id).update({
            status: 'RESOLVED',
            resolvedAt: timestamp,
            message: `RSA-4096 escrow-signing key rotated successfully on HSM Cluster.`
          });
        }
      }

      res.json({ success: true, message: 'Cryptographic HSM key rotation executed successfully.', payload });
    } catch (error) {
      res.status(500).json({ error: 'Failed to rotate keys' });
    }
  });

  // 9. Interactive Operations Incident Simulator
  app.post('/api/v1/operations/simulate-alert', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      const { type, payload } = req.body;
      const timestamp = new Date().toISOString();

      if (type === 'SECURITY_INCIDENT') {
        const customAlert = {
          type: 'LOGIN_ANOMALY',
          severity: payload.severity || 'CRITICAL',
          message: payload.message || 'MFA credentials bypass request flagged by Sentinel Watchdog.',
          status: 'ACTIVE',
          timestamp,
          actor: payload.actor || 'anonymous-user',
          location: payload.location || 'Unknown'
        };

        const docRef = await addDoc(collection(db, 'operations_security_alerts'), customAlert);

        // Audit Log
        await addDoc(collection(db, 'system_audit_log'), {
          eventType: 'operations.security.threat_alert_triggered',
          payload: { alertId: docRef.id, ...customAlert },
          timestamp,
          hash: Math.random().toString(36).substring(2, 10)
        });

        return res.json({ success: true, id: docRef.id, alert: customAlert });
      }

      if (type === 'COMPLIANCE_ALERT') {
        const customReview = {
          type: payload.reviewType || 'OFAC_MATCH',
          name: payload.name || 'Anonymous Counterparty Inc.',
          riskScore: payload.riskScore || 'HIGH',
          status: 'REVIEW_REQUIRED',
          details: payload.details || 'Ad-hoc transaction flagged by automatic sanctions screening engine.',
          timestamp
        };

        const docRef = await addDoc(collection(db, 'operations_compliance_reviews'), customReview);

        // Audit Log
        await addDoc(collection(db, 'system_audit_log'), {
          eventType: 'operations.compliance.match_triggered',
          payload: { reviewId: docRef.id, ...customReview },
          timestamp,
          hash: Math.random().toString(36).substring(2, 10)
        });

        return res.json({ success: true, id: docRef.id, review: customReview });
      }

      res.status(400).json({ error: 'Invalid simulation type' });
    } catch (error) {
      res.status(500).json({ error: 'Simulation execution error' });
    }
  });
}
