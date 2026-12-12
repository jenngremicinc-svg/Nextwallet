import React, { useState, useEffect } from 'react';

export function TreasuryLiquidityCenter() {
  const [positions, setPositions] = useState([]);
  const [forecast, setForecast] = useState([]);

  useEffect(() => {
    fetch('/api/v1/treasury/positions')
      .then(res => res.json())
      .then(data => setPositions(data.positions))
      .catch(err => console.error(err));
      
    fetch('/api/v1/treasury/forecast')
      .then(res => res.json())
      .then(data => setForecast(data.forecast))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Treasury & Liquidity Center</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Cash Position</h3>
            {positions.map((p: any) => (
                <div key={p.institution} className="flex justify-between border-b border-slate-800 py-2">
                    <span className="text-slate-400">{p.institution} ({p.type})</span>
                    <span className="font-mono text-white">${p.balance.toLocaleString()}</span>
                </div>
            ))}
        </div>
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Liquidity Forecast</h3>
            {forecast.map((f: any) => (
                <div key={f.period} className="flex justify-between border-b border-slate-800 py-2">
                    <span className="text-slate-400">{f.period}</span>
                    <span className={`font-mono ${f.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {f.net >= 0 ? '+' : ''}${f.net.toLocaleString()}
                    </span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
