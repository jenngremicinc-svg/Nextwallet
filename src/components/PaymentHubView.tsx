import React, { useState } from 'react';
import { 
  ArrowRightLeft,
  Activity,
  CheckCircle2,
  Clock,
  Ban,
  ArrowRight,
  Filter,
  Download,
  AlertCircle
} from 'lucide-react';

export default function PaymentHubView() {
  const payments = [
    { id: 'PAY-8812', type: 'Wire', amount: '$45,000.00', dest: 'JPMorgan Chase (****8192)', status: 'COMPLETED', date: 'Just now' },
    { id: 'PAY-8813', type: 'ACH', amount: '$12,400.00', dest: 'Bank of America (****1124)', status: 'PROCESSING', date: '5m ago' },
    { id: 'PAY-8814', type: 'Internal', amount: '$5,000.00', dest: 'Escrow Account (ESC-491)', status: 'COMPLETED', date: '12m ago' },
    { id: 'PAY-8815', type: 'Digital Asset', amount: '50,000 USDC', dest: '0x8f...1a4', status: 'PENDING_APPROVAL', date: '1h ago' },
    { id: 'PAY-8816', type: 'Wire', amount: '$1,250,000.00', dest: 'Goldman Sachs (****9912)', status: 'FAILED', date: '2h ago' }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">Unified Payment Hub</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Orchestrating fiat and digital asset transfers.</p>
        </div>
        <div className="flex gap-4">
          <button className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors">
            <Filter size={16} />
          </button>
          <button className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors">
            <Download size={16} />
          </button>
          <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] transition-colors flex items-center gap-2">
            New Payment <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2 text-slate-400">
            <Activity size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Total Volume (24h)</span>
          </div>
          <p className="text-2xl font-mono text-white">$4.2M</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2 text-emerald-400">
            <CheckCircle2 size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Completed</span>
          </div>
          <p className="text-2xl font-mono text-white">142</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2 text-amber-400">
            <Clock size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Processing</span>
          </div>
          <p className="text-2xl font-mono text-white">18</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2 text-rose-400">
            <Ban size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Failed/Blocked</span>
          </div>
          <p className="text-2xl font-mono text-white">2</p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
              <th className="p-4">ID</th>
              <th className="p-4">Type</th>
              <th className="p-4">Destination</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {payments.map(p => (
              <tr key={p.id} className="hover:bg-slate-900/50 transition-colors">
                <td className="p-4 text-xs font-mono text-indigo-400">{p.id}</td>
                <td className="p-4 text-xs font-bold text-slate-300">{p.type}</td>
                <td className="p-4 text-xs text-slate-400">{p.dest}</td>
                <td className="p-4 text-xs font-mono text-white">{p.amount}</td>
                <td className="p-4">
                  <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
                    p.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' :
                    p.status === 'PROCESSING' ? 'bg-amber-500/10 text-amber-400' :
                    p.status === 'FAILED' ? 'bg-rose-500/10 text-rose-400' :
                    'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {p.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-4 text-xs text-slate-500 font-mono">{p.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
