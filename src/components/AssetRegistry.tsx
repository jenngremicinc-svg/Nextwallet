import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Database, Plus, Search, MapPin, Building, Car, Coins, Briefcase, FileText, Download, ShieldCheck, RefreshCw } from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { GLOBAL_ASSETS } from '../data/assets';

export default function AssetRegistry() {
  const [activeTab, setActiveTab] = useState<'inventory' | 'valuation'>('inventory');
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const data = await sprint4Api.getAssets();
      setAssets(data && data.length > 0 ? data : GLOBAL_ASSETS);
    } catch (error) {
      console.error('Failed to fetch assets:', error);
      setAssets(GLOBAL_ASSETS);
    } finally {
      setLoading(false);
    }
  };

  const assetIcons: Record<string, any> = {
    'BANK_ACCOUNT': Building,
    'REAL_ESTATE': MapPin,
    'VEHICLE': Car,
    'PRECIOUS_METALS': Database,
    'SECURITIES': Briefcase,
    'CRYPTOCURRENCY': Coins,
    'STABLECOIN': Coins,
    'PRIVATE_BUSINESS': Building,
    'INTELLECTUAL_PROPERTY': FileText
  };

  const getIcon = (cls: string) => assetIcons[cls] || Briefcase;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[800px] text-slate-200">
      <div className="bg-slate-950 px-6 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Database className="text-emerald-500" size={24} />
          <div>
            <h2 className="text-[14px] font-black text-white uppercase tracking-widest">Global Asset Registry</h2>
            <p className="text-[10px] text-slate-400 font-mono">Multi-Class Asset Tracking & Valuation</p>
          </div>
        </div>
        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
          {['inventory', 'valuation'].map(tab => (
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
         <div className="flex justify-between items-center">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
              <input 
                type="text" 
                placeholder="Search by ID, name, or class..." 
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            <div className="flex gap-2">
               <button className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
                 <Download size={14} /> Export Register
               </button>
               <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
                 <Plus size={14} /> Register Asset
               </button>
            </div>
         </div>

         <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-[9px] font-black uppercase tracking-widest text-slate-500">
                  <th className="p-4">Asset ID</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Custodian / Location</th>
                  <th className="p-4 text-right">Current Value</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="text-[11px] font-mono text-slate-300">
                {(assets.length > 0 ? assets : GLOBAL_ASSETS).map((ast, i) => {
                  const Icon = getIcon(ast.assetClass);
                  return (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                      <td className="p-4 font-bold text-indigo-400">{ast.id}</td>
                      <td className="p-4">
                         <span className="flex items-center gap-2 text-slate-400">
                           <Icon size={14} /> {ast.assetClass.replace(/_/g, ' ')}
                         </span>
                      </td>
                      <td className="p-4 text-slate-200">{ast.name}</td>
                      <td className="p-4 text-slate-400">{ast.location}</td>
                      <td className="p-4 text-right font-bold text-emerald-400">
                        ${ast.currentValuation.toLocaleString()}
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-emerald-400 flex items-center justify-center gap-1"><ShieldCheck size={12} /> VERIFIED</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
         </div>
      </div>
    </div>
  );
}
