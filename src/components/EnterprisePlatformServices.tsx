import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  Server, 
  Cpu, 
  Grid, 
  Key, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Play, 
  RefreshCw, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Sliders, 
  ToggleLeft, 
  ToggleRight, 
  Terminal, 
  Activity, 
  Database,
  CloudLightning
} from 'lucide-react';

export default function EnterprisePlatformServices() {
  const [activeTab, setActiveTab] = useState<'CONFIG' | 'DEPLOYMENTS' | 'MARKETPLACE' | 'GATEWAY' | 'MONITORING' | 'GOVERNANCE'>('CONFIG');
  const [loading, setLoading] = useState(true);

  const [configs, setConfigs] = useState<any>(null);
  const [deployments, setDeployments] = useState<any[]>([]);
  const [plugins, setPlugins] = useState<any[]>([]);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);

  // Simulated state for interactive actions
  const [actionLog, setActionLog] = useState<string[]>(['[SYSTEM] Enterprise Platform Services Initialized.']);
  const [installingPlugin, setInstallingPlugin] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Governance simulated data
  const [retentionRules, setRetentionRules] = useState([
    { id: 'ret-1', recordType: 'Fiduciary Audit Logs', duration: 'Permanent (7+ Years)', classification: 'RESTRICTED', status: 'COMPLIANT' },
    { id: 'ret-2', recordType: 'Treasury Transaction Ledger', duration: 'Permanent', classification: 'CONFIDENTIAL', status: 'COMPLIANT' },
    { id: 'ret-3', recordType: 'mTLS Identity Handshake Logs', duration: '90 Days', classification: 'INTERNAL', status: 'COMPLIANT' },
    { id: 'ret-4', recordType: 'Draft Trust Legal Envelopes', duration: '3 Years', classification: 'RESTRICTED', status: 'NEEDS_REVIEW' }
  ]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [confRes, depRes, plugRes, keysRes, metRes] = await Promise.all([
        fetch('/api/v1/platform/configs').then(r => r.json()),
        fetch('/api/v1/platform/deployments').then(r => r.json()),
        fetch('/api/v1/platform/plugins').then(r => r.json()),
        fetch('/api/v1/platform/api-keys').then(r => r.json()),
        fetch('/api/v1/platform/metrics').then(r => r.json())
      ]);

      setConfigs(confRes);
      setDeployments(depRes.deployments || []);
      setPlugins(plugRes.plugins || []);
      setApiKeys(keysRes.apiKeys || []);
      setMetrics(metRes);
    } catch (err) {
      console.error("Failed to load Enterprise Platform Services data", err);
      logSystemEvent("[ERROR] Failed to fetch server configurations.");
    } finally {
      setLoading(false);
    }
  };

  const logSystemEvent = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setActionLog(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 49)]);
  };

  const toggleFeatureFlag = (key: string) => {
    setConfigs((prev: any) => {
      if (!prev) return prev;
      const updatedFlags = prev.featureFlags.map((flag: any) => {
        if (flag.key === key) {
          const nextState = !flag.enabled;
          logSystemEvent(`[CONFIG] Feature flag '${key}' updated to: ${nextState ? 'ENABLED' : 'DISABLED'}`);
          return { ...flag, enabled: nextState };
        }
        return flag;
      });
      return { ...prev, featureFlags: updatedFlags };
    });
  };

  const handleInstallPlugin = async (pluginId: string, name: string) => {
    setInstallingPlugin(pluginId);
    logSystemEvent(`[MARKETPLACE] Initiating installation of plugin: ${name}`);
    
    try {
      const res = await fetch('/api/v1/platform/plugins/install', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pluginId })
      });
      const data = await res.json();
      if (data.success) {
        setPlugins(prev => prev.map(p => p.id === pluginId ? { ...p, installed: true, status: 'ACTIVE' } : p));
        logSystemEvent(`[SUCCESS] Plugin '${name}' installed and hot-reloaded successfully.`);
      }
    } catch (err) {
      logSystemEvent(`[ERROR] Plugin installation failed for '${name}'.`);
    } finally {
      setInstallingPlugin(null);
    }
  };

  const triggerDeploy = (envName: string) => {
    logSystemEvent(`[DEPLOY] Dispatching deployment pipeline to environment: ${envName}`);
    setTimeout(() => {
      logSystemEvent(`[DEPLOY] Environment '${envName}' successfully synchronized and validated.`);
    }, 1500);
  };

  const handleCreateApiKey = () => {
    const newKey = {
      id: `key-${Date.now()}`,
      label: 'On-demand App Integrator',
      prefix: 'st_live_' + Math.random().toString(36).substr(2, 8) + '...',
      scopes: ['READ_ASSETS'],
      rateLimit: '100 req/min',
      created: new Date().toISOString().split('T')[0]
    };
    setApiKeys(prev => [...prev, newKey]);
    logSystemEvent(`[GATEWAY] Generated new developer API credential key: ${newKey.prefix}`);
  };

  const triggerLogPurge = (ruleId: string, name: string) => {
    logSystemEvent(`[GOVERNANCE] Disposed records conforming to retention schedule: ${name}`);
    setRetentionRules(prev => prev.map(r => r.id === ruleId ? { ...r, status: 'COMPLIANT' } : r));
  };

  const handleRefreshMetrics = async () => {
    setRefreshing(true);
    logSystemEvent(`[OBSERVABILITY] Pulling real-time container metrics...`);
    try {
      const metRes = await fetch('/api/v1/platform/metrics').then(r => r.json());
      setMetrics(metRes);
      logSystemEvent(`[SUCCESS] Performance telemetry synchronized.`);
    } catch {
      logSystemEvent(`[ERROR] Observability refresh timeout.`);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200">
      
      {/* Header */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/10 rounded-xl border border-blue-500/30">
              <Settings className="text-blue-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Enterprise Platform Services
                <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  v6.0 hardening
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Centralized tenant, deployment, plugin orchestration, and API governance gateway.</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'CONFIG', label: 'Configuration' },
            { id: 'DEPLOYMENTS', label: 'Deployments' },
            { id: 'MARKETPLACE', label: 'Connectors' },
            { id: 'GATEWAY', label: 'API Gateway' },
            { id: 'MONITORING', label: 'Observability' },
            { id: 'GOVERNANCE', label: 'Data Governance' }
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

      {/* Main Container Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-900">
        
        {/* Left Side: Active Panel (2 Columns) */}
        <div className="lg:col-span-2 p-8 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-3">
              <RefreshCw className="animate-spin text-blue-400" size={32} />
              <span className="font-mono text-xs text-slate-500">Retrieving secure cluster status...</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              
              {/* CONFIGURATION PANEL */}
              {activeTab === 'CONFIG' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* General settings card */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-4 flex items-center gap-2">
                      <Sliders size={14} className="text-blue-400" /> General Tenant Metadata
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl">
                        <div className="text-[10px] text-slate-500 font-mono uppercase">Cluster Environment</div>
                        <div className="text-sm font-bold text-slate-200 mt-1">{configs?.env}</div>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl">
                        <div className="text-[10px] text-slate-500 font-mono uppercase">Tenant Identification</div>
                        <div className="text-sm font-bold text-slate-200 mt-1">{configs?.tenantId}</div>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl">
                        <div className="text-[10px] text-slate-500 font-mono uppercase">White Label Branding</div>
                        <div className="text-sm font-bold text-slate-200 mt-1">{configs?.branding.companyName}</div>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl">
                        <div className="text-[10px] text-slate-500 font-mono uppercase">White Label Color Anchor</div>
                        <div className="text-sm font-bold text-blue-400 mt-1 flex items-center gap-2">
                          <span className="w-3.5 h-3.5 rounded bg-blue-600 block border border-blue-400/30"></span>
                          {configs?.branding.themeColor}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Feature Flags Section */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-4 flex items-center gap-2">
                      <CloudLightning size={14} className="text-blue-400" /> Platform Feature Flags
                    </h3>
                    
                    <div className="divide-y divide-slate-900">
                      {configs?.featureFlags.map((flag: any) => (
                        <div key={flag.key} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                          <div>
                            <div className="text-xs font-bold text-slate-200">{flag.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">{flag.key}</div>
                          </div>
                          <button onClick={() => toggleFeatureFlag(flag.key)} className="text-slate-400 hover:text-white transition-colors">
                            {flag.enabled ? (
                              <ToggleRight className="text-blue-400" size={32} />
                            ) : (
                              <ToggleLeft size={32} className="text-slate-600" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* DEPLOYMENTS PANEL */}
              {activeTab === 'DEPLOYMENTS' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {deployments.map(dep => (
                      <div key={dep.id} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400 rounded">
                              {dep.region}
                            </span>
                            <h4 className="text-sm font-bold text-slate-200 mt-2">{dep.name}</h4>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">{dep.url}</div>
                          </div>
                          
                          <span className={`px-2 py-1 text-[9px] font-mono font-bold rounded ${
                            dep.status === 'ACTIVE' 
                              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                              : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                          }`}>
                            ● {dep.status}
                          </span>
                        </div>

                        <div className="pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                          <span className="text-slate-500">Version: {dep.version}</span>
                          <button 
                            onClick={() => triggerDeploy(dep.name)}
                            className="text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold transition-colors"
                          >
                            <RefreshCw size={11} /> Redeploy
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* PLUGIN MARKETPLACE PANEL */}
              {activeTab === 'MARKETPLACE' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plugins.map(plg => (
                      <div key={plg.id} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-blue-400 px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded">
                              {plg.category}
                            </span>
                            <h4 className="text-sm font-bold text-slate-200 mt-2">{plg.name}</h4>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Publisher: {plg.publisher}</div>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{plg.version}</span>
                        </div>

                        <div className="pt-4 border-t border-slate-900 flex justify-between items-center">
                          {plg.installed ? (
                            <span className="text-emerald-400 text-xs font-mono font-bold flex items-center gap-1">
                              <CheckCircle2 size={12} /> Installed & Active
                            </span>
                          ) : (
                            <button
                              disabled={installingPlugin === plg.id}
                              onClick={() => handleInstallPlugin(plg.id, plg.name)}
                              className="w-full py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                            >
                              {installingPlugin === plg.id ? (
                                <>
                                  <RefreshCw size={12} className="animate-spin" /> Installing...
                                </>
                              ) : (
                                <>
                                  <Plus size={12} /> Install Connector
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ENTERPRISE API GATEWAY PANEL */}
              {activeTab === 'GATEWAY' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* General description */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                          <Key size={14} className="text-blue-400" /> Active API Access Credentials
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">Generate external REST, GraphQL, or webhook tokens for integrated software.</p>
                      </div>
                      <button 
                        onClick={handleCreateApiKey}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                      >
                        <Plus size={12} /> Generate Key
                      </button>
                    </div>

                    <div className="divide-y divide-slate-900">
                      {apiKeys.map(key => (
                        <div key={key.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between first:pt-0 last:pb-0 gap-4">
                          <div>
                            <div className="text-xs font-bold text-slate-200">{key.label}</div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {key.scopes.map((sc: string) => (
                                <span key={sc} className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 text-[9px] font-mono text-slate-400 rounded">
                                  {sc}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-6 text-[10px] font-mono text-slate-500">
                            <div>
                              <span className="text-slate-600">Prefix:</span> <span className="text-slate-300">{key.prefix}</span>
                            </div>
                            <div>
                              <span className="text-slate-600">Rate Limit:</span> <span className="text-slate-300">{key.rateLimit}</span>
                            </div>
                            <div>
                              <span className="text-slate-600">Created:</span> <span className="text-slate-300">{key.created}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* MONITORING & OBSERVABILITY PANEL */}
              {activeTab === 'MONITORING' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Metrics grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                      <div className="text-[9px] text-slate-500 font-mono uppercase">CPU Load</div>
                      <div className="text-lg font-bold text-white mt-1">{metrics?.cpuUsage}</div>
                    </div>
                    <div className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                      <div className="text-[9px] text-slate-500 font-mono uppercase">RAM Allocation</div>
                      <div className="text-lg font-bold text-white mt-1">{metrics?.memoryUsage}</div>
                    </div>
                    <div className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                      <div className="text-[9px] text-slate-500 font-mono uppercase">Uptime</div>
                      <div className="text-lg font-bold text-white mt-1">{metrics?.uptime}</div>
                    </div>
                    <div className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                      <div className="text-[9px] text-slate-500 font-mono uppercase">Latency</div>
                      <div className="text-lg font-bold text-white mt-1">{metrics?.apiLatencyMs} ms</div>
                    </div>
                    <div className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                      <div className="text-[9px] text-slate-500 font-mono uppercase">Ingress Error Rate</div>
                      <div className="text-lg font-bold text-white mt-1">{metrics?.errorRate}</div>
                    </div>
                    <div className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl flex items-end justify-end">
                      <button 
                        disabled={refreshing}
                        onClick={handleRefreshMetrics}
                        className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-[10px] font-mono font-bold uppercase text-slate-400 hover:text-white transition-all flex items-center gap-1"
                      >
                        <RefreshCw size={10} className={refreshing ? 'animate-spin' : ''} /> Synchronize Metrics
                      </button>
                    </div>
                  </div>

                  {/* Observability health status */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-4 flex items-center gap-2">
                      <Activity size={14} className="text-blue-400" /> API Endpoint Vital Checks
                    </h4>
                    
                    <div className="space-y-3 font-mono text-[11px]">
                      <div className="flex justify-between items-center p-2.5 bg-slate-950 border border-slate-900 rounded-lg">
                        <span className="text-slate-300">GET /api/v1/wealth/net-worth</span>
                        <span className="text-emerald-400 font-bold">200 OK — 14ms</span>
                      </div>
                      <div className="flex justify-between items-center p-2.5 bg-slate-950 border border-slate-900 rounded-lg">
                        <span className="text-slate-300">POST /api/v1/platform/plugins/install</span>
                        <span className="text-emerald-400 font-bold">200 OK — 42ms</span>
                      </div>
                      <div className="flex justify-between items-center p-2.5 bg-slate-950 border border-slate-900 rounded-lg">
                        <span className="text-slate-300">GET /api/v1/treasury/balances</span>
                        <span className="text-emerald-400 font-bold">200 OK — 28ms</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* DATA GOVERNANCE PANEL */}
              {activeTab === 'GOVERNANCE' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                        <Database className="text-blue-400" size={14} /> Data Classification & Retention Schedules
                      </h4>
                    </div>

                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-slate-900/40 text-slate-500">
                        <tr>
                          <th className="px-6 py-3 font-normal">RECORD TYPE</th>
                          <th className="px-6 py-3 font-normal">RETENTION POLICY</th>
                          <th className="px-6 py-3 font-normal">CLASSIFICATION</th>
                          <th className="px-6 py-3 font-normal text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900">
                        {retentionRules.map(rule => (
                          <tr key={rule.id} className="hover:bg-slate-900/20">
                            <td className="px-6 py-4 text-slate-200 font-bold">{rule.recordType}</td>
                            <td className="px-6 py-4 text-slate-400">{rule.duration}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                                rule.classification === 'RESTRICTED' 
                                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                                  : rule.classification === 'CONFIDENTIAL'
                                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                  : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                              }`}>
                                {rule.classification}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {rule.status === 'NEEDS_REVIEW' ? (
                                <button
                                  onClick={() => triggerLogPurge(rule.id, rule.recordType)}
                                  className="px-2 py-1 bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 text-[9px] font-bold uppercase rounded"
                                >
                                  Dispose Expired
                                </button>
                              ) : (
                                <span className="text-emerald-400 text-[10px] font-bold flex items-center justify-end gap-1">
                                  <CheckCircle2 size={11} /> Compliant
                                </span>
                              )}
                            </td>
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

        {/* Right Side: Telemetry Live Log Feed (1 Column) */}
        <div className="p-8 flex flex-col justify-between bg-slate-950">
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
              <Terminal size={14} className="text-blue-400" /> Platform Security & Event Stream
            </h3>
            
            <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-4 h-[550px] overflow-y-auto font-mono text-[10px] space-y-2.5 custom-scrollbar text-slate-400">
              {actionLog.map((log, index) => (
                <div key={index} className="leading-relaxed border-b border-slate-950 pb-1.5 last:border-0 last:pb-0">
                  <span className={
                    log.includes('[SUCCESS]') ? 'text-emerald-400' :
                    log.includes('[ERROR]') ? 'text-rose-400 font-bold' :
                    log.includes('[CONFIG]') ? 'text-blue-400' :
                    log.includes('[GOVERNANCE]') ? 'text-amber-400' :
                    'text-slate-500'
                  }>
                    {log}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl flex items-start gap-3 mt-6">
            <ShieldAlert size={16} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-[9px] font-mono text-slate-500 leading-relaxed">
              Security Operations Center (SOC) logs are cryptographically sealed and forwarded to the Sovereign digital evidence ledger.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
