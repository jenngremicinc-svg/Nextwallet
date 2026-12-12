
import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Activity, 
  ShieldCheck, 
  ShieldAlert, 
  Globe, 
  RefreshCcw, 
  History, 
  Lock, 
  Plus, 
  ExternalLink,
  Cpu,
  Database,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Zap,
  Layers,
  CircleDot,
  Settings
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { sprint4Api } from '../lib/api';

const DigitalAssetPlatform: React.FC = () => {
  const [portfolio, setPortfolio] = useState<any>({
    totalValueUSD: 0,
    assets: []
  });
  const [wallets, setWallets] = useState<any[]>([]);
  const [networks, setNetworks] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [transferForm, setTransferForm] = useState({
    asset: 'USDC',
    amount: '',
    destination: '',
    network: 'Ethereum',
    priority: 'STANDARD'
  });
  const [isTransferring, setIsTransferring] = useState(false);
  const [txResult, setTxResult] = useState<any>(null);

  useEffect(() => {
    fetchDigitalAssets();
  }, []);

  const fetchDigitalAssets = async () => {
    try {
      setLoading(true);
      const [p, w, n, h] = await Promise.all([
        sprint4Api.getDigitalPortfolio(),
        sprint4Api.getInstitutionalWallets(),
        sprint4Api.getBlockchainNetworks(),
        sprint4Api.getValuationHistory()
      ]);
      setPortfolio(p);
      setWallets(w.wallets);
      setNetworks(n.networks);
      setHistory(h.history);
    } catch (error) {
      console.error('Failed to fetch digital asset data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.amount || !transferForm.destination) return;
    
    try {
      setIsTransferring(true);
      const result = await sprint4Api.initiateAssetTransfer({
        ...transferForm,
        amount: parseFloat(transferForm.amount)
      });
      setTxResult(result);
      // Optional: Reset form or show success
    } catch (error) {
      console.error('Transfer failed:', error);
    } finally {
      setIsTransferring(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
        <div className="relative">
          <Layers className="animate-pulse text-indigo-500" size={48} />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
        </div>
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Connecting to Chain Indexer</p>
          <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400 mt-1">Syncing Distributed Ledger State...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      {/* Platform Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-[#0f172a] rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20 relative group">
            <div className="absolute inset-0 bg-indigo-500/20 rounded-[2.5rem] blur-xl group-hover:blur-2xl transition-all"></div>
            <Coins size={36} className="relative z-10" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Digital Assets</h2>
              <div className="flex gap-1">
                <span className="px-3 py-1 bg-indigo-600 text-white text-[9px] font-black rounded-full uppercase tracking-widest">v2.0</span>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[9px] font-black rounded-full border border-emerald-500/20 uppercase tracking-widest">LIVE NET</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              Institutional Portfolio & Treasury Settlement Engine
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total AUM (Digital)</p>
            <p className="text-3xl font-black text-slate-900 tracking-tighter">${(portfolio.totalValueUSD / 1000000).toFixed(2)}M</p>
          </div>
          <div className="text-right border-l border-slate-100 pl-8">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Institutional Wallets</p>
            <p className="text-3xl font-black text-slate-900 tracking-tighter">{wallets.length}</p>
          </div>
          <div className="text-right border-l border-slate-100 pl-8 hidden sm:block">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg Network Health</p>
            <p className="text-3xl font-black text-emerald-500 tracking-tighter">98.4%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left Column: Portfolio & Charts */}
        <div className="xl:col-span-3 space-y-8">
          
          {/* Asset Distribution & History */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {/* Asset Allocation */}
             <div className="md:col-span-1 bg-white border border-slate-200 rounded-[3rem] p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600"><Layers size={18} /></div>
                    Allocation
                  </h3>
                  <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Rebalance</button>
                </div>
                
                <div className="space-y-5">
                  {portfolio.assets.map((asset: any, i: number) => (
                    <div key={i} className="group">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-slate-900" style={{ backgroundColor: i === 0 ? '#6366f1' : i === 1 ? '#8b5cf6' : i === 2 ? '#10b981' : '#f59e0b' }}></div>
                          <span className="text-[11px] font-black text-slate-700 uppercase">{asset.symbol}</span>
                        </div>
                        <span className="text-[10px] font-black text-slate-900">{asset.allocation}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full group-hover:opacity-80 transition-all" 
                          style={{ 
                            width: `${asset.allocation}%`,
                            backgroundColor: i === 0 ? '#6366f1' : i === 1 ? '#8b5cf6' : i === 2 ? '#10b981' : '#f59e0b' 
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
             </div>

             {/* Valuation History Chart */}
             <div className="md:col-span-2 bg-[#0f172a] rounded-[3.5rem] p-10 text-white shadow-2xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-indigo-500/10 transition-all duration-1000"></div>
                
                <div className="flex items-center justify-between mb-8 relative z-10">
                  <div>
                    <h3 className="text-xl font-black uppercase italic tracking-tighter">Valuation History</h3>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">30-Day Aggregate Performance</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-emerald-400 tracking-tighter">+$124.5M</p>
                    <p className="text-[9px] text-emerald-400/50 font-black uppercase tracking-widest">▲ 8.4% (MTD)</p>
                  </div>
                </div>

                <div className="h-[220px] w-full relative z-10">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history}>
                      <defs>
                        <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis 
                        dataKey="date" 
                        stroke="#475569" 
                        fontSize={8} 
                        tickFormatter={(val) => val.split('-').slice(1).join('/')}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        stroke="#475569" 
                        fontSize={8} 
                        tickFormatter={(val) => `$${(val / 1000000000).toFixed(1)}B`}
                        axisLine={false}
                        tickLine={false}
                        domain={['dataMin - 10000000', 'dataMax + 10000000']}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '10px', color: '#fff' }}
                        itemStyle={{ color: '#818cf8' }}
                      />
                      <Area type="monotone" dataKey="valueUSD" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
             </div>
          </div>

          {/* Institutional Wallets Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                <div className="p-2 bg-slate-900 rounded-xl text-white"><Wallet size={20} /></div>
                Institutional Vaults
              </h3>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                <Plus size={14} /> Provision Vault
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {wallets.map((wallet, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 hover:border-indigo-300 transition-all group shadow-sm">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${
                        wallet.type === 'COLD' ? 'bg-indigo-500/10 text-indigo-600' : 
                        wallet.type === 'WARM' ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600'
                      }`}>
                        {wallet.type === 'COLD' ? <ShieldCheck size={24} /> : wallet.type === 'WARM' ? <Zap size={24} /> : <Activity size={24} />}
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 uppercase tracking-tight text-sm">{wallet.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${
                            wallet.type === 'COLD' ? 'bg-indigo-500/10 text-indigo-600' : 
                            wallet.type === 'WARM' ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600'
                          }`}>
                            {wallet.type} STORAGE
                          </span>
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{wallet.network}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><ExternalLink size={16} /></button>
                      <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><Settings size={16} /></button>
                    </div>
                  </div>

                  <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vault Balance</span>
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{wallet.health}</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 tracking-tighter">{wallet.balance}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-2 truncate group-hover:text-slate-600 transition-colors">{wallet.address}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Lock size={12} className="text-slate-400" />
                      <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Multi-Sig: {wallet.signatures}</span>
                    </div>
                    <div className="flex items-center gap-2 justify-end">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Synchronized</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Settlement & Networks */}
        <div className="xl:col-span-1 space-y-8">
          
          {/* Stablecoin Settlement Engine */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-600">
                <ArrowUpRight size={20} />
              </div>
              <h3 className="font-black text-slate-900 uppercase tracking-tight">Settlement Engine</h3>
            </div>

            <form onSubmit={handleTransfer} className="space-y-5">
              <div>
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Asset Selection</label>
                <select 
                  value={transferForm.asset}
                  onChange={(e) => setTransferForm({...transferForm, asset: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                >
                  <option value="USDC">USDC (Stablecoin)</option>
                  <option value="EURC">EURC (Stablecoin)</option>
                  <option value="ETH">ETH (Native)</option>
                  <option value="SOL">SOL (Native)</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Settlement Amount</label>
                <div className="relative">
                  <input 
                    type="number"
                    value={transferForm.amount}
                    onChange={(e) => setTransferForm({...transferForm, amount: e.target.value})}
                    placeholder="0.00"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">{transferForm.asset}</span>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Destination Address</label>
                <input 
                  type="text"
                  value={transferForm.destination}
                  onChange={(e) => setTransferForm({...transferForm, destination: e.target.value})}
                  placeholder="0x... or ENS"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Priority</label>
                  <select 
                    value={transferForm.priority}
                    onChange={(e) => setTransferForm({...transferForm, priority: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[10px] font-black text-slate-900 outline-none"
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="INSTANT">Instant</option>
                  </select>
                </div>
                <div className="flex items-end">
                   <div className="w-full p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center gap-2">
                     <Lock size={12} className="text-indigo-600" />
                     <span className="text-[8px] font-black text-indigo-700 uppercase">2FA REQ</span>
                   </div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isTransferring}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2"
              >
                {isTransferring ? <RefreshCcw size={16} className="animate-spin" /> : <Zap size={16} />}
                {isTransferring ? 'Broadcasting...' : 'Finalize Settlement'}
              </button>
            </form>

            {txResult && (
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl animate-in slide-in-from-top-2">
                <div className="flex items-center gap-2 text-emerald-600 mb-2">
                  <ShieldCheck size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Broadcast Successful</span>
                </div>
                <p className="text-[8px] font-mono text-emerald-800 truncate mb-2">{txResult.txHash}</p>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-black text-emerald-700 uppercase">Status: {txResult.status}</span>
                  <button className="text-[8px] font-black text-emerald-600 underline uppercase tracking-widest">View on Explorer</button>
                </div>
              </div>
            )}
          </div>

          {/* Blockchain Network Status */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-2xl text-white">
                  <Globe size={20} />
                </div>
                <h3 className="font-black uppercase tracking-tight">Net Mesh</h3>
              </div>
              <Activity size={16} className="text-emerald-500 animate-pulse" />
            </div>

            <div className="space-y-6">
              {networks.map((net, i) => (
                <div key={i} className="group cursor-pointer">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-1.5 h-1.5 rounded-full ${net.status === 'OPERATIONAL' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                      <span className="text-[11px] font-black uppercase tracking-tight group-hover:text-indigo-400 transition-colors">{net.name}</span>
                    </div>
                    <span className="text-[9px] font-mono text-slate-500">#{net.lastBlock.toString().slice(-6)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-left">
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Load / TPS</p>
                      <p className="text-xs font-bold">{net.tps || net.hashrate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Network Cost</p>
                      <p className="text-xs font-bold">{net.gasPrice || net.fee}</p>
                    </div>
                  </div>
                  {i < networks.length - 1 && <div className="mt-4 border-b border-white/5"></div>}
                </div>
              ))}
            </div>

            <div className="mt-10 p-5 bg-white/5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <Cpu size={16} className="text-indigo-400" />
                <span className="text-[10px] font-black uppercase tracking-widest">Infrastructure Node</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Uptime: 99.998%</span>
                <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">Latency: 12ms</span>
              </div>
            </div>
          </div>

          {/* Compliance & Security Posture */}
          <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/4 translate-x-1/4 blur-2xl group-hover:bg-white/20 transition-all"></div>
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-white/20 rounded-2xl text-white">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-black uppercase tracking-tight">Compliance</h3>
            </div>
            <p className="text-[10px] font-medium leading-relaxed mb-6 opacity-80">
              Real-time monitoring for AML/KYT anomalies and jurisdictional regulatory boundaries.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Travel Rule Compliant</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">KYT Scrubbing Active</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Sanction List Sync: OK</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DigitalAssetPlatform;
