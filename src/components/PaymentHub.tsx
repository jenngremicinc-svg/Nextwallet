import React, { useState, useEffect } from 'react';

export function PaymentHub() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetch('/api/v1/payments')
      .then(res => res.json())
      .then(data => setPayments(data.payments))
      .catch(err => console.error(err));
  }, []);

  const handleApprove = (id: string) => {
    fetch(`/api/v1/payments/${id}/approve`, { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPayments(prev => prev.map((p: any) => p.id === id ? { ...p, status: 'Processing' } : p));
        }
      })
      .catch(err => console.error(err));
  };

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Enterprise Payment Hub</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Source</th>
              <th className="px-6 py-3">Destination</th>
              <th className="px-6 py-3">Product</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p: any) => (
              <tr key={p.id} className="bg-slate-900 border-b border-slate-800">
                <td className="px-6 py-4 font-mono text-indigo-400">{p.id}</td>
                <td className="px-6 py-4">{p.source}</td>
                <td className="px-6 py-4">{p.destination}</td>
                <td className="px-6 py-4">{p.product}</td>
                <td className="px-6 py-4 font-mono">{p.amount} {p.currency}</td>
                <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${p.status === 'Settled' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {p.status}
                    </span>
                </td>
                <td className="px-6 py-4">
                  {p.status === 'Pending Approval' && (
                    <button onClick={() => handleApprove(p.id)} className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold uppercase">
                      Approve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
