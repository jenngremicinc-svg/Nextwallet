import { getDoc, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export type HSMStatus = 'OPERATIONAL' | 'DEGRADED' | 'DISCONNECTED' | 'RESETTING';

class HSMService {
  private currentStatus: HSMStatus = 'OPERATIONAL';
  private currentHealth: number = 100;
  private interval: NodeJS.Timeout | null = null;
  private docRef = doc(db, 'hsm_config', 'primary');

  constructor() {
    this.init();
    this.startHeartbeat();
  }

  private async init() {
    try {
      const snap = await getDoc(this.docRef);
      if (!snap.exists()) {
        await setDoc(this.docRef, {
          status: 'OPERATIONAL',
          health: 100,
          lastHeartbeat: new Date().toISOString()
        });
      } else {
        const data = snap.data();
        this.currentStatus = data.status;
        this.currentHealth = data.health;
      }
    } catch (error) {
      console.warn('HSMService: Failed to init from Firestore. Defaulting to local state.', error);
    }
  }

  private startHeartbeat() {
    if (this.interval) clearInterval(this.interval);
    this.interval = setInterval(async () => {
      try {
        // Very slow natural degradation if not reset
        if (this.currentStatus === 'OPERATIONAL' && Math.random() > 0.95) {
          this.currentHealth = Math.max(0, this.currentHealth - Math.floor(Math.random() * 5));
          if (this.currentHealth < 70) this.currentStatus = 'DEGRADED';
          if (this.currentHealth < 20) this.currentStatus = 'DISCONNECTED';
          
          await setDoc(this.docRef, {
            status: this.currentStatus,
            health: this.currentHealth,
            lastHeartbeat: new Date().toISOString()
          }, { merge: true });
        }
      } catch (error) {
        console.error('HSMService: Heartbeat update failed', error);
      }
    }, 5000);
  }

  public async resetHSM(): Promise<void> {
    try {
      await setDoc(this.docRef, {
        status: 'OPERATIONAL',
        health: 100,
        lastHeartbeat: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
       console.error('HSMService: Reset failed', error);
    }
  }

  public subscribe(callback: (status: HSMStatus, health: number) => void) {
    return onSnapshot(this.docRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        this.currentStatus = data.status;
        this.currentHealth = data.health;
        callback(this.currentStatus, this.currentHealth);
      }
    }, (error) => {
      console.warn('HSMService: onSnapshot error', error);
    });
  }

  public getStatus() {
    return { status: this.currentStatus, health: this.currentHealth };
  }
}

export const hsmService = new HSMService();
