import React, { useState, useEffect } from 'react';

export function CorporateActions() {
  const [actions, setActions] = useState([]);

  useEffect(() => {
    fetch('/api/v1/corporate-actions')
      .then(res => res.json())
      .then(data => setActions(data.actions))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Corporate Actions & Income</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Asset</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {actions.map((a: any) => (
              <tr key={a.id} className="bg-slate-900 border-b border-slate-800">
                <td className="px-6 py-4 font-mono text-indigo-400">{a.id}</td>
                <td className="px-6 py-4">{a.asset}</td>
                <td className="px-6 py-4">{a.type}</td>
                <td className="px-6 py-4 font-mono">${a.amount.toLocaleString()}</td>
                <td className="px-6 py-4 font-mono">{a.date}</td>
                <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${a.status === 'Processed' ? 'bg-emerald-500/10 text-emerald-400' : a.status === 'Scheduled' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {a.status}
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
