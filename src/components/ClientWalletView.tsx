import React from 'react';
import { 
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Building2,
  CreditCard,
  History
} from 'lucide-react';

export default function ClientWalletView() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">Client Wallet Overview</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Unified view for Jennifer Garcia.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Total Portfolio Value</p>
          <p className="text-3xl font-mono text-white">$2,450,840.00</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3 mb-4 text-indigo-400">
            <Building2 size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Trust Assets</h3>
          </div>
          <p className="text-2xl font-mono text-white mb-2">$2,100,000.00</p>
          <p className="text-xs text-emerald-400 font-mono">+1.2% (YTD)</p>
        </div>
        
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3 mb-4 text-emerald-400">
            <Wallet size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Liquid Cash</h3>
          </div>
          <p className="text-2xl font-mono text-white mb-2">$150,840.00</p>
          <div className="flex gap-2 mt-4">
            <button className="flex-1 py-2 bg-slate-900 border border-slate-700 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-300 hover:bg-slate-800 flex items-center justify-center gap-1">
              <ArrowDownLeft size={12} /> Receive
            </button>
            <button className="flex-1 py-2 bg-indigo-600 rounded-lg text-[10px] font-bold uppercase tracking-widest text-white hover:bg-indigo-500 flex items-center justify-center gap-1">
              Send <ArrowUpRight size={12} />
            </button>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3 mb-4 text-amber-400">
            <CreditCard size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Card Activity</h3>
          </div>
          <p className="text-2xl font-mono text-white mb-2">$4,250.00</p>
          <p className="text-xs text-slate-500 font-mono">Current Statement</p>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-800/50 pt-8">
        <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 mb-6">
          <History size={16} className="text-slate-400" /> Recent Activity
        </h3>
        <div className="space-y-3">
          {[
            { id: 1, desc: 'Incoming Wire Transfer (Escrow)', amount: '+$50,000.00', date: 'Today', type: 'credit' },
            { id: 2, desc: 'Sovereign Card Settlement', amount: '-$4,250.00', date: 'Yesterday', type: 'debit' },
            { id: 3, desc: 'Trust Management Fee', amount: '-$1,200.00', date: 'Jul 1', type: 'debit' }
          ].map(tx => (
            <div key={tx.id} className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800/50 rounded-xl">
              <div>
                <p className="text-xs font-bold text-slate-200">{tx.desc}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-1">{tx.date}</p>
              </div>
              <span className={`text-sm font-mono font-bold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-white'}`}>
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
