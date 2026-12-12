import React, { useState, useEffect } from 'react';

export function CardWalletPlatform() {
  const [cards, setCards] = useState([]);

  useEffect(() => {
    fetch('/api/v1/cards')
      .then(res => res.json())
      .then(data => setCards(data.cards))
      .catch(err => console.error(err));
  }, []);

  const handleToggleFreeze = (id: string) => {
    fetch(`/api/v1/cards/${id}/freeze`, { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCards(prev => prev.map((c: any) => c.id === id ? data.card : c));
        }
      })
      .catch(err => console.error(err));
  };

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Enterprise Card & Wallet Platform</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Card Management</h3>
            <table className="w-full text-sm text-left text-slate-400">
              <thead className="text-xs text-slate-500 uppercase bg-slate-950">
                <tr>
                  <th className="px-2 py-2">Holder</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {cards.map((c: any) => (
                  <tr key={c.id} className="border-b border-slate-800">
                    <td className="px-2 py-2">{c.holder}</td>
                    <td className="px-2 py-2">{c.type}</td>
                    <td className="px-2 py-2">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${c.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                        <button onClick={() => handleToggleFreeze(c.id)} className="text-[10px] text-indigo-400 hover:text-indigo-300">
                            {c.status === 'Active' ? 'Freeze' : 'Unfreeze'}
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Wallet Overview</h3>
            <div className="text-sm text-slate-400">
                <div className="flex justify-between border-b border-slate-800 py-2">
                    <span>Trust Checking</span>
                    <span className="font-mono text-white">$145,230.00</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 py-2">
                    <span>Stablecoin Reserve</span>
                    <span className="font-mono text-white">USDC 25,000.00</span>
                </div>
                <div className="flex justify-between py-2">
                    <span>Aggregate Exposure</span>
                    <span className="font-mono text-white">$170,230.00</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
