import React, { useState, useEffect } from 'react';

export function InvestmentPerformance() {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetch('/api/v1/performance')
      .then(res => res.json())
      .then(data => setMetrics(data.metrics))
      .catch(err => console.error(err));
  }, []);

  if (!metrics) return <div>Loading...</div>;

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Investment Performance & Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Core Metrics</h3>
            <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Total Return</span>
                <span className="font-mono text-emerald-400">{metrics.totalReturn}%</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Total Income</span>
                <span className="font-mono text-white">${metrics.income.toLocaleString()}</span>
            </div>
        </div>
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Asset Allocation</h3>
            {metrics.assetAllocation.map((a: any) => (
                <div key={a.class} className="flex justify-between py-2 border-b border-slate-800">
                    <span className="text-slate-400">{a.class}</span>
                    <span className="font-mono text-white">{a.percentage}%</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
