import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Network, 
  BrainCircuit, 
  ShieldCheck, 
  FileLock2, 
  RefreshCw, 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Cpu, 
  Eye, 
  Layers, 
  ShieldAlert, 
  Search, 
  FileText, 
  History 
} from 'lucide-react';

export default function OmniTrustDigitalTwin() {
  const [activeTab, setActiveTab] = useState<'DIGITAL_TWIN' | 'AIOPS' | 'GOVERNANCE' | 'EVIDENCE'>('DIGITAL_TWIN');
  const [loading, setLoading] = useState(true);

  const [topology, setTopology] = useState<any>(null);
  const [aiops, setAiops] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [evidence, setEvidence] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [twinRes, aiopsRes, govRes, evRes] = await Promise.all([
        fetch('/api/v1/omnitrust/digital-twin').then(r => r.json()),
        fetch('/api/v1/omnitrust/aiops').then(r => r.json()),
        fetch('/api/v1/omnitrust/governance').then(r => r.json()),
        fetch('/api/v1/omnitrust/evidence').then(r => r.json())
      ]);

      setTopology(twinRes);
      setAiops(aiopsRes.insights || []);
      setPolicies(govRes.policies || []);
      setEvidence(evRes.evidence || []);
    } catch (err) {
      console.error("Failed to load OmniTrust data", err);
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
            <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/30">
              <Network className="text-indigo-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                OmniTrust Digital Twin & Governance
                <span className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  Platform Core
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Live relationship graphing, AI operations, and immutable policy evidence.</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'DIGITAL_TWIN', label: 'Digital Twin Graph' },
            { id: 'AIOPS', label: 'AIOps Insights' },
            { id: 'GOVERNANCE', label: 'Policy Center' },
            { id: 'EVIDENCE', label: 'Evidence Vault' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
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
            <RefreshCw className="animate-spin text-indigo-400" size={32} />
            <span className="font-mono text-xs text-slate-500">Synchronizing global platform telemetry...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* DIGITAL TWIN GRAPH */}
            {activeTab === 'DIGITAL_TWIN' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2 mb-6">
                    <Activity className="text-indigo-400" size={14} /> Platform Topology & Entity Relationships
                  </h4>
                  
                  {/* Visual Node Representation (Mock Graph) */}
                  <div className="relative h-[400px] border border-slate-800 rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/10 via-slate-950 to-slate-950"></div>
                    
                    <div className="relative w-full h-full flex flex-wrap gap-8 items-center justify-center z-10">
                      {topology?.nodes.map((node: any) => (
                        <div key={node.id} className={`p-4 rounded-xl border ${node.status === 'WARNING' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-900/80 border-slate-800'} backdrop-blur-md min-w-[160px] text-center shadow-xl`}>
                          <div className="flex justify-center mb-2">
                            {node.type === 'CORE_ASSET' ? <Layers size={20} className="text-emerald-400" /> : 
                             node.type === 'TRUST_ENTITY' ? <FileLock2 size={20} className="text-indigo-400" /> : 
                             <Cpu size={20} className="text-rose-400" />}
                          </div>
                          <div className="text-xs font-bold text-slate-200">{node.label}</div>
                          <div className="text-[10px] font-mono text-slate-500 mt-1">{node.value}</div>
                        </div>
                      ))}
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[10px] font-mono text-slate-500">
                      <span>Live Relational Mapping</span>
                      <span>Last Sync: {new Date(topology?.lastSync).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AIOPS */}
            {activeTab === 'AIOPS' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {aiops.map((insight) => (
                    <div key={insight.id} className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[9px] font-mono text-slate-400">
                            {insight.category.replace(/_/g, ' ')}
                          </div>
                          {insight.severity === 'CRITICAL' ? <ShieldAlert size={16} className="text-rose-400" /> :
                           insight.severity === 'WARNING' ? <AlertTriangle size={16} className="text-amber-400" /> :
                           <BrainCircuit size={16} className="text-indigo-400" />}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-mono">{insight.message}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-emerald-400">{(insight.confidence * 100).toFixed(0)}% Confidence</span>
                        <span className="text-slate-600">{new Date(insight.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* GOVERNANCE */}
            {activeTab === 'GOVERNANCE' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <ShieldCheck className="text-emerald-400" size={14} /> Global Policy Definitions
                    </h4>
                    <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold uppercase transition-colors">
                      Draft New Policy
                    </button>
                  </div>
                  <div className="divide-y divide-slate-900">
                    {policies.map(pol => (
                      <div key={pol.id} className="p-6 hover:bg-slate-900/10 transition-colors flex flex-col md:flex-row gap-4 justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-slate-200">{pol.name}</span>
                            <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">v{pol.version}</span>
                            {pol.status === 'ACTIVE' 
                              ? <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-wider">Active</span>
                              : <span className="text-[9px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold uppercase tracking-wider">Pending Approval</span>
                            }
                          </div>
                          <p className="text-xs text-slate-400 font-mono leading-relaxed">{pol.description}</p>
                        </div>
                        <div className="flex flex-col items-end justify-between">
                          <span className="text-[10px] text-slate-600 font-mono">Updated: {new Date(pol.lastModified).toLocaleDateString()}</span>
                          <button className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1 mt-2">
                            <History size={12} /> View Lineage
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* EVIDENCE VAULT */}
            {activeTab === 'EVIDENCE' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <FileLock2 className="text-indigo-400" size={14} /> Immutable Evidence & Hash Records
                    </h4>
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input type="text" placeholder="Search hash or record name..." className="bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500" />
                    </div>
                  </div>
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-normal">RECORD NAME</th>
                        <th className="px-6 py-3 font-normal">TYPE</th>
                        <th className="px-6 py-3 font-normal">CRYPTOGRAPHIC HASH</th>
                        <th className="px-6 py-3 font-normal">STORAGE TIER</th>
                        <th className="px-6 py-3 font-normal text-right">DATE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {evidence.map(ev => (
                        <tr key={ev.id} className="hover:bg-slate-900/20">
                          <td className="px-6 py-4 text-slate-300 font-bold flex items-center gap-2">
                            <FileText size={14} className="text-slate-500" /> {ev.name}
                          </td>
                          <td className="px-6 py-4 text-slate-400">{ev.type.replace(/_/g, ' ')}</td>
                          <td className="px-6 py-4 text-emerald-400 truncate max-w-[150px]">{ev.hash}</td>
                          <td className="px-6 py-4 text-slate-400">{ev.storedIn}</td>
                          <td className="px-6 py-4 text-slate-500 text-right">{new Date(ev.timestamp).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
