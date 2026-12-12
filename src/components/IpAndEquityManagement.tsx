import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, 
  Code, 
  CheckCircle2, 
  Construction, 
  PieChart, 
  LineChart, 
  BrainCircuit,
  FileText,
  ShieldCheck,
  Building2,
  DollarSign,
  TrendingUp,
  Award,
  BookOpen,
  Edit2,
  Save,
  X,
  RefreshCw
} from 'lucide-react';

export default function IpAndEquityManagement() {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'IP_PORTFOLIO' | 'EQUITY_CAP_TABLE' | 'AI_VALUATION'>('DASHBOARD');
  const [loading, setLoading] = useState(true);

  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [capTable, setCapTable] = useState<any[]>([]);
  const [valuations, setValuations] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);

  // States for dynamic IP estimated value editing
  const [editingIpId, setEditingIpId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleUpdateValue = async (id: string) => {
    try {
      setUpdatingId(id);
      const res = await fetch('/api/v1/ip-portfolio/update-value', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, estimatedValue: Number(editingValue) })
      });
      const data = await res.json();
      if (data.success) {
        await fetchData();
        setEditingIpId(null);
      }
    } catch (err) {
      console.error("Failed to update estimated value", err);
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [portRes, capRes, valRes, metRes] = await Promise.all([
        fetch('/api/v1/ip-portfolio').then(r => r.json()),
        fetch('/api/v1/equity-management').then(r => r.json()),
        fetch('/api/v1/ai-valuation').then(r => r.json()),
        fetch('/api/v1/ip-metrics').then(r => r.json())
      ]);

      setPortfolio(portRes.portfolio || []);
      setCapTable(capRes.capTable || []);
      setValuations(valRes.valuations || []);
      setMetrics(metRes.metrics || null);
    } catch (err) {
      console.error("Failed to load IP & Equity data", err);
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
            <div className="p-2 bg-purple-600/10 rounded-xl border border-purple-500/30">
              <Briefcase className="text-purple-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Intellectual Property & Equity Management
                <span className="bg-purple-500/15 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  Sprint 12 Core
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Unified administration of software assets, patents, cap tables, and corporate equity.</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'DASHBOARD', label: 'Executive Dashboard' },
            { id: 'IP_PORTFOLIO', label: 'IP Portfolio' },
            { id: 'EQUITY_CAP_TABLE', label: 'Equity & Cap Table' },
            { id: 'AI_VALUATION', label: 'AI Valuation' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/15' 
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
            <div className="animate-spin text-purple-400">
              <Briefcase size={32} />
            </div>
            <span className="font-mono text-xs text-slate-500">Retrieving proprietary assets and equity ledgers...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* DASHBOARD */}
            {activeTab === 'DASHBOARD' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                
                {/* Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Estimated IP Value</span>
                      <DollarSign size={16} className="text-emerald-400" />
                    </div>
                    <div className="text-2xl font-black text-white">${(metrics?.totalIpValue / 1000000).toFixed(1)}M</div>
                  </div>
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">IP Revenue YTD</span>
                      <TrendingUp size={16} className="text-emerald-400" />
                    </div>
                    <div className="text-2xl font-black text-white">${metrics?.totalRevenue.toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Software Products</span>
                      <Code size={16} className="text-purple-400" />
                    </div>
                    <div className="text-2xl font-black text-white">{metrics?.completedProducts} / {metrics?.totalProducts}</div>
                  </div>
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Active Cap Tables</span>
                      <PieChart size={16} className="text-amber-400" />
                    </div>
                    <div className="text-2xl font-black text-white">2</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Trust Asset Overview */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2 mb-6">
                      <ShieldCheck className="text-emerald-400" size={14} /> Trust Ownership Structure
                    </h3>
                    
                    <div className="space-y-4 font-mono text-xs text-slate-400">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="flex items-center gap-2 text-slate-200 font-bold"><Building2 size={14}/> Revocable Living Trust</span>
                        <span className="text-emerald-400">Active</span>
                      </div>
                      
                      <div className="pl-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2"><PieChart size={12} className="text-amber-400"/> Corporate Equity</span>
                          <span className="text-slate-300">82% Company Shares</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2"><Code size={12} className="text-purple-400"/> Intellectual Property</span>
                          <span className="text-slate-300">{metrics?.completedProducts} Software Products</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2"><DollarSign size={12} className="text-emerald-400"/> Treasury</span>
                          <span className="text-slate-300">$18.5M Reserves</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2"><BookOpen size={12} className="text-indigo-400"/> Digital Evidence</span>
                          <span className="text-slate-300">Vault Integrated</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Software Milestone Progress */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2 mb-6">
                      <Award className="text-purple-400" size={14} /> Software Master Portfolio
                    </h3>
                    
                    <div className="space-y-4 font-mono text-[11px]">
                      {portfolio.map(ip => (
                        <div key={ip.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {ip.status === 'COMPLETED' ? (
                              <CheckCircle2 size={14} className="text-emerald-400" />
                            ) : (
                              <Construction size={14} className="text-amber-400" />
                            )}
                            <span className={ip.status === 'COMPLETED' ? 'text-slate-200 font-bold' : 'text-slate-400'}>
                              {ip.name}
                            </span>
                          </div>
                          <span className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-slate-500">
                            {ip.status === 'COMPLETED' ? 'PRODUCTION' : 'IN_DEVELOPMENT'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* IP PORTFOLIO */}
            {activeTab === 'IP_PORTFOLIO' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <Code className="text-purple-400" size={14} /> Software & IP Assets
                    </h4>
                  </div>
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-normal">ASSET NAME</th>
                        <th className="px-6 py-3 font-normal">STATUS</th>
                        <th className="px-6 py-3 font-normal">OWNERSHIP</th>
                        <th className="px-6 py-3 font-normal text-right">EST. VALUE</th>
                        <th className="px-6 py-3 font-normal text-right">REVENUE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {portfolio.map(ip => (
                        <tr key={ip.id} className="hover:bg-slate-900/20">
                          <td className="px-6 py-4">
                            <div className="text-slate-200 font-bold">{ip.name}</div>
                            <div className="text-[9px] text-slate-500 mt-1">{ip.repo}</div>
                          </td>
                          <td className="px-6 py-4">
                            {ip.status === 'COMPLETED' ? (
                              <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 size={12}/> COMPLETED</span>
                            ) : (
                              <span className="text-amber-400 flex items-center gap-1"><Construction size={12}/> DEVELOPMENT</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-slate-300">{ip.ownership}</div>
                            <div className="text-[9px] text-slate-500 mt-1">{ip.share}% Share</div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {editingIpId === ip.id ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <span className="text-slate-500">$</span>
                                <input
                                  type="number"
                                  value={editingValue}
                                  onChange={(e) => setEditingValue(e.target.value)}
                                  className="w-28 bg-slate-950 border border-slate-800 text-slate-100 rounded px-1.5 py-1 text-right text-[11px] focus:outline-none focus:border-purple-500"
                                />
                                <button
                                  onClick={() => handleUpdateValue(ip.id)}
                                  disabled={updatingId === ip.id}
                                  className="p-1 bg-purple-600 hover:bg-purple-500 text-white rounded transition-colors disabled:opacity-50"
                                  title="Save"
                                >
                                  {updatingId === ip.id ? (
                                    <RefreshCw size={10} className="animate-spin" />
                                  ) : (
                                    <Save size={10} />
                                  )}
                                </button>
                                <button
                                  onClick={() => setEditingIpId(null)}
                                  className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition-colors"
                                  title="Cancel"
                                >
                                  <X size={10} />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-2 group">
                                <span className="text-emerald-400 font-bold">
                                  ${ip.estimatedValue.toLocaleString()}
                                </span>
                                <button
                                  onClick={() => {
                                    setEditingIpId(ip.id);
                                    setEditingValue(ip.estimatedValue.toString());
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded transition-all"
                                  title="Edit Value"
                                >
                                  <Edit2 size={10} />
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-emerald-400 text-right">${ip.revenue.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* EQUITY CAP TABLE */}
            {activeTab === 'EQUITY_CAP_TABLE' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <PieChart className="text-amber-400" size={14} /> Corporate Cap Table
                    </h4>
                  </div>
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-normal">ENTITY</th>
                        <th className="px-6 py-3 font-normal">SHARE CLASS</th>
                        <th className="px-6 py-3 font-normal">OWNER</th>
                        <th className="px-6 py-3 font-normal text-right">SHARES</th>
                        <th className="px-6 py-3 font-normal text-right">% OWNERSHIP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {capTable.map(eq => (
                        <tr key={eq.id} className="hover:bg-slate-900/20">
                          <td className="px-6 py-4 text-slate-300 font-bold">{eq.entity}</td>
                          <td className="px-6 py-4 text-slate-400">{eq.class}</td>
                          <td className="px-6 py-4 text-slate-300">{eq.owner}</td>
                          <td className="px-6 py-4 text-slate-300 text-right">{eq.shares.toLocaleString()}</td>
                          <td className="px-6 py-4 text-amber-400 font-bold text-right">{eq.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* AI VALUATION */}
            {activeTab === 'AI_VALUATION' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {valuations.map((val) => (
                    <div key={val.id} className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="text-xs font-bold text-slate-200">
                            {val.asset}
                          </div>
                          <BrainCircuit size={16} className="text-purple-400" />
                        </div>
                        <div className="text-3xl font-black text-emerald-400">{val.estimatedValue}</div>
                        <div className="text-[11px] text-slate-400 font-mono leading-relaxed space-y-1 border-t border-slate-800 pt-3">
                          <div><strong className="text-slate-500">Methodology:</strong> {val.methodology}</div>
                          <div><strong className="text-slate-500">Assumption:</strong> {val.assumption}</div>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-amber-400 flex items-center gap-1">
                          <CheckCircle2 size={10} /> {val.confidence} Confidence
                        </span>
                        <span className="text-slate-600">{new Date(val.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-4 bg-slate-900/30 border border-slate-800 rounded-xl flex items-start gap-3">
                  <ShieldCheck size={20} className="text-indigo-400 shrink-0" />
                  <p className="text-[10px] font-mono text-slate-400 leading-relaxed">
                    <strong>Disclaimer:</strong> AI Copilot valuations are for informational and internal tracking purposes only. Formal valuations of intellectual property, software assets, and equity should be performed using recognized valuation methodologies by qualified professionals.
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
