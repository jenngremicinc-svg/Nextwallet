import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, updateDoc, setDoc } from 'firebase/firestore';
import { Activity, ShieldCheck, Database, RefreshCcw, Power } from 'lucide-react';

export const LedgerStatusMonitor: React.FC = () => {
  const [ledgers, setLedgers] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'vault_ledgers'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLedgers(data);
    });
    return () => unsub();
  }, []);

  const ledgersToTrack = [
    { name: 'Judicial Ledger', id: 'judicial' },
    { name: 'Public/Civil Ledger', id: 'public_civil' },
    { name: 'Vital Stats Ledger', id: 'vital_stats' },
    { name: 'Financial Ledger', id: 'financial' },
  ];

  const toggleLedgerStatus = async (ledgerId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const ledgerRef = doc(db, 'vault_ledgers', ledgerId);
    
    // Check if doc exists
    const docSnap = ledgers.find(l => l.id === ledgerId);
    if (!docSnap) {
        await setDoc(ledgerRef, { status: newStatus, lastVerified: new Date() });
    } else {
        await updateDoc(ledgerRef, { status: newStatus, lastVerified: new Date() });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-slate-100 mb-6">Ledger Status Monitor</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ledgersToTrack.map(ledger => {
          const status = ledgers.find(l => l.id === ledger.id);
          const isActive = status?.status === 'ACTIVE';
          return (
            <div key={ledger.id} className="p-4 bg-slate-900 border border-slate-700 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-slate-200">{ledger.name}</span>
                <button 
                    onClick={() => toggleLedgerStatus(ledger.id, status?.status)}
                    className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {isActive ? <Power size={10} /> : <Power size={10} />}
                    {isActive ? 'ACTIVE' : 'INACTIVE'}
                </button>
              </div>
              <div className="text-xs text-slate-400">
                Last Sync: {status?.lastVerified ? new Date(status.lastVerified.toDate()).toLocaleString() : 'Never'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
