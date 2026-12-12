
import { collection, addDoc, onSnapshot, query, orderBy, limit, deleteDoc, doc, updateDoc, getDocs, where, getDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type AnomalyType = 'LIQUIDITY_IMBALANCE' | 'SECURITY_BREACH' | 'LATENCY_SPIKE' | 'VAULT_DISCREPANCY' | 'CONFIG_DRIFT' | 'UNAUTHORIZED_IP_ACCESS' | 'GIAI_VALIDATION_FAILURE' | 'PERMANENT_IP_ZAP';

export interface Anomaly {
  id: string;
  type: AnomalyType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  detectedAt: number;
  data?: any;
}

export interface HealingSuggestion {
  id: string;
  anomalyId: string;
  title: string;
  action: string;
  impact: string;
  type: 'AUTOMATIC' | 'MANUAL';
  status: 'PENDING' | 'EXECUTING' | 'RESOLVED' | 'FAILED';
}

class SelfHealingService {
  private activeAnomalies: Anomaly[] = [];
  private suggestions: HealingSuggestion[] = [];
  private zappedIps: Set<string> = new Set();

  constructor() {
    // No seeding of mock data
  }

  public async detectAnomaly(type: AnomalyType, severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', description: string, data?: any): Promise<void> {
    const path = 'anomalies';
    try {
      const anomalyId = `ANM-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      const anomalyData = {
        type,
        severity,
        description,
        detectedAt: Date.now(),
        status: 'ACTIVE',
        data: data || null
      };

      const docRef = doc(collection(db, path));
      await setDoc(docRef, anomalyData);
      await this.generateSuggestion(docRef.id, anomalyData as any);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  public subscribeAnomalies(callback: (anomalies: Anomaly[]) => void) {
    const path = 'anomalies';
    const q = query(collection(db, path), orderBy('detectedAt', 'desc'), limit(50));
    return onSnapshot(q, (snap) => {
      this.activeAnomalies = snap.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .filter((a: any) => a.status === 'ACTIVE');
      callback(this.activeAnomalies);
      
      // Update zapped IPs
      this.zappedIps.clear();
      snap.docs.forEach(doc => {
        const d = doc.data();
        if (d.type === 'PERMANENT_IP_ZAP' && d.data?.ip) {
          this.zappedIps.add(d.data.ip);
        }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }

  public subscribeSuggestions(callback: (suggestions: HealingSuggestion[]) => void) {
    const path = 'healing_suggestions';
    const q = query(collection(db, path), orderBy('id', 'desc'), limit(50));
    return onSnapshot(q, (snap) => {
      this.suggestions = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as HealingSuggestion));
      callback(this.suggestions);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }

  public isIpZapped(ip: string): boolean {
    return this.zappedIps.has(ip);
  }

  private async generateSuggestion(anomalyId: string, anomaly: Anomaly) {
    try {
      let suggestion: Partial<HealingSuggestion> = {
        anomalyId: anomalyId,
        status: 'PENDING',
      };

      switch (anomaly.type) {
        case 'LIQUIDITY_IMBALANCE':
          suggestion.title = 'Rebalance Institutional Pools';
          suggestion.action = 'Trigger TFX Liquidity Swap to move $1.5M USDC from Arbitrum to Base';
          suggestion.impact = 'Restore 1:1 parity and reduce slippage';
          suggestion.type = 'AUTOMATIC';
          break;
        case 'SECURITY_BREACH':
          suggestion.title = 'Rotate mTLS Enclave Keys';
          suggestion.action = 'Revoke current vault-admin-01 certificate and issue new ECC SECP256R1 key';
          suggestion.impact = 'Invalidates potentially compromised session tokens';
          suggestion.type = 'MANUAL';
          break;
        case 'LATENCY_SPIKE':
          suggestion.title = 'Route Fedwire Gateway via Backup Node';
          suggestion.action = 'Shift outbound IMAD traffic from FED-ECHO-NODE-04 to BACKUP-ECHO-NODE-01';
          suggestion.impact = 'Reduce latency from 450ms to <10ms';
          suggestion.type = 'AUTOMATIC';
          break;
        case 'VAULT_DISCREPANCY':
          suggestion.title = 'Perform Forensic Vault Sync';
          suggestion.action = 'Compare Physical GS1 serials against Digital Ledger HASH: 8FD86...';
          suggestion.impact = 'Reconcile 1.2% valuation variance';
          suggestion.type = 'MANUAL';
          break;
        case 'CONFIG_DRIFT':
          suggestion.title = 'Rolling Rollback of OIDC Config';
          suggestion.action = 'Apply previous known-good signature from 2026-06-17';
          suggestion.impact = 'Restore stable authentication flow';
          suggestion.type = 'AUTOMATIC';
          break;
        case 'UNAUTHORIZED_IP_ACCESS':
          suggestion.title = 'Block Non-Whitelisted Vector';
          suggestion.action = 'Revoke ingress access for suspicious IP at the Cloud Armor / WAF layer.';
          suggestion.impact = 'Restrict access to whitelisted 2600:1900:0:2105::601 only';
          suggestion.type = 'AUTOMATIC';
          break;
        case 'GIAI_VALIDATION_FAILURE':
          suggestion.title = 'Re-issue GS1 Tag Signature';
          suggestion.action = 'Request EPCIS re-validation for malformed GIAI identifier.';
          suggestion.impact = 'Restore compliance with EPC TDS 1.13 standards';
          suggestion.type = 'AUTOMATIC';
          break;
        case 'PERMANENT_IP_ZAP':
          suggestion.title = 'Permanent Mac Address Ban';
          suggestion.action = 'Route IP to honeypot and broadcast signature to global threat feed.';
          suggestion.impact = 'IP invalidated across all 14 Sentinel nodes';
          suggestion.type = 'AUTOMATIC';
          break;
        default:
          suggestion.title = 'General System Maintenance';
          suggestion.action = 'Run diagnostics on associated microservices';
          suggestion.impact = 'Stabilize system health';
          suggestion.type = 'MANUAL';
      }

      const docRef = doc(collection(db, 'healing_suggestions'));
      await setDoc(docRef, suggestion);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'healing_suggestions');
    }
  }

  public async resolveSuggestion(suggestionId: string) {
    try {
      const docRef = doc(db, 'healing_suggestions', suggestionId);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        console.warn(`SelfHealingService: Suggestion ${suggestionId} not found`);
        return;
      }
      
      const anomalyId = docSnap.data().anomalyId;

      await updateDoc(docRef, { status: 'RESOLVED' });
      if (anomalyId) {
        await updateDoc(doc(db, 'anomalies', anomalyId), { status: 'RESOLVED' });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'healing_suggestions');
    }
  }

  public getActiveAnomalies() {
    return this.activeAnomalies;
  }

  public getSuggestions() {
    return this.suggestions;
  }
}

export const selfHealingService = new SelfHealingService();
