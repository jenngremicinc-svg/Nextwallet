
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  Zap, 
  Target, 
  Activity, 
  Scale, 
  ArrowRightLeft,
  ChevronRight,
  AlertCircle,
  RefreshCcw,
  BarChart3,
  Lock,
  Globe
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface HedgeState {
  asset: string;
  exposure: number;
  hedgeRatio: number;
  delta: number;
  status: 'OPTIMAL' | 'REBALANCING' | 'UNDER_HEDGED' | 'OVER_HEDGED';
}

const INITIAL_HEDGES: HedgeState[] = [];

const HISTORICAL_THETA = Array.from({ length: 24 }).map((_, i) => ({
  hour: `${i}h`,
  hedgeRatio: 0.70 + Math.sin(i / 3) * 0.1,
  target: 0.75,
  asymmetry: Math.abs((0.70 + Math.sin(i / 3) * 0.1) - 0.75) * 10
}));

const AsymmetricHedging: React.FC = () => {
  const [hedges, setHedges] = useState<HedgeState[]>(INITIAL_HEDGES);
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [activeAsset, setActiveAsset] = useState<string | null>(null);

  const handleRebalance = (asset: string) => {
    setIsRebalancing(true);
    setActiveAsset(asset);
    
    setTimeout(() => {
      setHedges(prev => prev.map(h => 
        h.asset === asset ? { ...h, status: 'OPTIMAL', delta: 0, hedgeRatio: 0.75 } : h
      ));
      setIsRebalancing(false);
      setActiveAsset(null);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Module */}
      <div className="flex items-center justify-between bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <Scale size={24} />
          </div>
          <div>
            <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">Asymmetric Hedge Registry</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
              <Globe size={12} className="text-indigo-500" /> Active Fiduciary Risk Management • v2.1
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-right">
            <p className="text-[8px] font-black text-slate-550 uppercase mb-0.5">Aggregate Delta</p>
            <p className="text-sm font-mono font-black text-emerald-400">+0.12%</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-right">
            <p className="text-[8px] font-black text-slate-550 uppercase mb-0.5">Engine Stat</p>
            <p className="text-xs font-black text-white uppercase italic">Synchronized</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Exposure Matrix */}
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
               <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Risk Exposure Matrix</h4>
               <button className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-1 transition-colors">
                 <RefreshCcw size={12} /> Sync Oracles
               </button>
            </div>
            
            <div className="space-y-3">
              {hedges.map((h) => (
                <motion.div 
                  key={h.asset}
                  layout
                  className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between group hover:border-indigo-500/40 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-2 h-8 rounded-full ${
                      h.status === 'OPTIMAL' ? 'bg-emerald-500' : 
                      h.status === 'UNDER_HEDGED' ? 'bg-rose-500' : 'bg-amber-500'
                    }`} />
                    <div>
                      <p className="text-[10px] font-black text-white uppercase tracking-tight">{h.asset}</p>
                      <p className="text-[9px] text-slate-500 font-mono italic">EXP: ${h.exposure.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 text-center">
                    <div>
                      <p className="text-[8px] font-black text-slate-600 uppercase mb-1 tracking-widest">Hedge Ratio</p>
                      <p className="text-xs font-mono font-black text-slate-300">{(h.hedgeRatio * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-600 uppercase mb-1 tracking-widest">Risk Delta</p>
                      <p className={`text-xs font-mono font-black ${h.delta > 0 ? 'text-emerald-400' : h.delta < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                        {h.delta > 0 ? '+' : ''}{h.delta.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-tighter ${
                      h.status === 'OPTIMAL' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
                      h.status === 'UNDER_HEDGED' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {h.status}
                    </div>
                    <button 
                      onClick={() => handleRebalance(h.asset)}
                      disabled={isRebalancing || h.status === 'OPTIMAL'}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                        h.status === 'OPTIMAL' 
                        ? 'bg-slate-900 text-slate-600 cursor-not-allowed' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-900/20'
                      }`}
                    >
                      {isRebalancing && activeAsset === h.asset ? (
                        <RefreshCcw size={14} className="animate-spin" />
                      ) : (
                        <ArrowRightLeft size={14} />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Analytics & Visualization */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Target size={120} className="text-indigo-500" />
            </div>
            
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <BarChart3 size={14} className="text-indigo-400" /> Asymmetry Variance (24H)
            </h4>
            
            <div className="h-40 w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={HISTORICAL_THETA}>
                  <defs>
                    <linearGradient id="colorHedge" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="hour" hide />
                  <YAxis hide domain={[0.5, 1]} />
                  <Tooltip 
                     contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
                     labelStyle={{ color: '#64748b' }}
                  />
                  <ReferenceLine y={0.75} stroke="#10b981" strokeDasharray="3 3" />
                  <Area type="monotone" dataKey="hedgeRatio" stroke="#6366f1" fillOpacity={1} fill="url(#colorHedge)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/30 p-3 rounded-2xl border border-white/5">
                <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Theta Sensitivity</p>
                <p className="text-xs font-mono text-emerald-400">0.024 Hz</p>
              </div>
              <div className="bg-black/30 p-3 rounded-2xl border border-white/5">
                <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Market Volatility</p>
                <p className="text-xs font-mono text-rose-400">High (8.4)</p>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600/10 border border-indigo-500/30 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <Zap className="text-indigo-400/20" size={32} />
            </div>
            <h5 className="text-[10px] font-black text-white uppercase tracking-widest mb-2 flex items-center gap-2">
              <AlertCircle size={14} className="text-amber-500" /> Auto-Hedge Notice
            </h5>
            <p className="text-[10px] text-slate-400 leading-relaxed mb-4">
              The SENTINEL kernel is monitoring spot volatility. Asymmetry beyond 15% will trigger emergency multi-asset rebalancing across all fiduciary nodes.
            </p>
            <button className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border border-slate-800">
              Configure Thresholds
            </button>
          </div>
        </div>
      </div>

      {/* Execution Log / Bottom Panel */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Hedge Execution Registry</h4>
          <span className="text-[8px] text-slate-600 font-mono uppercase">Node: RENO_MAIN_01</span>
        </div>
        <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
          {[1, 2, 3].map((i) => (
             <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800/50 last:border-0 hover:bg-slate-900/80 px-2 rounded transition-colors group">
                <div className="flex items-center gap-3">
                   <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                   <div>
                      <p className="text-[10px] font-bold text-slate-300 font-mono">REQ_REBAL_ASST_{100+i}</p>
                      <p className="text-[8px] text-slate-500 uppercase tracking-tighter">Authorized by Fiduciary_Officer_A1</p>
                   </div>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black text-emerald-500 italic uppercase">Validated</p>
                   <p className="text-[8px] text-slate-600 font-mono">14:2{i}:12 UTC</p>
                </div>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AsymmetricHedging;
