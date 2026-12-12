import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { collection, getDocs, query, orderBy, limit, addDoc, logger } from '../services/FirestoreService';

// Standard integrations data
const DEFAULT_CONNECTORS = [
  // 1. Payments & Banking
  {
    id: 'CONN-FEDNOW',
    name: 'FedNow Core Transfer',
    category: 'PAYMENTS_BANKING',
    status: 'CONNECTED',
    description: 'Instant, real-time fiat settlement via Federal Reserve FedNow Service.',
    logo: 'fednow',
    lastSync: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    credentials: { endpoint: 'https://api.fednow.gov/v1', key: '••••••••••••••••' }
  },
  {
    id: 'CONN-PLAID',
    name: 'Plaid Bank Account Aggregation',
    category: 'PAYMENTS_BANKING',
    status: 'CONNECTED',
    description: 'Binds external trust checking and savings accounts securely.',
    logo: 'plaid',
    lastSync: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    credentials: { clientId: 'client_plaid_live_03a', secret: '••••••••••••••••' }
  },
  {
    id: 'CONN-ACH-STRIPE',
    name: 'Stripe ACH & Card Rail',
    category: 'PAYMENTS_BANKING',
    status: 'CONNECTED',
    description: 'Direct debit and commercial credit card clearing gate.',
    logo: 'stripe',
    lastSync: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    credentials: { publishableKey: 'pk_live_51P...', secretKey: '••••••••••••••••' }
  },
  // 2. Digital Assets
  {
    id: 'CONN-FIREBLOCKS',
    name: 'Fireblocks Enterprise Vault',
    category: 'DIGITAL_ASSETS',
    status: 'CONNECTED',
    description: 'Multi-party computation (MPC) cold custody for USDC, USDT, BTC & ETH.',
    logo: 'fireblocks',
    lastSync: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    credentials: { apiKey: 'fb_api_77b3df...', secret: '••••••••••••••••' }
  },
  {
    id: 'CONN-INFURA',
    name: 'Infura Ethereum & Base RPC Node',
    category: 'DIGITAL_ASSETS',
    status: 'CONNECTED',
    description: 'High-throughput mainnet blockchain event scanning & gas estimations.',
    logo: 'infura',
    lastSync: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
    credentials: { projectId: 'inf_live_00f8c3...', secret: '••••••••••••••••' }
  },
  // 3. Identity & Compliance
  {
    id: 'CONN-PERSONA',
    name: 'Persona KYC Verification',
    category: 'IDENTITY_COMPLIANCE',
    status: 'CONNECTED',
    description: 'Real-time passport OCR, liveness check, and legal document verification.',
    logo: 'persona',
    lastSync: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    credentials: { templateId: 'tmpl_kyc_trustee', token: '••••••••••••••••' }
  },
  {
    id: 'CONN-ALLOY',
    name: 'Alloy AML & Sanctions Monitoring',
    category: 'IDENTITY_COMPLIANCE',
    status: 'CONNECTED',
    description: 'OFAC, PEP, and global anti-money laundering watchlists verification.',
    logo: 'alloy',
    lastSync: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
    credentials: { workflowToken: 'alloy_wf_aml_03', secret: '••••••••••••••••' }
  },
  // 4. Documents & Contracts
  {
    id: 'CONN-DOCUSIGN',
    name: 'DocuSign e-Signature Enclave',
    category: 'DOCUMENTS_CONTRACTS',
    status: 'CONNECTED',
    description: 'Automated multi-trustee legal e-signature quorum agreements.',
    logo: 'docusign',
    lastSync: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
    credentials: { accountId: 'ds_acc_7709', clientSecret: '••••••••••••••••' }
  },
  {
    id: 'CONN-PINATA',
    name: 'Pinata IPFS Secure Storage',
    category: 'DOCUMENTS_CONTRACTS',
    status: 'CONNECTED',
    description: 'Decentralized, tamper-proof storage of legal trusts and deeds on IPFS.',
    logo: 'pinata',
    lastSync: new Date(Date.now() - 3600 * 1000 * 15).toISOString(),
    credentials: { jwt: 'pinata_jwt_ey09...', gateway: 'https://gateway.pinata.cloud' }
  },
  // 5. Communications
  {
    id: 'CONN-TWILIO',
    name: 'Twilio SMS & MFA Gateway',
    category: 'COMMUNICATIONS',
    status: 'CONNECTED',
    description: 'SMS notifications for high-value transactions and multi-factor approval alerts.',
    logo: 'twilio',
    lastSync: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
    credentials: { accountSid: 'AC_twilio_049fb3', authToken: '••••••••••••••••' }
  },
  {
    id: 'CONN-SENDGRID',
    name: 'SendGrid Email Delivery',
    category: 'COMMUNICATIONS',
    status: 'CONNECTED',
    description: 'Transactional email dispatch for trust deeds and fiduciary receipts.',
    logo: 'sendgrid',
    lastSync: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    credentials: { apiKey: 'SG_mail_live_aa923f...', sender: 'admin@sovereigntrust.net' }
  }
];

