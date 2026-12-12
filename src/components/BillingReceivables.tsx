import React, { useState, useEffect } from 'react';

export function BillingReceivables() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    fetch('/api/v1/invoices')
      .then(res => res.json())
      .then(data => setInvoices(data.invoices))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Billing & Receivables</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3">Service</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((i: any) => (
              <tr key={i.id} className="bg-slate-900 border-b border-slate-800">
                <td className="px-6 py-4 font-mono text-indigo-400">{i.id}</td>
                <td className="px-6 py-4">{i.client}</td>
                <td className="px-6 py-4">{i.service}</td>
                <td className="px-6 py-4 font-mono">${i.amount.toLocaleString()}</td>
                <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${i.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400' : i.status === 'Open' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {i.status}
                    </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
