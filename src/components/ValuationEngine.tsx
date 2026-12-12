import React, { useState, useEffect } from 'react';

export function ValuationEngine() {
  const [valuations, setValuations] = useState([]);

  useEffect(() => {
    fetch('/api/v1/valuations')
      .then(res => res.json())
      .then(data => setValuations(data.valuations))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Enterprise Valuation Engine</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Asset</th>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Method</th>
              <th className="px-6 py-3">Value</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {valuations.map((v: any) => (
              <tr key={v.id} className="bg-slate-900 border-b border-slate-800">
                <td className="px-6 py-4 font-mono text-indigo-400">{v.id}</td>
                <td className="px-6 py-4">{v.asset}</td>
                <td className="px-6 py-4 font-mono">{v.date}</td>
                <td className="px-6 py-4">{v.method}</td>
                <td className="px-6 py-4 font-mono">${v.value.toLocaleString()}</td>
                <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${v.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {v.status}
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
