import React, { useState } from 'react';
import { 
  FileText,
  Download,
  Send,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function BillingView() {
  const invoices = [
    { id: 'INV-2026-001', client: 'Alpha Trust Partners', amount: '$4,500.00', date: '2026-07-01', status: 'PAID' },
    { id: 'INV-2026-002', client: 'Omega Holdings LLC', amount: '$12,400.00', date: '2026-07-15', status: 'SENT' },
    { id: 'INV-2026-003', client: 'Sigma Family Office', amount: '$8,250.00', date: '2026-06-01', status: 'OVERDUE' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">Billing & Collections</h2>
          <p className="text-xs font-mono text-slate-500 mt-1">Automated receivables and invoicing.</p>
        </div>
        <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] transition-colors flex items-center gap-2">
          <Plus size={14} /> Create Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Outstanding (30d)</span>
            <Clock size={16} className="text-amber-400" />
          </div>
          <p className="text-2xl font-mono text-white">$12,400.00</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Overdue</span>
            <AlertCircle size={16} className="text-rose-400" />
          </div>
          <p className="text-2xl font-mono text-rose-400">$8,250.00</p>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Collected YTD</span>
            <CheckCircle2 size={16} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-mono text-white">$145,200.00</p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
              <th className="p-4">Invoice ID</th>
              <th className="p-4">Client</th>
              <th className="p-4">Date Issued</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {invoices.map(inv => (
              <tr key={inv.id} className="hover:bg-slate-900/50 transition-colors">
                <td className="p-4 text-xs font-mono text-indigo-400">{inv.id}</td>
                <td className="p-4 text-xs font-bold text-slate-300">{inv.client}</td>
                <td className="p-4 text-xs text-slate-400 font-mono">{inv.date}</td>
                <td className="p-4 text-xs font-mono text-white">{inv.amount}</td>
                <td className="p-4">
                  <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
                    inv.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' :
                    inv.status === 'SENT' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-rose-500/10 text-rose-400'
                  }`}>
                    {inv.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors">
                      <Download size={14} />
                    </button>
                    {inv.status !== 'PAID' && (
                      <button className="p-1.5 bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-400 rounded-lg transition-colors">
                        <Send size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
