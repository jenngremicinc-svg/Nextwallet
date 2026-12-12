
import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Key, 
  Webhook, 
  BarChart3, 
  Box, 
  ExternalLink, 
  Plus, 
  RefreshCcw, 
  ShieldCheck, 
  AlertCircle, 
  Code2, 
  BookOpen, 
  Activity, 
  Globe, 
  Link2, 
  Database,
  ChevronRight,
  Copy,
  CheckCircle2,
  Lock,
  ShoppingBag,
  Zap,
  Store,
  Layers
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { sprint4Api } from '../lib/api';

const DeveloperPortal: React.FC = () => {
  const [keys, setKeys] = useState<any[]>([]);
  const [webhooks, setWebhooks] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    totalRequests: 0,
    avgLatency: 0,
    errorRate: 0,
    timeSeries: [],
    topEndpoints: []
  });
  const [connectors, setConnectors] = useState<any[]>([]);
  const [marketplaceApps, setMarketplaceApps] = useState<any[]>([]);
  const [eventStats, setEventStats] = useState<any>({
    eventsProcessed: 0,
    delivered: 0,
    latency: '0ms',
    deadLetterQueue: 0,
    recentEvents: []
  });
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'API_KEYS' | 'EVENT_MESH' | 'MARKETPLACE' | 'CONNECTORS' | 'DOCS'>('OVERVIEW');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetchEcosystemData();
  }, []);

  const fetchEcosystemData = async () => {
    try {
      setLoading(true);
      const [k, w, a, c, m, e] = await Promise.all([
        sprint4Api.getApiKeys(),
        sprint4Api.getWebhooks(),
        sprint4Api.getEcosystemAnalytics(),
        sprint4Api.getEnterpriseConnectors(),
        sprint4Api.getMarketplaceApps(),
        sprint4Api.getEventStats()
      ]);
      setKeys(k.keys);
      setWebhooks(w.webhooks);
      setAnalytics(a);
      setConnectors(c.connectors);
      setMarketplaceApps(m.apps);
      setEventStats(e);
    } catch (error) {
      console.error('Failed to fetch ecosystem data:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
        <Code2 className="animate-spin text-indigo-500" size={48} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Initializing Developer Sandbox</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-slate-900/20">
            <Terminal size={32} />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Developer Portal</h2>
              <span className="px-3 py-1 bg-indigo-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest">Ecosystem v2</span>
            </div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              API Management & Partner Integration Enclave
            </p>
          </div>
        </div>
        
        <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl overflow-x-auto max-w-full no-scrollbar">
          {(['OVERVIEW', 'API_KEYS', 'EVENT_MESH', 'MARKETPLACE', 'CONNECTORS', 'DOCS'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${
                activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'OVERVIEW' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <StatCard label="Total API Requests" value={`${(analytics.totalRequests / 1000000).toFixed(1)}M`} icon={<Activity size={18} />} trend="+12%" />
            <StatCard label="Avg Response Time" value={`${analytics.avgLatency}ms`} icon={<RefreshCcw size={18} />} trend="-5ms" />
            <StatCard label="Success Rate" value={`${((1 - analytics.errorRate) * 100).toFixed(1)}%`} icon={<ShieldCheck size={18} />} trend="Stable" />
            <StatCard label="Active Webhooks" value={webhooks.length} icon={<Webhook size={18} />} trend="Active" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Traffic Analytics */}
            <div className="lg:col-span-2 bg-[#0f172a] rounded-[3rem] p-10 text-white shadow-2xl">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h3 className="text-xl font-black uppercase italic tracking-tighter">Traffic Velocity</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Real-time throughput (24h Window)</p>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span className="text-[8px] font-black uppercase text-slate-400">Total Volume</span>
                  </div>
                </div>
              </div>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.timeSeries}>
                    <defs>
                      <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="hour" stroke="#475569" fontSize={8} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={8} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '10px' }} />
                    <Area type="monotone" dataKey="requests" stroke="#6366f1" strokeWidth={3} fill="url(#colorRequests)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Endpoints */}
            <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-sm">
              <h3 className="font-black text-slate-900 uppercase tracking-tight mb-8 flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600"><Globe size={18} /></div>
                Endpoint Popularity
              </h3>
              <div className="space-y-6">
                {analytics.topEndpoints.map((ep: any, i: number) => (
                  <div key={i} className="group">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-mono font-bold text-slate-600">{ep.path}</span>
                      <span className="text-[10px] font-black text-slate-900">{Math.round(ep.count / 1000)}k</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                        style={{ width: `${(ep.count / analytics.topEndpoints[0].count) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-10 p-5 bg-slate-900 rounded-2xl text-white">
                <div className="flex items-center gap-3 mb-3">
                  <Lock size={14} className="text-indigo-400" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Security Coverage</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold">mTLS Enforcement</span>
                  <span className="text-[10px] font-black text-emerald-400">100%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'API_KEYS' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-2xl text-white"><Key size={20} /></div>
              Production Access Keys
            </h3>
            <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-xl shadow-indigo-600/20">
              <Plus size={14} /> Provision New Key
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {keys.map((key) => (
              <div key={key.id} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm group hover:border-indigo-300 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-2xl text-slate-900">
                      <Lock size={20} />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 uppercase tracking-tight">{key.name}</h4>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">PROVISIONED: {new Date(key.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                    key.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'
                  }`}>
                    {key.status}
                  </span>
                </div>

                <div className="relative">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-[11px] text-slate-600 truncate pr-12">
                    {key.prefix}••••••••••••••••
                  </div>
                  <button 
                    onClick={() => copyToClipboard(key.prefix + 'SECRET_KEY_MOCK', key.id)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    {copiedKey === key.id ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Activity size={12} className="text-slate-400" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Last Used: {new Date(key.lastUsed).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-[9px] font-black text-slate-400 hover:text-rose-600 uppercase tracking-widest">Revoke</button>
                    <button className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Settings</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'EVENT_MESH' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <StatCard label="Events Processed" value={eventStats.eventsProcessed.toLocaleString()} icon={<Zap size={18} />} trend="Live" />
            <StatCard label="Success Rate" value={`${((eventStats.delivered / eventStats.eventsProcessed) * 100).toFixed(2)}%`} icon={<ShieldCheck size={18} />} trend="Stable" />
            <StatCard label="Avg Latency" value={eventStats.latency} icon={<Activity size={18} />} trend="Optimal" />
            <StatCard label="Dead Letter Queue" value={eventStats.deadLetterQueue} icon={<AlertCircle size={18} />} trend={eventStats.deadLetterQueue > 0 ? 'Review Required' : 'Clean'} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                  <div className="p-3 bg-slate-900 rounded-2xl text-white"><Webhook size={20} /></div>
                  Ecosystem Webhooks
                </h3>
                <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2">
                  <Plus size={14} /> Register Endpoint
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Endpoint</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Events</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Delivery</th>
                      <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {webhooks.map((wh) => (
                      <tr key={wh.id} className="group hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1">
                            <span className="text-[11px] font-black text-slate-900 tracking-tight">{wh.url}</span>
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">ID: {wh.id}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-wrap gap-1">
                            {wh.events.map((ev: string, i: number) => (
                              <span key={i} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-black rounded-lg uppercase">
                                {ev}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-1.5 h-1.5 rounded-full ${wh.lastDelivery.status === 'SUCCESS' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            <div className="flex flex-col">
                              <span className="text-[10px] font-bold text-slate-700">{wh.lastDelivery.code} {wh.lastDelivery.status}</span>
                              <span className="text-[8px] font-medium text-slate-400">{new Date(wh.lastDelivery.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                            wh.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                          }`}>
                            {wh.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                <div className="p-3 bg-indigo-600 rounded-2xl text-white"><Activity size={20} /></div>
                Live Event Feed
              </h3>
              <div className="bg-[#0f172a] rounded-[2.5rem] p-8 text-white shadow-2xl space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar">
                {eventStats.recentEvents.map((ev: any, i: number) => (
                  <div key={ev.id} className="relative pl-6 border-l border-white/10 pb-6 group last:pb-0">
                    <div className="absolute left-[-4px] top-0 w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-150 transition-all duration-300"></div>
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{ev.type}</span>
                      <span className="text-[8px] font-mono text-slate-500">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-300 truncate">{ev.payload}</p>
                    <div className="mt-2 text-[8px] font-black text-slate-600 uppercase tracking-widest">ID: {ev.id} • Distributed</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'MARKETPLACE' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <div className="p-3 bg-indigo-600 rounded-2xl text-white"><Store size={20} /></div>
              Partner Marketplace
            </h3>
            <div className="flex gap-4">
               <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200">
                 <ShieldCheck size={14} className="text-emerald-500" />
                 <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Enterprise Verified Only</span>
               </div>
               <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">Become a Partner</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
            {marketplaceApps.map((app) => (
              <div key={app.id} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm group hover:border-indigo-400 transition-all flex flex-col justify-between relative overflow-hidden">
                {app.status === 'VERIFIED' && (
                  <div className="absolute -top-10 -right-10 w-20 h-20 bg-emerald-500/10 rounded-full flex items-end justify-start p-4 group-hover:bg-emerald-500/20 transition-all">
                    <ShieldCheck size={16} className="text-emerald-600" />
                  </div>
                )}
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 border border-slate-100 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      {app.category === 'COMPLIANCE' ? <ShieldCheck size={24} /> : 
                       app.category === 'TAX' ? <BarChart3 size={24} /> : 
                       app.category === 'SECURITY' ? <Lock size={24} /> : <Database size={24} />}
                    </div>
                  </div>
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-1">{app.name}</h4>
                  <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mb-4">by {app.provider}</p>
                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-6">{app.description}</p>
                </div>
                
                <div className="pt-6 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-black text-slate-900">{app.rating}</span>
                      <div className="flex text-amber-400"><Store size={8} /></div>
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{app.installs} Installs</span>
                  </div>
                  <button className="w-full py-3 bg-slate-900 group-hover:bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                    Enable Integration
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-[3rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-8">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-indigo-600 shadow-sm">
                <Code2 size={40} />
              </div>
              <div>
                <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">Build Your Own</h4>
                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-1">Develop and publish apps for the Sovereign Trust Ecosystem.</p>
              </div>
            </div>
            <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20 flex items-center gap-3">
              Developer Documentation <ExternalLink size={16} />
            </button>
          </div>
        </div>
      )}

      {activeTab === 'CONNECTORS' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-2xl text-white"><Link2 size={20} /></div>
              Enterprise Connectors
            </h3>
            <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2">
              <Plus size={14} /> Add Integration
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectors.map((conn) => (
              <div key={conn.id} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm group hover:border-indigo-300 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-900 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      {conn.category === 'BANKING' ? <Database size={24} /> : 
                       conn.category === 'DOCUMENTS' ? <BookOpen size={24} /> : 
                       conn.category === 'CUSTODY' ? <Lock size={24} /> : <Globe size={24} />}
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                      conn.status === 'CONNECTED' ? 'bg-emerald-500/10 text-emerald-600' : 
                      conn.status === 'DISCONNECTED' ? 'bg-rose-500/10 text-rose-600' : 'bg-amber-500/10 text-amber-600'
                    }`}>
                      {conn.status}
                    </span>
                  </div>
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">{conn.name}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-6">{conn.category} Integration</p>
                </div>
                
                <div className="pt-6 border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                      {conn.lastSync ? `Last Sync: ${new Date(conn.lastSync).toLocaleDateString()}` : 'Never Synced'}
                    </span>
                    <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-all">
                      Configure <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'DOCS' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="lg:col-span-1 space-y-4">
            <div className="p-6 bg-slate-900 rounded-[2rem] text-white">
              <h4 className="font-black uppercase tracking-tight mb-4 flex items-center gap-2">
                <BookOpen size={16} /> API Reference
              </h4>
              <nav className="space-y-2">
                {['Authentication', 'Rate Limits', 'Asset Operations', 'Trust Engine', 'Compliance Check', 'Webhooks'].map((item) => (
                  <button key={item} className="w-full text-left px-3 py-2 text-[11px] font-bold text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                    {item}
                  </button>
                ))}
              </nav>
            </div>
            
            <div className="p-6 bg-indigo-600 rounded-[2rem] text-white">
              <h4 className="font-black uppercase tracking-tight mb-2">SDK Downloads</h4>
              <p className="text-[10px] font-medium opacity-80 mb-4">Official libraries for enterprise systems.</p>
              <div className="grid grid-cols-2 gap-2">
                {['TypeScript', 'Python', 'Java', '.NET'].map((sdk) => (
                  <button key={sdk} className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[9px] font-black uppercase transition-all">
                    {sdk}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <div className="max-w-3xl">
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic mb-6">REST API Documentation</h3>
              
              <div className="space-y-12">
                <section>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    Authentication
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Sovereign Trust OS uses API keys and OAuth2 for authentication. All requests must be made over HTTPS and include an `X-API-Key` header or a valid Bearer token.
                  </p>
                  <div className="bg-slate-900 rounded-2xl p-6 font-mono text-[11px] text-slate-300">
                    <span className="text-indigo-400">curl</span> -X GET https://api.trust-os.com/v2/assets/portfolio \<br />
                    &nbsp;&nbsp;-H <span className="text-emerald-400">"X-API-Key: st_live_xxxxxxxx"</span>
                  </div>
                </section>

                <section>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    Asset Transfer
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Initiate a multi-chain asset settlement between institutional vaults or external addresses.
                  </p>
                  <div className="bg-slate-900 rounded-2xl p-6 font-mono text-[11px] text-slate-300">
                    <span className="text-violet-400">POST</span> /v2/assets/transfer<br /><br />
                    <span className="text-slate-500">{"{"}</span><br />
                    &nbsp;&nbsp;<span className="text-indigo-400">"asset"</span>: <span className="text-emerald-400">"USDC"</span>,<br />
                    &nbsp;&nbsp;<span className="text-indigo-400">"amount"</span>: <span className="text-amber-400">1000000.00</span>,<br />
                    &nbsp;&nbsp;<span className="text-indigo-400">"destination"</span>: <span className="text-emerald-400">"0x..."</span>,<br />
                    &nbsp;&nbsp;<span className="text-indigo-400">"network"</span>: <span className="text-emerald-400">"Ethereum"</span><br />
                    <span className="text-slate-500">{"}"}</span>
                  </div>
                </section>

                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl text-slate-900 shadow-sm">
                      <ExternalLink size={20} />
                    </div>
                    <div>
                      <h5 className="font-black text-slate-900 uppercase tracking-tight">Full Interactive API Explorer</h5>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Open Swagger/OpenAPI v3 Specification</p>
                    </div>
                  </div>
                  <button className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">
                    Launch Explorer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ReactNode; trend: string }> = ({ label, value, icon, trend }) => (
  <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm group hover:border-indigo-300 transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-2xl text-slate-900 group-hover:bg-indigo-600 group-hover:text-white transition-all">
        {icon}
      </div>
      <span className={`text-[9px] font-black uppercase tracking-widest ${trend.includes('+') ? 'text-emerald-600' : trend.includes('-') ? 'text-rose-600' : 'text-slate-400'}`}>
        {trend}
      </span>
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-2xl font-black text-slate-900 tracking-tighter">{value}</p>
  </div>
);

export default DeveloperPortal;
