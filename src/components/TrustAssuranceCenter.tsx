import React from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Activity, 
  Lock, 
  RefreshCw, 
  AlertTriangle,
  Fingerprint,
  Database
} from 'lucide-react';
import { motion } from 'motion/react';

interface TrustAssuranceCenterProps {
  data: any;
}

const TrustAssuranceCenter: React.FC<TrustAssuranceCenterProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Trust Assurance Center</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Continuous Control Monitoring & Verification</p>
        </div>
        <div className="p-8 bg-indigo-600 rounded-[2.5rem] text-white shadow-xl shadow-indigo-600/20 text-center">
           <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">Enterprise Trust Score</p>
           <h3 className="text-4xl font-black italic tracking-tighter">{data.overallScore}%</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {data.domains.map((domain: any) => (
          <div key={domain.id} className="p-6 bg-white/5 border border-white/10 rounded-3xl">
             <div className="flex justify-between items-center mb-6">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{domain.label}</span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
             </div>
             <h3 className="text-2xl font-black text-white italic tracking-tighter mb-4">{domain.score}%</h3>
             <div className="flex items-center gap-2">
                <ShieldCheck size={10} className="text-emerald-400" />
                <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">{domain.status}</span>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Activity size={24} /></div>
              Real-Time Control Attestation
           </h3>
           <div className="space-y-6">
              {data.checks.map((check: any) => (
                <div key={check.id} className="flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-2xl">
                   <div className="flex items-center gap-6">
                      <div className={`p-4 rounded-xl ${check.critical ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-500/10 text-slate-400'}`}>
                         {check.id === 'c1' ? <Lock size={20} /> : check.id === 'c2' ? <Fingerprint size={20} /> : <Database size={20} />}
                      </div>
                      <div>
                         <h4 className="text-[13px] font-black text-white uppercase tracking-tight mb-1">{check.name}</h4>
                         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                           {check.critical ? 'CRITICAL CONTROL' : 'STANDARD CONTROL'} • CONTINUOUS
                         </p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{check.result}</span>
                      <CheckCircle2 size={16} className="text-emerald-500" />
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-[3rem] p-10 flex flex-col justify-between">
           <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Assurance Feed</h3>
              <div className="space-y-8">
                 {[1,2,3].map(i => (
                   <div key={i} className="flex gap-4">
                      <div className="w-1 h-12 bg-indigo-500 rounded-full mt-1"></div>
                      <div>
                         <p className="text-[10px] font-black text-white uppercase tracking-tight">SOC 2 Type II Evidence Collected</p>
                         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Timestamp: T-minus {i*4}h • Verified by OS</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
           <button className="w-full py-5 bg-white/5 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/10 transition-colors">
              <RefreshCw size={14} /> Re-run Full Attestation
           </button>
        </div>
      </div>
    </div>
  );
};

export default TrustAssuranceCenter;
