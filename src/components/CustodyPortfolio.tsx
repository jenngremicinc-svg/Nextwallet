import React, { useState, useEffect } from 'react';

export function CustodyPortfolio() {
  const [assets, setAssets] = useState([]);

  useEffect(() => {
    fetch('/api/v1/assets')
      .then(res => res.json())
      .then(data => setAssets(data.assets))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Custody & Portfolio Center</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">Asset</th>
              <th className="px-6 py-3">Class</th>
              <th className="px-6 py-3">Custodian</th>
              <th className="px-6 py-3">Market Value</th>
              <th className="px-6 py-3">Gain/Loss</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a: any) => {
              const gainLoss = a.value - a.basis;
              return (
                <tr key={a.id} className="bg-slate-900 border-b border-slate-800">
                  <td className="px-6 py-4 text-white font-bold">{a.name}</td>
                  <td className="px-6 py-4">{a.class}</td>
                  <td className="px-6 py-4">{a.custodian}</td>
                  <td className="px-6 py-4 font-mono">${a.value.toLocaleString()}</td>
                  <td className={`px-6 py-4 font-mono ${gainLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {gainLoss >= 0 ? '+' : ''}${gainLoss.toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
