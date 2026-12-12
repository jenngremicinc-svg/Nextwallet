import React, { useState, useEffect } from 'react';

export function DistributionManagement() {
  const [distributions, setDistributions] = useState([]);

  useEffect(() => {
    fetch('/api/v1/distributions')
      .then(res => res.json())
      .then(data => setDistributions(data.distributions))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Distribution Management</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Beneficiary</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {distributions.map((d: any) => (
              <tr key={d.id} className="bg-slate-900 border-b border-slate-800">
                <td className="px-6 py-4 font-mono text-indigo-400">{d.id}</td>
                <td className="px-6 py-4">{d.beneficiary}</td>
                <td className="px-6 py-4">{d.type}</td>
                <td className="px-6 py-4 font-mono">${d.amount.toLocaleString()}</td>
                <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${d.status === 'Settled' ? 'bg-emerald-500/10 text-emerald-400' : d.status === 'Approved' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {d.status}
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