const DEFAULT_WEBHOOKS = [
  {
    id: 'WH-LOG-01',
    event: 'fednow.payment.settled',
    source: 'Federal Reserve FedNow',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 60 * 14).toISOString(), // 14 mins ago
    payload: {
      transactionId: 'TXN-FEDNOW-09384A',
      amount: 150000.00,
      currency: 'USD',
      clearingCode: 'FN-CLR-928394-WY',
      senderRouting: '021000021',
      recipientRouting: '011000015',
      clearedAt: new Date(Date.now() - 1000 * 60 * 14).toISOString()
    }
  },
  {
    id: 'WH-LOG-02',
    event: 'docusign.envelope.completed',
    source: 'DocuSign API',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(), // 42 mins ago
    payload: {
      envelopeId: 'ds-env-938fd-009c',
      trustName: 'The Jennifer Marie Garcia Sovereign Legacy Trust',
      signers: [
        { email: 'jmgr20255@office.com', status: 'SIGNED', timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString() },
        { email: 'trustee.quorum@sovereigntrust.net', status: 'SIGNED', timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString() }
      ],
      ipfsCID: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco'
    }
  },
  {
    id: 'WH-LOG-03',
    event: 'persona.kyc.approved',
    source: 'Persona KYC',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 3600 * 2).toISOString(), // 2h ago
    payload: {
      inquiryId: 'inq_93df8e8a93cf',
      referenceId: 'REF-USER-AVANCE',
      status: 'approved',
      scores: { passportMatch: 0.98, livenessConfidence: 0.99 },
      ofacMatch: 'NO MATCH',
      amlRiskScore: 'LOW'
    }
  },
  {
    id: 'WH-LOG-04',
    event: 'fireblocks.wallet.transfer_completed',
    source: 'Fireblocks Custody',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 3600 * 4).toISOString(), // 4h ago
    payload: {
      transferId: 'fb-tx-039fa8d',
      asset: 'USDC_BASE',
      amount: 50000.00,
      destination: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      txHash: '0x3fa28ed6f01bb43da8d011ffcd7ea03e2c1bc79a25bcf8e08d13b4c6e0019fa2',
      confirmations: 12,
      gasFeeUSD: 0.05
    }
  }
];

async function ensureIntegrationSeeding(db: Firestore) {
  try {
    const connSnap = await getDocs(collection(db, 'integration_connectors'));
    if (connSnap.empty) {
      logger.info('Seeding Integration Connectors...');
      for (const conn of DEFAULT_CONNECTORS) {
        await addDoc(collection(db, 'integration_connectors'), conn);
      }
    }

    const whSnap = await getDocs(collection(db, 'integration_webhook_logs'));
    if (whSnap.empty) {
      logger.info('Seeding Webhook Activity Logs...');
      for (const wh of DEFAULT_WEBHOOKS) {
        await addDoc(collection(db, 'integration_webhook_logs'), wh);
      }
    }
  } catch (error) {
    console.error('Failed to seed integration database:', error);
  }
}

