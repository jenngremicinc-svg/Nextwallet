import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Landmark, 
  PieChart, 
  Users, 
  BrainCircuit, 
  ShieldCheck, 
  Briefcase, 
  Wallet, 
  FileText, 
  RefreshCw, 
  TrendingUp, 
  CheckCircle2, 
  Layers,
  ArrowRight,
  Activity,
  Globe
} from 'lucide-react';

export default function MultiInstitutionWealth() {
  const [activeTab, setActiveTab] = useState<'NET_WORTH' | 'INSTITUTIONS' | 'ASSET_REGISTRY' | 'FAMILY_OFFICE' | 'AI_ADVISOR'>('NET_WORTH');
  const [loading, setLoading] = useState(true);

  const [netWorth, setNetWorth] = useState<any>(null);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [familyOffice, setFamilyOffice] = useState<any[]>([]);
  const [aiInsights, setAiInsights] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [nwRes, instRes, assetRes, foRes, aiRes] = await Promise.all([
        fetch('/api/v1/wealth/net-worth').then(r => r.json()),
        fetch('/api/v1/wealth/institutions').then(r => r.json()),
        fetch('/api/v1/wealth/asset-registry').then(r => r.json()),
        fetch('/api/v1/wealth/family-office').then(r => r.json()),
        fetch('/api/v1/wealth/ai-advisor').then(r => r.json())
      ]);

      setNetWorth(nwRes);
      setInstitutions(instRes.institutions || []);
      setAssets(assetRes.assets || []);
      setFamilyOffice(foRes.members || []);
      setAiInsights(aiRes.insights || []);
    } catch (err) {
      console.error("Failed to load Multi-Institution Wealth data", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200">
      
      {/* Header */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/10 rounded-xl border border-blue-500/30">
              <Globe className="text-blue-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Multi-Institution Wealth Platform
                <span className="bg-blue-500/15 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  Digital Family Office
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Unified Net Worth, Financial Institution Layer, and Family Office Governance.</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'NET_WORTH', label: 'Net Worth' },
            { id: 'INSTITUTIONS', label: 'Institution Layer' },
            { id: 'ASSET_REGISTRY', label: 'Asset Registry' },
            { id: 'FAMILY_OFFICE', label: 'Family Office' },
            { id: 'AI_ADVISOR', label: 'AI Executive Advisor' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/15' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-3">
            <RefreshCw className="animate-spin text-blue-400" size={32} />
            <span className="font-mono text-xs text-slate-500">Synchronizing global multi-institution wealth data...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* NET WORTH DASHBOARD */}
            {activeTab === 'NET_WORTH' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                
                {/* Top Level Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Landmark size={64} className="text-emerald-400" />
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Total Trust Assets</span>
                    </div>
                    <div className="text-3xl font-black text-white">${(netWorth?.totalAssets || 0).toLocaleString()}</div>
                  </div>

                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Activity size={64} className="text-rose-400" />
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Total Liabilities</span>
                    </div>
                    <div className="text-3xl font-black text-white">${(netWorth?.totalLiabilities || 0).toLocaleString()}</div>
                  </div>

                  <div className="bg-slate-900/40 border border-blue-900/30 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.05)]">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <TrendingUp size={64} className="text-blue-400" />
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[10px] font-mono text-blue-400 uppercase font-bold tracking-widest">Unified Net Worth</span>
                    </div>
                    <div className="text-3xl font-black text-blue-400">${(netWorth?.netWorth || 0).toLocaleString()}</div>
                  </div>
                </div>

                {/* Asset Breakdown */}
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2 mb-6">
                    <PieChart className="text-blue-400" size={14} /> Consolidated Asset Breakdown
                  </h3>
                  
                  <div className="space-y-4">
                    {netWorth?.breakdown.map((item: any) => (
                      <div key={item.id} className="flex flex-col gap-2">
                        <div className="flex justify-between items-center font-mono text-xs">
                          <span className="text-slate-300 font-bold">{item.category}</span>
                          <span className="text-slate-400">${item.value.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }} 
                              animate={{ width: `${item.percentage}%` }} 
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="h-full bg-blue-500 rounded-full"
                            />
                          </div>
                          <span className="w-12 text-right font-mono text-[10px] text-slate-500">{item.percentage}%</span>
                          <span className={`w-12 text-right font-mono text-[10px] font-bold ${item.trend.startsWith('+') ? 'text-emerald-400' : item.trend.startsWith('-') ? 'text-rose-400' : 'text-slate-500'}`}>
                            {item.trend}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {/* INSTITUTION LAYER */}
            {activeTab === 'INSTITUTIONS' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {institutions.map(inst => (
                    <div key={inst.id} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 hover:bg-slate-900/40 transition-colors">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                          {inst.name === 'Fiserv' ? <Landmark className="text-emerald-400" size={20} /> :
                           inst.name === 'Fidelity' ? <TrendingUp className="text-blue-400" size={20} /> :
                           inst.name === 'Fireblocks' ? <Layers className="text-purple-400" size={20} /> :
                           <Briefcase className="text-amber-400" size={20} />}
                        </div>
                        <span className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase tracking-wider rounded flex items-center gap-1">
                          <CheckCircle2 size={10} /> {inst.status}
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-bold text-slate-200">{inst.name}</h4>
                      <div className="text-[10px] text-slate-500 font-mono mt-1">{inst.type}</div>
                      
                      <div className="mt-6 pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-400">{inst.accounts} Connected Accounts</span>
                        <span className="text-slate-600">Sync: {new Date(inst.lastSync).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}

                  {/* Add Integration Card */}
                  <div className="bg-slate-950 border border-dashed border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-slate-900/30 transition-colors cursor-pointer group">
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-slate-400 group-hover:text-blue-400 transition-colors mb-4">
                      <RefreshCw size={20} />
                    </div>
                    <h4 className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">Add Financial Provider</h4>
                    <p className="text-[10px] text-slate-500 font-mono mt-2 max-w-[200px]">Connect a new bank, brokerage, or custodian via API adapter.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ASSET REGISTRY */}
            {activeTab === 'ASSET_REGISTRY' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <FileText className="text-blue-400" size={14} /> Enterprise Asset Registry
                    </h4>
                  </div>
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-normal">ASSET NAME</th>
                        <th className="px-6 py-3 font-normal">ASSET CLASS</th>
                        <th className="px-6 py-3 font-normal">CUSTODIAN / RECORD</th>
                        <th className="px-6 py-3 font-normal">STATUS</th>
                        <th className="px-6 py-3 font-normal text-right">VALUE (USD)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {assets.map(asset => (
                        <tr key={asset.id} className="hover:bg-slate-900/20">
                          <td className="px-6 py-4 text-slate-200 font-bold">{asset.name}</td>
                          <td className="px-6 py-4 text-slate-400">{asset.type}</td>
                          <td className="px-6 py-4 text-slate-400 flex items-center gap-2">
                            <Building2 size={12} className="text-slate-600" /> {asset.custodian}
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-slate-400 rounded">
                              {asset.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-emerald-400 font-bold text-right">${asset.value.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* FAMILY OFFICE */}
            {activeTab === 'FAMILY_OFFICE' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <Users className="text-blue-400" size={14} /> Family Office Roles & Access
                    </h4>
                  </div>
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-normal">MEMBER / ENTITY</th>
                        <th className="px-6 py-3 font-normal">OFFICIAL ROLE</th>
                        <th className="px-6 py-3 font-normal">PLATFORM ACCESS</th>
                        <th className="px-6 py-3 font-normal text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {familyOffice.map(member => (
                        <tr key={member.id} className="hover:bg-slate-900/20">
                          <td className="px-6 py-4 text-slate-200 font-bold flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800 text-slate-500">
                              {member.name.charAt(0)}
                            </div>
                            {member.name}
                          </td>
                          <td className="px-6 py-4 text-slate-400">{member.role}</td>
                          <td className="px-6 py-4 text-blue-400">{member.access.replace(/_/g, ' ')}</td>
                          <td className="px-6 py-4 text-right">
                            {member.status === 'ACTIVE' 
                              ? <span className="text-emerald-400 flex items-center justify-end gap-1"><CheckCircle2 size={12}/> ACTIVE</span>
                              : <span className="text-slate-500">INACTIVE</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* AI ADVISOR */}
            {activeTab === 'AI_ADVISOR' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {aiInsights.map((insight) => (
                    <div key={insight.id} className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[9px] font-mono text-slate-400">
                            {insight.category.replace(/_/g, ' ')}
                          </div>
                          <BrainCircuit size={16} className="text-blue-400" />
                        </div>
                        <div className="text-sm font-bold text-slate-200 leading-tight">
                          "{insight.query}"
                        </div>
                        <div className="text-xs text-slate-400 font-mono leading-relaxed border-t border-slate-900 pt-4">
                          {insight.response}
                        </div>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-blue-400 font-bold flex items-center gap-1">
                          Action Ready <ArrowRight size={10} />
                        </span>
                        <span className="text-slate-600">{new Date(insight.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-4 bg-slate-900/30 border border-slate-800 rounded-xl flex items-start gap-3 mt-4">
                  <ShieldCheck size={20} className="text-blue-400 shrink-0" />
                  <p className="text-[10px] font-mono text-slate-400 leading-relaxed">
                    <strong>Autonomous Operations Safeguard:</strong> The AI Executive Advisor can prepare workflows and recommendations across all integrated institutions, but high-impact actions (moving money, changing ownership, altering governance policies) strictly require human authorization under Sovereign Trust rules.
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
