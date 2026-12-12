import { db } from '../lib/firebase';
import { collection, doc, setDoc, getDoc, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { googleSheetsService, BookkeepingEntry } from './GoogleSheetsService';

export interface SyncStatus {
  lastSyncedTime: string | null;
  status: 'SUCCESS' | 'ERROR' | 'SYNCING' | 'IDLE';
  spreadsheetId: string | null;
  spreadsheetName: string | null;
  error: string | null;
  recordsCount: number;
  nightlyBackupEnabled?: boolean;
  lastBackupTime?: string | null;
}

export interface SyncLog {
  id?: string;
  timestamp: string;
  status: 'SUCCESS' | 'ERROR';
  spreadsheetId: string;
  recordsCount: number;
  message: string;
}

const COLLECTION_SYNC_STATUS = 'treasury_sync_status';
const COLLECTION_SYNC_LOGS = 'treasury_sync_logs';

export const treasurySyncService = {
  /**
   * Retrieves the persistent last synced state from Firestore.
   */
  async getSyncStatus(spreadsheetId: string): Promise<SyncStatus | null> {
    try {
      const docRef = doc(db, COLLECTION_SYNC_STATUS, spreadsheetId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as SyncStatus;
      }
    } catch (error) {
      console.error('Error fetching sync status from Firestore:', error);
    }
    return null;
  },

  /**
   * Saves or updates the sync state in Firestore.
   */
  async updateSyncStatus(spreadsheetId: string, status: Partial<SyncStatus>): Promise<void> {
    try {
      const docRef = doc(db, COLLECTION_SYNC_STATUS, spreadsheetId);
      await setDoc(docRef, {
        spreadsheetId,
        lastSyncedTime: new Date().toISOString(),
        ...status
      }, { merge: true });
    } catch (error) {
      console.error('Error updating sync status in Firestore:', error);
    }
  },

  /**
   * Adds an entry to the sync audit history log in Firestore.
   */
  async addSyncLog(spreadsheetId: string, status: 'SUCCESS' | 'ERROR', recordsCount: number, message: string): Promise<void> {
    try {
      const logCol = collection(db, COLLECTION_SYNC_LOGS);
      await addDoc(logCol, {
        spreadsheetId,
        timestamp: new Date().toISOString(),
        status,
        recordsCount,
        message
      });
    } catch (error) {
      console.error('Error adding sync log to Firestore:', error);
    }
  },

  /**
   * Retrieves the last 10 sync activity logs from Firestore.
   */
  async getSyncLogs(spreadsheetId: string): Promise<SyncLog[]> {
    try {
      const logCol = collection(db, COLLECTION_SYNC_LOGS);
      const q = query(logCol, orderBy('timestamp', 'desc'), limit(10));
      const querySnapshot = await getDocs(q);
      const logs: SyncLog[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.spreadsheetId === spreadsheetId) {
          logs.push({
            id: doc.id,
            timestamp: data.timestamp,
            status: data.status,
            spreadsheetId: data.spreadsheetId,
            recordsCount: data.recordsCount,
            message: data.message
          });
        }
      });
      return logs;
    } catch (error) {
      console.error('Error retrieving sync logs:', error);
      return [];
    }
  },

  /**
   * Performs the actual synchronization with Google Sheets, fetches updated entries,
   * updates the Firestore state, and records an audit log.
   */
  async performSync(spreadsheetId: string, spreadsheetName: string): Promise<{ rows: BookkeepingEntry[]; status: SyncStatus }> {
    // 1. Set state to SYNCING in Firestore
    await this.updateSyncStatus(spreadsheetId, {
      status: 'SYNCING',
      spreadsheetName,
      error: null
    });

    try {
      // 2. Fetch the bookkeeping data via Google Sheets Service
      const rows = await googleSheetsService.fetchBookkeepingData(spreadsheetId);

      // 3. Update Firestore status to SUCCESS
      const newStatus: SyncStatus = {
        lastSyncedTime: new Date().toISOString(),
        status: 'SUCCESS',
        spreadsheetId,
        spreadsheetName,
        error: null,
        recordsCount: rows.length
      };
      await this.updateSyncStatus(spreadsheetId, newStatus);

      // 4. Record successful audit log
      await this.addSyncLog(
        spreadsheetId,
        'SUCCESS',
        rows.length,
        `Successfully synchronized ${rows.length} bookkeeping rows from "${spreadsheetName}"`
      );

      return { rows, status: newStatus };
    } catch (err: any) {
      const errorMessage = err.message || 'Unknown synchronization error';
      
      // Update Firestore status to ERROR
      const errorStatus: SyncStatus = {
        lastSyncedTime: new Date().toISOString(),
        status: 'ERROR',
        spreadsheetId,
        spreadsheetName,
        error: errorMessage,
        recordsCount: 0
      };
      await this.updateSyncStatus(spreadsheetId, errorStatus);

      // Record error audit log
      await this.addSyncLog(
        spreadsheetId,
        'ERROR',
        0,
        `Sync failed: ${errorMessage}`
      );

      throw err;
    }
  }
};
