import React, { useState } from 'react';
import { 
  CreditCard,
  Smartphone,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Settings,
  History,
  ShieldAlert
} from 'lucide-react';

export default function CardManagementView() {
  const [showPan, setShowPan] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Card Management</h2>
        
        <div className="relative w-full max-w-md mx-auto aspect-[1.586/1] bg-gradient-to-br from-slate-800 to-slate-950 rounded-2xl border border-slate-700/50 p-6 flex flex-col justify-between overflow-hidden shadow-2xl mb-8 group">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          
          <div className="flex justify-between items-start relative z-10">
            <div className="text-white font-black italic tracking-tighter text-xl opacity-80">Sovereign OS</div>
            <CreditCard size={24} className="text-slate-400" />
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-4">
              <span className="font-mono text-2xl tracking-widest text-white drop-shadow-md">
                {showPan ? '4111 2222 3333 4444' : '•••• •••• •••• 4444'}
              </span>
              <button onClick={() => setShowPan(!showPan)} className="text-slate-400 hover:text-white transition-colors">
                {showPan ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-1">Cardholder Name</p>
                <p className="font-mono text-sm text-slate-200">JENNIFER GARCIA</p>
              </div>
              <div>
                <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-1">Valid Thru</p>
                <p className="font-mono text-sm text-slate-200">12/28</p>
              </div>
              <div>
                <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold mb-1">CVC</p>
                <p className="font-mono text-sm text-slate-200">{showPan ? '123' : '•••'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all group">
            <Lock size={20} className="text-slate-400 mb-2 group-hover:text-indigo-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Freeze Card</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all group">
            <Settings size={20} className="text-slate-400 mb-2 group-hover:text-indigo-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Limits</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all group">
            <Smartphone size={20} className="text-slate-400 mb-2 group-hover:text-indigo-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Add to Wallet</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-rose-500/50 hover:bg-rose-500/5 transition-all group">
            <ShieldAlert size={20} className="text-slate-400 mb-2 group-hover:text-rose-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Report Lost</span>
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col">
        <h2 className="text-lg font-black text-white uppercase italic tracking-tighter mb-6 flex items-center gap-2">
          <History size={16} /> Recent Activity
        </h2>
        
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
          {[
            { id: 1, merchant: 'AWS EMEA', amount: '-$145.20', date: 'Today, 14:32', status: 'Approved' },
            { id: 2, merchant: 'GitHub Inc.', amount: '-$24.00', date: 'Yesterday', status: 'Approved' },
            { id: 3, merchant: 'Equinix Datacenter', amount: '-$1,250.00', date: '15 Jul 2026', status: 'Approved' },
            { id: 4, merchant: 'Unknown Terminal', amount: '-$500.00', date: '14 Jul 2026', status: 'Declined (Limit)' }
          ].map(tx => (
            <div key={tx.id} className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800/50">
              <div>
                <p className="text-xs font-bold text-slate-200">{tx.merchant}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{tx.date}</p>
              </div>
              <div className="text-right">
                <p className={`text-xs font-mono font-bold ${tx.status.includes('Declined') ? 'text-slate-500 line-through' : 'text-white'}`}>{tx.amount}</p>
                <p className={`text-[9px] uppercase tracking-widest font-bold mt-0.5 ${tx.status.includes('Declined') ? 'text-rose-400' : 'text-emerald-400'}`}>{tx.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
