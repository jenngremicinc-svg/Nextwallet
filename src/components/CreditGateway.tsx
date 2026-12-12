import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Zap, 
  Activity, 
  Server, 
  Lock, 
  Key, 
  Database, 
  RefreshCw, 
  CreditCard,
  Network,
  Cpu,
  BarChart2,
  Terminal,
  ChevronRight,
  ShieldAlert,
  Settings,
  Shield,
  Sliders
} from 'lucide-react';
import { SECURE_CONFIG } from '../liveData';

export default function CreditGateway({ onNavigateToTokenConnect }: { onNavigateToTokenConnect?: () => void }) {
  const [gatewayStatus, setGatewayStatus] = useState<'Active' | 'Synchronizing' | 'Standby'>('Active');
  const [logs, setLogs] = useState<Array<{ time: string; msg: string; type: 'info' | 'success' | 'warning' | 'error' }>>([
    { time: new Date().toLocaleTimeString(), msg: `Gateway ${SECURE_CONFIG.CREDIT_GATEWAY} Initialized.`, type: 'info' },
    { time: new Date().toLocaleTimeString(), msg: "Mutual TLS (mTLS) handshake established with Mastercard/Marqeta network.", type: 'success' }
  ]);
  const [isRotating, setIsRotating] = useState(false);
  const [creditLimit, setCreditLimit] = useState(5000000);
  const [riskThreshold, setRiskThreshold] = useState(75);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const addLog = (msg: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    setLogs(prev => [{ time: new Date().toLocaleTimeString(), msg, type }, ...prev].slice(0, 50));
  };

  const handleKeyRotation = async () => {
    setIsRotating(true);
    addLog("Initiating Enclave Key Rotation Protocol...", "warning");
    await new Promise(r => setTimeout(r, 1500));
    addLog("Generating new HSM-backed entropy...", "info");
    await new Promise(r => setTimeout(r, 1000));
    addLog("Updating JWE encryption headers for MDES v2...", "info");
    await new Promise(r => setTimeout(r, 800));
    addLog("Key Rotation Complete. Propagating to all edge nodes.", "success");
    setIsRotating(false);
  };

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    addLog(`PROPAGATING_POLICY: Updating MDES risk threshold to ${riskThreshold}%`, 'warning');
    await new Promise(r => setTimeout(r, 1200));
    addLog(`POLICY_SYNC: Global credit limit set to $${(creditLimit / 1000000).toFixed(1)}M`, 'info');
    await new Promise(r => setTimeout(r, 800));
    addLog("Configuration Persisted to Secure Enclave.", "success");
    setIsSavingConfig(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
            <Network className="w-6 h-6 text-amber-500" /> Credit & Asset Gateway
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">
            Logical ID: <span className="text-amber-500">{SECURE_CONFIG.CREDIT_GATEWAY}</span> • Fedwire & Marqeta Bridged Node
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className={`px-4 py-1.5 rounded-full border ${
             gatewayStatus === 'Active' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-amber-500/10 border-amber-500/30 text-amber-500'
           } text-[10px] font-black uppercase tracking-widest flex items-center gap-2`}>
             <Activity size={12} className={gatewayStatus === 'Active' ? 'animate-pulse' : ''} /> {gatewayStatus}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard label="Live Throughput" value="1.2 GB/s" icon={<Zap className="text-amber-500" />} />
            <StatCard label="Handshake Latency" value="12ms" icon={<Activity className="text-emerald-500" />} />
            <StatCard label="Active Tunnels" value="14 / 16" icon={<Network className="text-indigo-500" />} />
            <StatCard label="HSM Utilization" value="28.4%" icon={<Cpu className="text-rose-500" />} />
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                <ShieldCheck className="w-48 h-48 text-emerald-500" />
             </div>
             <h3 className="text-lg font-black text-white uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                <Lock className="w-5 h-5 text-indigo-500" /> Security Enclave Operations
             </h3>
             <div className="space-y-4">
                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-2xl flex items-center justify-between group hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                      <RefreshCw size={20} className={isRotating ? 'animate-spin' : ''} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-tight">mTLS Key Rotation</h4>
                      <p className="text-[10px] text-slate-500 font-mono">Rotate Mastercard MDES encryption keys</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleKeyRotation}
                    disabled={isRotating}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    {isRotating ? 'Executing...' : 'Rotate Now'}
                  </button>
                </div>

                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-2xl flex items-center justify-between group hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                      <Key size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-tight">HSM Initialization</h4>
                      <p className="text-[10px] text-slate-500 font-mono">Provision new Hardware Security Module node</p>
                    </div>
                  </div>
                  <button className="px-4 py-2 border border-slate-700 hover:border-white text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                    Initialize
                  </button>
                </div>
             </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                <Settings className="w-48 h-48 text-indigo-500" />
             </div>
             <h3 className="text-lg font-black text-white uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-500" /> Gateway Policy Configuration
             </h3>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                   <div className="flex justify-between items-end">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Credit Limit</label>
                      <span className="text-sm font-mono text-white font-bold">${(creditLimit / 1000000).toFixed(1)}M</span>
                   </div>
                   <input 
                      type="range" 
                      min="1000000" 
                      max="10000000" 
                      step="500000"
                      value={creditLimit}
                      onChange={(e) => setCreditLimit(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                   />
                   <p className="text-[9px] text-slate-600 italic leading-tight">Maximum aggregate exposure allowed across all virtual bridge tokens.</p>
                </div>

                <div className="space-y-4">
                   <div className="flex justify-between items-end">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">MDES Risk Threshold</label>
                      <span className={`text-sm font-mono font-bold ${riskThreshold > 80 ? 'text-rose-500' : 'text-emerald-500'}`}>{riskThreshold}%</span>
                   </div>
                   <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      step="1"
                      value={riskThreshold}
                      onChange={(e) => setRiskThreshold(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                   />
                   <p className="text-[9px] text-slate-600 italic leading-tight">Minimum confidence score required for automated token provisioning.</p>
                </div>
             </div>

             <div className="flex items-center justify-between p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
                <div className="flex items-center gap-3">
                   <Shield className="w-4 h-4 text-indigo-400" />
                   <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Changes require Master Custodian authorization</span>
                </div>
                <button 
                  onClick={handleSaveConfig}
                  disabled={isSavingConfig}
                  className="px-6 py-2 bg-white text-slate-950 hover:bg-indigo-50 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg flex items-center gap-2"
                >
                  {isSavingConfig ? <RefreshCw size={12} className="animate-spin" /> : <ShieldCheck size={12} />}
                  {isSavingConfig ? 'Saving...' : 'Commit Changes'}
                </button>
             </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
            <h3 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Terminal size={12} className="text-emerald-500" /> Gateway Console
            </h3>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="flex-1 p-4 font-mono text-[10px] space-y-2 overflow-y-auto max-h-[500px]">
             {logs.map((log, idx) => (
               <div key={idx} className="flex gap-2">
                 <span className="text-slate-600 shrink-0">{log.time}</span>
                 <span className={`
                   ${log.type === 'success' ? 'text-emerald-400' : ''}
                   ${log.type === 'warning' ? 'text-amber-400' : ''}
                   ${log.type === 'error' ? 'text-rose-400' : ''}
                   ${log.type === 'info' ? 'text-slate-400' : ''}
                 `}>
                   {log.msg}
                 </span>
               </div>
             ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-950/50 border border-slate-800 rounded-3xl overflow-hidden p-8">
         <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
               <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-[2rem] flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                  <CreditCard size={32} />
               </div>
               <div>
                  <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Issue Virtual Bridge Card</h3>
                  <p className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">Direct tokenization to MDES / VTS gateways</p>
               </div>
            </div>
            <button 
               onClick={onNavigateToTokenConnect}
               className="px-8 py-4 bg-white text-slate-950 rounded-2xl text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] flex items-center gap-3 group"
            >
               Provision Gateway Card <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
         </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
        {icon}
      </div>
      <p className="text-2xl font-black text-white uppercase italic tracking-tighter">{value}</p>
    </div>
  );
}
