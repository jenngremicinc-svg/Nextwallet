import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Thermometer, 
  Wind, 
  Leaf, 
  DollarSign, 
  Cpu, 
  Battery, 
  Globe,
  Activity,
  AlertTriangle,
  RefreshCcw,
  ChevronRight
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { agentPlatformService, HEMSMetrics } from '../services/AgentPlatformService';

import { downloadFile } from '../lib/download';

const HEMSDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<HEMSMetrics | null>(null);
  const [history, setHistory] = useState<HEMSMetrics[]>([]);

  useEffect(() => {
    const unsub = agentPlatformService.subscribeHEMS((newMetrics) => {
      setMetrics(newMetrics);
      setHistory(prev => [newMetrics, ...prev].slice(0, 30));
    });
    return () => unsub();
  }, []);

  const handleDownloadCertificate = () => {
    const content = `
FIDUCIARY ESG CERTIFICATE
=========================
DATE: ${new Date().toUTCString()}
ENTITY: JENNIFER MARIE GARCIA REMIC INC
PUE: ${metrics?.pue.toFixed(2) || '---'}
RENEWABLE MIX: ${metrics?.renewableMix.toFixed(1) || '---'}%
CARBON IMPACT: ${metrics?.carbonGrams.toFixed(0) || '---'} g/h

VERIFIED BY SENTINEL NODE INFRASTRUCTURE.
    `.trim();
    downloadFile(content, 'esg-certificate.txt');
  };

  const reverseHistory = [...history].reverse();

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <HemsStatCard 
           label="Current PUE" 
           value={metrics?.pue.toFixed(2) || '---'} 
           unit="x" 
           status={metrics && metrics.pue < 1.1 ? 'OPTIMAL' : 'STABLE'} 
           icon={<Zap className="text-amber-400" size={16} />} 
         />
         <HemsStatCard 
           label="Node Temp" 
           value={metrics?.tempC.toFixed(1) || '---'} 
           unit="°C" 
           status={metrics && metrics.tempC > 45 ? 'WARNING' : 'STABLE'} 
           icon={<Thermometer className="text-rose-400" size={16} />} 
         />
         <HemsStatCard 
           label="Power Draw" 
           value={metrics?.powerDrawW.toFixed(0) || '---'} 
           unit="W" 
           status="STABLE" 
           icon={<Battery className="text-emerald-400" size={16} />} 
         />
         <HemsStatCard 
           label="Carbon Impact" 
           value={metrics?.carbonGrams.toFixed(0) || '---'} 
           unit="g/h" 
           status="ESG_COMPLIANT" 
           icon={<Leaf className="text-emerald-500" size={16} />} 
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* PUE & Energy Drift Chart */}
         <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Activity className="text-amber-500" size={14} /> PUE Efficiency & Energy Load
              </h3>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-amber-500" />
                   <span className="text-[10px] font-black text-slate-400 uppercase">Power Load</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500" />
                   <span className="text-[10px] font-black text-slate-400 uppercase">Renewable %</span>
                </div>
              </div>
            </div>

            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reverseHistory}>
                  <defs>
                    <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRenew" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
                    itemStyle={{ fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="powerDrawW" stroke="#f59e0b" fillOpacity={1} fill="url(#colorPower)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="renewableMix" stroke="#10b981" fillOpacity={1} fill="url(#colorRenew)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
         </div>

         {/* Energy Source Mix */}
         <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Fiduciary ESG Mix</h3>
            <div className="space-y-6">
               <EnergyProgressBar label="Renewable (Solar/Wind)" value={metrics?.renewableMix || 0} color="emerald" />
               <EnergyProgressBar label="Main Grid" value={100 - (metrics?.renewableMix || 0)} color="slate" />
               
               <div className="pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cooling State</span>
                     <span className="text-[10px] font-black text-emerald-500 uppercase">ACTIVE</span>
                  </div>
                  <div className="flex items-center gap-4">
                     <Wind size={20} className="text-slate-600 animate-spin-slow" />
                     <div>
                        <p className="text-xs font-mono font-bold text-white">{metrics?.fanSpeedRpm.toFixed(0)} RPM</p>
                        <p className="text-[8px] text-slate-500 uppercase font-black tracking-widest">Variable Fan Speed</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Sustainable Asset Verification */}
      <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-3xl p-8 flex items-center justify-between group overflow-hidden relative">
         <div className="absolute top-0 right-0 p-8 opacity-5">
            <Leaf size={100} className="text-emerald-400" />
         </div>
         <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
                  <Globe size={24} />
               </div>
               <div>
                  <h4 className="text-lg font-black text-white uppercase italic tracking-tighter">Carbon Offset Protocol (COP-24)</h4>
                  <p className="text-xs text-emerald-500/60 font-bold uppercase tracking-widest">Protocol Version v1.a02 • Verified by Sentinel</p>
               </div>
            </div>
            <p className="text-xs text-slate-400 italic max-w-xl">
              Node infrastructure energy consumption is offset in real-time via certified fiduciary credits. Current offset ratio: <span className="text-emerald-400 font-bold">1.25:1</span>.
            </p>
         </div>
         <button 
            onClick={handleDownloadCertificate}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all relative z-10 shadow-lg shadow-emerald-600/20"
         >
            Download ESG Certificate
         </button>
      </div>
    </div>
  );
};

const HemsStatCard: React.FC<{ label: string; value: string; unit: string; status: string; icon: React.ReactNode }> = ({ label, value, unit, status, icon }) => (
  <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl group hover:border-amber-500/30 transition-all">
    <div className="flex items-center justify-between mb-4">
       <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
       <div className="w-6 h-6 bg-slate-800 rounded-lg flex items-center justify-center">
          {icon}
       </div>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-3xl font-black text-white italic tracking-tighter">{value}</span>
      <span className="text-[10px] font-bold text-slate-500">{unit}</span>
    </div>
    <div className="mt-4 pt-4 border-t border-slate-800/50 flex items-center justify-between">
       <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${
         status === 'OPTIMAL' || status === 'STABLE' || status === 'ESG_COMPLIANT' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500 animate-pulse'
       }`}>
         {status}
       </span>
       <ChevronRight size={10} className="text-slate-700" />
    </div>
  </div>
);

const EnergyProgressBar: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center text-[10px] font-black uppercase">
       <span className="text-slate-500">{label}</span>
       <span className={`text-${color}-500`}>{value.toFixed(1)}%</span>
    </div>
    <div className="h-1 bg-black/40 rounded-full overflow-hidden">
       <motion.div 
         initial={{ width: 0 }}
         animate={{ width: `${value}%` }}
         className={`h-full bg-${color}-500`}
       />
    </div>
  </div>
);

export default HEMSDashboard;