export function registerSprint8Routes(app: Express, db: Firestore | null) {
  
  // 1. Get Connectors List
  app.get('/api/v1/integrations/connectors', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      await ensureIntegrationSeeding(db);

      const snap = await getDocs(collection(db, 'integration_connectors'));
      const connectors = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json({ connectors });
    } catch (error) {
      logger.error('Failed to retrieve connectors:', error);
      res.status(500).json({ error: 'Failed to retrieve connectors' });
    }
  });

  // 2. Toggle/Update Connector Status
  app.post('/api/v1/integrations/connectors/:id/toggle', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      const { id } = req.params;
      const { status, credentials } = req.body;

      const connRef = db.collection('integration_connectors').doc(id);
      const doc = await connRef.get();
      if (!doc.exists) {
        return res.status(404).json({ error: 'Connector not found' });
      }

      const updates: any = {};
      if (status) updates.status = status;
      if (credentials) updates.credentials = credentials;
      updates.lastSync = new Date().toISOString();

      await connRef.update(updates);

      // Save a system log for security auditing
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: 'integration.connector.updated',
        payload: { connectorId: id, status: status || 'UPDATED' },
        timestamp: new Date().toISOString(),
        hash: Math.random().toString(36).substring(2, 10)
      });

      res.json({ success: true, message: `Connector updated successfully.` });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update connector' });
    }
  });

  // 3. Webhook activity logs
  app.get('/api/v1/integrations/webhook-logs', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      await ensureIntegrationSeeding(db);

      const snap = await getDocs(query(collection(db, 'integration_webhook_logs'), orderBy('timestamp', 'desc')));
      const logs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json({ logs });
    } catch (error) {
      logger.error('Failed to fetch webhook logs:', error);
      res.status(500).json({ error: 'Failed to fetch webhook logs' });
    }
  });

  // 4. Save Custom Webhook Log / Emit Callback
  app.post('/api/v1/integrations/webhook-logs', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      const log = req.body;
      const newLog = {
        ...log,
        timestamp: new Date().toISOString(),
        status: log.status || 'SUCCESS'
      };

      const docRef = await addDoc(collection(db, 'integration_webhook_logs'), newLog);

      // Log into Sovereign audit ledger
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: `webhook.received.${log.event}`,
        payload: log.payload,
        timestamp: new Date().toISOString(),
        hash: Math.random().toString(36).substring(2, 10)
      });

      res.json({ success: true, id: docRef.id });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save webhook log' });
    }
  });

  // 5. Simulator Execution Engine (Payments, KYC, Blockchain Custody, Docs, Twilio SMS)
  app.post('/api/v1/integrations/simulate', async (req: Request, res: Response) => {
    try {
      if (!db) return res.status(500).json({ error: 'Database not initialized' });
      const { type, payload } = req.body;
      const timestamp = new Date().toISOString();

      let resultPayload: any = {};
      let eventType = '';
      let logMessage = '';

      switch (type) {
        case 'PAYMENTS_BANKING': {
          const amount = parseFloat(payload.amount) || 100.00;
          const account = payload.account || 'Sovereign Reserves Ledger';
          const method = payload.method || 'FedNow';
          
          resultPayload = {
            transactionId: `TXN-${method.toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
            amount,
            currency: 'USD',
            method,
            clearingCode: `${method.substring(0, 2).toUpperCase()}-CLR-${Math.floor(Math.random() * 900000) + 100000}`,
            senderRouting: '021000021',
            recipientAccount: account,
            clearedAt: timestamp,
            settlementStatus: 'SETTLED'
          };
          eventType = `${method.toLowerCase()}.payment.settled`;
          logMessage = `Executed instant ${method} settlement of $${amount} USD for ${account}`;
          break;
        }

        case 'DIGITAL_ASSETS': {
          const amount = parseFloat(payload.amount) || 500.00;
          const wallet = payload.wallet || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
          const asset = payload.asset || 'USDC_BASE';
          const gasPriceGwei = Math.floor(Math.random() * 15) + 2;

          resultPayload = {
            transferId: `fb-tx-${Math.random().toString(36).substring(2, 9)}`,
            asset,
            amount,
            destination: wallet,
            txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            confirmations: 1,
            gasFeeUSD: asset.includes('BASE') ? 0.02 : 1.45,
            blockHeight: Math.floor(Math.random() * 20000000) + 12000000,
            status: 'CONFIRMED'
          };
          eventType = 'fireblocks.wallet.transfer_completed';
          logMessage = `Confirmed MPC blockchain disbursement of ${amount} ${asset} to ${wallet}`;
          break;
        }

        case 'IDENTITY_COMPLIANCE': {
          const name = payload.name || 'Jennifer Marie Garcia';
          const country = payload.country || 'United States';
          const thresholdRisk = Math.random() > 0.9 ? 'HIGH' : 'LOW';

          resultPayload = {
            inquiryId: `inq_${Math.random().toString(36).substring(2, 14)}`,
            referenceId: `REF-USER-${name.replace(/ /g, '-').toUpperCase()}`,
            name,
            country,
            status: thresholdRisk === 'HIGH' ? 'flagged' : 'approved',
            scores: {
              passportMatch: parseFloat((0.95 + Math.random() * 0.04).toFixed(2)),
              livenessConfidence: parseFloat((0.97 + Math.random() * 0.02).toFixed(2))
            },
            ofacMatch: thresholdRisk === 'HIGH' ? 'POTENTIAL MATCH (SDN LIST)' : 'NO MATCH',
            amlRiskScore: thresholdRisk,
            checkedAt: timestamp
          };
          eventType = 'persona.kyc.approved';
          logMessage = `Run full-grade Persona KYC screening for ${name}: status is ${resultPayload.status}`;
          break;
        }

        case 'DOCUMENTS_CONTRACTS': {
          const documentType = payload.documentType || 'Deed of Trust';
          const signatory = payload.signatory || 'jmgr20255@office.com';

          resultPayload = {
            envelopeId: `ds-env-${Math.random().toString(36).substring(2, 7)}-${Math.random().toString(36).substring(2, 5)}`,
            documentType,
            signers: [
              { email: signatory, status: 'SIGNED', timestamp }
            ],
            ipfsCID: `Qm${Array.from({length: 44}, () => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random()*62)]).join('')}`,
            status: 'COMPLETED'
          };
          eventType = 'docusign.envelope.completed';
          logMessage = `Generated e-signature legal deed and stored secure IPFS copy. CID: ${resultPayload.ipfsCID}`;
          break;
        }

        case 'COMMUNICATIONS': {
          const channel = payload.channel || 'SMS';
          const recipient = payload.recipient || '+1 (307) 555-0192';
          const message = payload.message || 'Alert: Sovereign Trust transaction approved.';

          resultPayload = {
            messageSid: `SM${Math.random().toString(36).substring(2, 16).toUpperCase()}`,
            channel,
            recipient,
            messageBody: message,
            sentAt: timestamp,
            deliveryStatus: 'DELIVERED',
            carrierResponse: 'Delivered by Twilio Tier-1 Shortcode'
          };
          eventType = 'twilio.sms.delivered';
          logMessage = `Sent secure transactional outbound ${channel} notifications to ${recipient}`;
          break;
        }

        default:
          return res.status(400).json({ error: 'Unknown simulation type' });
      }

      // 1. Log simulation output to Webhook Logs
      const webhookLog = {
        event: eventType,
        source: type === 'PAYMENTS_BANKING' ? 'Federal Reserve FedNow' :
                type === 'DIGITAL_ASSETS' ? 'Fireblocks RPC Node' :
                type === 'IDENTITY_COMPLIANCE' ? 'Persona KYC Sandbox' :
                type === 'DOCUMENTS_CONTRACTS' ? 'DocuSign Webhook' : 'Twilio SMS Core',
        status: 'SUCCESS',
        timestamp,
        payload: resultPayload
      };
      await addDoc(collection(db, 'integration_webhook_logs'), webhookLog);

      // 2. Log system audit log
      await addDoc(collection(db, 'system_audit_log'), {
        eventType: `simulated.${eventType}`,
        payload: resultPayload,
        timestamp,
        hash: Math.random().toString(36).substring(2, 10)
      });

      // 3. Connect to accounting double-entry ledger if payment was cleared
      if (type === 'PAYMENTS_BANKING') {
        const amount = resultPayload.amount;
        await addDoc(collection(db, 'accounting_journal_entries'), {
          date: timestamp.split('T')[0],
          description: `Integration FedNow clearing payout TX: ${resultPayload.transactionId}`,
          status: 'POSTED',
          createdAt: timestamp,
          debits: [{ accountId: 'EXP-101', accountName: 'Trust Distributions', amount }],
          credits: [{ accountId: 'CASH-001', accountName: 'Trust Capital Cash', amount }]
        });
      }

      res.json({
        success: true,
        message: logMessage,
        payload: resultPayload
      });
    } catch (error) {
      console.error('Failed simulation:', error);
      res.status(500).json({ error: 'Simulation execution error' });
    }
  });
}
