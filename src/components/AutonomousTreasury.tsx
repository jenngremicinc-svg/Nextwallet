import React from 'react';
import { 
  Zap, 
  TrendingUp, 
  ShieldCheck, 
  RefreshCcw,
  Activity,
  ArrowUpRight,
  Target
} from 'lucide-react';
import { motion } from 'motion/react';

interface AutonomousTreasuryProps {
  data: any;
}

const AutonomousTreasury: React.FC<AutonomousTreasuryProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Autonomous Treasury</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Algorithmic Liquidity & Self-Healing Pools</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Managed Value</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.autonomousLiquidity.totalManagedValue}</p>
           </div>
           <div className="px-6 py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Efficiency</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.autonomousLiquidity.algorithmicEfficiency}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {data.selfHealingPools.map((pool: any) => (
          <div key={pool.id} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] relative overflow-hidden group">
             <div className="flex justify-between items-start mb-8">
                <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400">
                   <Zap size={20} />
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1">{pool.health}</span>
                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                </div>
             </div>
             <h3 className="text-lg font-black text-white uppercase tracking-tight italic mb-2">{pool.name}</h3>
             <div className="flex items-center gap-2 mb-8">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Utilization</span>
                <span className="text-[10px] font-black text-white tracking-tighter">{pool.utilization}</span>
             </div>
             
             <div className="h-1 bg-white/5 rounded-full overflow-hidden mb-8">
                <div className="h-full bg-indigo-500" style={{ width: pool.utilization }}></div>
             </div>
             
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <RefreshCcw size={12} className={`text-indigo-400 ${pool.autoRebalance ? 'animate-spin-slow' : ''}`} />
                   <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Auto-Rebalance {pool.autoRebalance ? 'ON' : 'OFF'}</span>
                </div>
                <button className="text-[9px] font-black text-white/50 hover:text-white uppercase tracking-widest">Details</button>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><TrendingUp size={24} /></div>
              Algorithmic Risk Mitigation
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                 <div className="p-8 bg-indigo-600 rounded-3xl text-white">
                    <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-70">Drawdown Protection</p>
                    <h4 className="text-2xl font-black italic tracking-tighter mb-6">{data.riskMitigation.drawdownProtection}</h4>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                       <ShieldCheck size={14} />
                       Hedge Depth: {data.riskMitigation.activeHedges} Active Contracts
                    </div>
                 </div>
                 <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Last Stress Test</p>
                    <p className="text-xs font-black text-white italic">{new Date(data.riskMitigation.lastStressTest).toLocaleString()}</p>
                 </div>
              </div>
              <div className="space-y-8">
                 <p className="text-sm font-bold italic text-slate-400 leading-relaxed">
                   "The Autonomous Treasury Engine monitors global liquidity spreads and automatically re-routes settlement flows to optimize institutional yield while maintaining 100% solvency buffers."
                 </p>
                 <div className="space-y-4">
                    {['Liquidity Concentration', 'Spread Optimization', 'Volatility Dampening'].map((f, i) => (
                      <div key={i} className="flex items-center gap-3">
                         <div className="p-1 bg-emerald-500/20 rounded-md text-emerald-400"><ArrowUpRight size={12} /></div>
                         <span className="text-[10px] font-black text-white uppercase tracking-widest">{f}</span>
                      </div>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-[3rem] p-10 flex flex-col justify-between">
           <div>
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-10">Orchestrator Performance</h3>
              <div className="flex items-center gap-4 mb-8">
                 <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/10">
                    <Target size={32} />
                 </div>
                 <div>
                    <h4 className="text-2xl font-black text-white italic tracking-tighter">{data.autonomousLiquidity.rebalancingEvents}</h4>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Events (24h)</p>
                 </div>
              </div>
              <div className="space-y-6">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase">
                    <span className="text-slate-500">ML Confidence</span>
                    <span className="text-emerald-400">99.2%</span>
                 </div>
                 <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: '99.2%' }}></div>
                 </div>
              </div>
           </div>
           <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest mt-12 shadow-xl shadow-indigo-600/20">
              Manual Override (Override Active)
           </button>
        </div>
      </div>
    </div>
  );
};

export default AutonomousTreasury;
