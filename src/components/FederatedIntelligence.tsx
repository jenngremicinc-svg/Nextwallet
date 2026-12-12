import React from 'react';
import { 
  Brain, 
  Cpu, 
  ShieldCheck, 
  Activity,
  Bot,
  Zap,
  Network,
  Lock
} from 'lucide-react';
import { motion } from 'motion/react';

interface FederatedIntelligenceProps {
  data: any;
}

const FederatedIntelligence: React.FC<FederatedIntelligenceProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Federated Intelligence</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Privacy-Preserving Institutional AI Training</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Nodes</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.participatingNodes}</p>
           </div>
           <div className="px-6 py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Privacy Budget</p>
              <p className="text-xs font-black text-white italic">{data.privacyBudget}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {data.activeModels.map((model: any) => (
          <div key={model.id} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] relative overflow-hidden group">
             <div className="flex justify-between items-start mb-8">
                <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400">
                   <Brain size={20} />
                </div>
                <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${model.trainingStatus === 'STABLE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                   {model.trainingStatus}
                </span>
             </div>
             <h3 className="text-lg font-black text-white uppercase tracking-tight italic mb-2">{model.name}</h3>
             <div className="flex items-center gap-2 mb-8">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Accuracy</span>
                <span className="text-[10px] font-black text-indigo-400 tracking-tighter">{(model.accuracy * 100).toFixed(1)}%</span>
             </div>
             
             <div className="h-1 bg-white/5 rounded-full overflow-hidden mb-8">
                <div className="h-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.4)]" style={{ width: `${model.accuracy * 100}%` }}></div>
             </div>
             
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <Lock size={12} className="text-slate-500" />
                   <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest italic">ZKP Shield Active</span>
                </div>
                <button className="text-[9px] font-black text-white/50 hover:text-white uppercase tracking-widest">Sync</button>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Network size={24} /></div>
              Federated Training Mesh
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
                 <h4 className="text-sm font-black uppercase tracking-widest mb-10">Privacy-First Architecture</h4>
                 <div className="space-y-6">
                    {[
                      'Differential Privacy (ε=0.1) enforced',
                      'Homomorphic Encryption on weight updates',
                      'Secure MPC on global aggregation',
                      'Institutional data remains localized'
                    ].map((p, i) => (
                      <div key={i} className="flex gap-4">
                         <div className="w-1.5 h-1.5 bg-white rounded-full mt-1.5"></div>
                         <p className="text-xs font-bold leading-relaxed">{p}</p>
                      </div>
                    ))}
                 </div>
                 <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest mt-12 shadow-xl shadow-white/10">
                    Audit AI Protocol
                 </button>
              </div>
              <div className="space-y-10">
                 <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                    <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Last Global Sync</h5>
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-white/5 rounded-xl text-emerald-400"><Activity size={20} /></div>
                       <div>
                          <p className="text-xs font-black text-white italic">{new Date(data.lastGlobalSync).toLocaleString()}</p>
                          <p className="text-[8px] font-bold text-slate-600 uppercase mt-1 tracking-widest">Global Model Gradient Verified</p>
                       </div>
                    </div>
                 </div>
                 <p className="text-sm font-bold italic text-slate-400 leading-relaxed px-4 border-l-2 border-indigo-500/30">
                    "Institutional intelligence is multiplied through collaborative federated learning, enabling high-accuracy risk models without compromising data sovereignty."
                 </p>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">Intelligence Units</h3>
              <div className="space-y-10">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="p-4 bg-white/5 rounded-2xl text-indigo-400"><Bot size={24} /></div>
                       <span className="text-[10px] font-black text-white uppercase tracking-widest italic">Inference Engine</span>
                    </div>
                    <span className="text-[10px] font-black text-emerald-400">99.9%</span>
                 </div>
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="p-4 bg-white/5 rounded-2xl text-indigo-400"><Zap size={24} /></div>
                       <span className="text-[10px] font-black text-white uppercase tracking-widest italic">Aggregation Loop</span>
                    </div>
                    <span className="text-[10px] font-black text-emerald-400">99.9%</span>
                 </div>
                 <div className="flex items-center gap-4 p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <Cpu size={16} className="text-slate-500" />
                    <div>
                       <p className="text-[9px] font-black text-white uppercase tracking-widest">Hardware Ops</p>
                       <p className="text-[8px] font-bold text-slate-600 uppercase mt-1">TPU Cluster Node-42</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default FederatedIntelligence;
