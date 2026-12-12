import React, { useState, useEffect } from 'react';
import { ShieldAlert, Globe, MapPin, XCircle, AlertTriangle } from 'lucide-react';
import { GeofenceZone, AccessAttempt } from '../types';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

const GeofenceMonitor: React.FC = () => {
  const [attempts, setAttempts] = useState<AccessAttempt[]>([]);

  useEffect(() => {
    const fetchAttempts = async () => {
        if (!db) return;
        const q = query(collection(db, "access_attempts"), orderBy("timestamp", "desc"), limit(5));
        const snapshot = await getDocs(q);
        setAttempts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    };
    fetchAttempts();
    const interval = setInterval(fetchAttempts, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900 text-slate-100 border border-slate-700 rounded-2xl shadow-xl p-6">
      <h3 className="font-bold text-white mb-6 flex items-center gap-2">
        <Globe size={18} className="text-emerald-400" /> Perimeter Defense Status
      </h3>
      
      {/* "Map Visual" - Simplified SVG pulse radar effect */}
      <div className="relative w-full h-32 bg-slate-950 rounded-lg border border-slate-700 mb-6 flex items-center justify-center overflow-hidden">
         <div className="absolute w-24 h-24 rounded-full border border-emerald-500/30 animate-ping"></div>
         <div className="absolute w-16 h-16 rounded-full border border-emerald-500/50"></div>
         <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            SYSTEM ACTIVE
         </div>
      </div>

      <div className="space-y-3">
        {attempts.length === 0 && <p className="text-slate-500 text-sm italic">No recent breaches.</p>}
        {attempts.map(attempt => (
          <div key={attempt.id} className="flex items-center justify-between p-3 bg-red-950/30 border border-red-900/50 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertTriangle size={16} className="text-red-500" />
              <div className='flex flex-col'>
                <span className="text-sm font-medium text-red-200">{attempt.ip}</span>
                <span className="text-[10px] text-red-400 font-mono">{new Date(attempt.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-900 text-red-200 border border-red-700">BLOCKED</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GeofenceMonitor;
