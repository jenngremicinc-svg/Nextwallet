import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building, Wallet, Landmark, Activity, ArrowRight, ArrowDown, ArrowUp, RefreshCw, Plus, CreditCard, Shield, Banknote, Search, FileText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { sprint4Api } from '../lib/api';

export default function TreasuryManagement() {
  const [activeTab, setActiveTab] = useState<'positions' | 'accounts' | 'transfers'>('positions');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const data = await sprint4Api.getTreasuryAccounts();
      setAccounts(data);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const positions = accounts.length > 0 ? accounts.reduce((acc: any[], curr) => {
    const existing = acc.find(a => a.name === curr.type);
    if (existing) {
      existing.value += curr.balance;
    } else {
      acc.push({ 
        name: curr.type, 
        value: curr.balance, 
        color: curr.type === 'CASH' ? '#3b82f6' : 
               curr.type === 'BANK' ? '#10b981' :
               curr.type === 'STABLECOIN' ? '#6366f1' :
               curr.type === 'DIGITAL_VAULT' ? '#f59e0b' : '#8b5cf6'
      });
    }
    return acc;
  }, []) : [
    { name: 'Cash (USD)', value: 4500000, color: '#3b82f6' },
    { name: 'Bank Accounts', value: 12500000, color: '#10b981' },
    { name: 'Stablecoins (USDC)', value: 8200000, color: '#6366f1' },
    { name: 'Digital Asset Vault', value: 3400000, color: '#f59e0b' },
    { name: 'Internal Trust Accounts', value: 21000000, color: '#8b5cf6' }
  ];

  const totalLiquidity = positions.reduce((acc, curr) => acc + curr.value, 0);

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[800px] text-slate-200">
      <div className="bg-slate-950 px-6 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Landmark className="text-emerald-500" size={24} />
          <div>
            <h2 className="text-[14px] font-black text-white uppercase tracking-widest">Treasury Management Engine</h2>
            <p className="text-[10px] text-slate-400 font-mono">Real-time balances & liquidity monitoring</p>
          </div>
        </div>
        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
          {['positions', 'accounts', 'transfers'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-md transition-all ${
                activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-black/20 custom-scrollbar space-y-6">
        {activeTab === 'positions' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl col-span-1 md:col-span-4 flex justify-between items-center">
                 <div>
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Treasury Liquidity</h3>
                   <div className="text-3xl font-mono text-emerald-400">{formatCurrency(totalLiquidity)}</div>
                 </div>
                 <div className="flex gap-2">
                   <button className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
                     <RefreshCw size={14} /> Sync Balances
                   </button>
                   <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
                     <Plus size={14} /> New Account
                   </button>
                 </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl h-[350px] flex flex-col">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Treasury Allocation</h3>
                <div className="flex-1 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={positions}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {positions.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }}
                      />
                      <Legend 
                        wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col">
                 <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Position Details</h3>
                 <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                   {positions.map((pos, idx) => (
                     <div key={idx} className="flex items-center justify-between bg-slate-950/50 p-3 rounded-lg border border-slate-800/50 hover:border-slate-700 transition-colors">
                       <div className="flex items-center gap-3">
                         <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pos.color }} />
                         <span className="text-[12px] font-bold text-slate-200">{pos.name}</span>
                       </div>
                       <div className="text-[12px] font-mono text-slate-300">
                         {formatCurrency(pos.value)}
                       </div>
                     </div>
                   ))}
                 </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'accounts' && (
          <div className="space-y-4">
             <div className="flex justify-between items-center">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                  <input 
                    type="text" 
                    placeholder="Search accounts..." 
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
                  <Plus size={14} /> Add Account
                </button>
             </div>
             
             <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-500">
                      <th className="p-4">Account Name</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Identifier</th>
                      <th className="p-4">Routing/Network</th>
                      <th className="p-4 text-right">Balance</th>
                      <th className="p-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-[11px] font-mono text-slate-300">
                    {(accounts.length > 0 ? accounts : [
                      { name: 'Operating Cash', type: 'BANK', identifier: '****4921', network: 'JPMorgan Chase', balance: 12500000, status: 'ACTIVE' },
                      { name: 'Corporate Treasury', type: 'STABLECOIN', identifier: '0x7a...9f2b', network: 'Ethereum (USDC)', balance: 8200000, status: 'ACTIVE' },
                      { name: 'Grantor Trust A', type: 'INTERNAL_TRUST', identifier: 'TR-10294', network: 'Internal Ledger', balance: 15000000, status: 'ACTIVE' },
                      { name: 'Cold Storage Vault', type: 'DIGITAL_VAULT', identifier: 'Vault-01', network: 'Fireblocks', balance: 3400000, status: 'ACTIVE' },
                    ]).map((acc, i) => (
                      <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                        <td className="p-4 font-bold text-slate-200">{acc.name}</td>
                        <td className="p-4">
                           <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-[9px] uppercase tracking-wider">{acc.type}</span>
                        </td>
                        <td className="p-4">{acc.identifier}</td>
                        <td className="p-4 text-slate-400">{acc.network}</td>
                        <td className="p-4 text-right font-bold text-emerald-400">{formatCurrency(acc.balance)}</td>
                        <td className="p-4 text-center">
                          <span className="text-emerald-400 flex items-center justify-center gap-1"><Shield size={12} /> {acc.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === 'transfers' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">Initiate Transfer</h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">From Account</label>
                    <select className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500">
                      <option>Operating Cash (****4921)</option>
                      <option>Corporate Treasury (0x7a...)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">To Account</label>
                    <select className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500">
                      <option>Grantor Trust A (TR-10294)</option>
                      <option>External Wire...</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Amount</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                      <input type="number" placeholder="0.00" className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1">Memo</label>
                    <input type="text" placeholder="Transfer description..." className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500" />
                  </div>
                  
                  <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors mt-4">
                    <ArrowRight size={14} /> Review Transfer
                  </button>
                </div>
             </div>
             
             <div className="lg:col-span-2 space-y-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Recent Settlements</h3>
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  {[
                    { id: 'TX-9812A', date: '2026-07-18 14:22:10', from: 'Operating Cash', to: 'Grantor Trust A', amount: 250000, status: 'SETTLED' },
                    { id: 'TX-9812B', date: '2026-07-18 10:15:00', from: 'Corporate Treasury', to: 'Operating Cash', amount: 1000000, status: 'SETTLED' },
                    { id: 'TX-9812C', date: '2026-07-17 16:45:22', from: 'Client Escrow', to: 'Operating Cash', amount: 50000, status: 'SETTLED' }
                  ].map((tx, i) => (
                    <div key={i} className="flex items-center justify-between p-4 border-b border-slate-800/50 last:border-0 hover:bg-slate-800/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="bg-emerald-500/10 p-2 rounded-full">
                           <RefreshCw className="text-emerald-500" size={16} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                             <span className="text-[12px] font-bold text-slate-200">{tx.from} <ArrowRight className="inline text-slate-500" size={12} /> {tx.to}</span>
                          </div>
                          <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 mt-1">
                             <span>{tx.id}</span>
                             <span>•</span>
                             <span>{tx.date}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                         <div className="text-[12px] font-mono font-bold text-emerald-400">{formatCurrency(tx.amount)}</div>
                         <div className="text-[9px] font-black uppercase tracking-widest text-emerald-500 mt-1">{tx.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
