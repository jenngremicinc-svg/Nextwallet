import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, CheckCircle2, Circle, Search, Bell, Landmark, Wallet, Scale, FileText, ArrowRight, Banknote, Shield } from 'lucide-react';

const STEPS = [
  { id: 'INGEST', name: '1. Locate/Ingest', icon: Search, desc: 'AI reads trust documents to extract provisions, asset schedules, and successor trustee designations.' },
  { id: 'NOTIFY', name: '2. Notify Parties', icon: Bell, desc: 'System automatically flags and issues statutorily required notice letters to heirs and financial institutions.' },
  { id: 'INVENTORY', name: '3. Inventory Assets', icon: Landmark, desc: 'Creates a centralized ledger, pulling current valuations across real property, cash, and investments.' },
  { id: 'LIQUIDITY', name: '4. Manage Liquidity', icon: Wallet, desc: 'Coordinates automated accounts payable routines to settle funeral costs and active administration fees.' },
  { id: 'CLAIMS', name: '5. Validate Claims', icon: Scale, desc: 'Creditor demands are filtered, cross-checked against outstanding liabilities, and logged prior to resolution.' },
  { id: 'TAXES', name: '6. File Taxes', icon: FileText, desc: 'Trust accounting integrations calculate fiduciary compensation and format required estate and income tax returns.' },
  { id: 'DISTRIBUTE', name: '7. Clear Distributions', icon: Banknote, desc: 'Final distribution schedules clear funds through automated payflows, closing out with beneficiary liability releases.' }
];

export default function FiduciaryEngine() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Fiduciary Engine</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">7-Step Trust Administration Architecture</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">Execution Pipeline</h3>
          <div className="space-y-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeStep;
              const isCompleted = index < activeStep;
              
              return (
                <div 
                  key={step.id} 
                  className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                    isActive ? 'bg-indigo-500/10 border-indigo-500/50' : 
                    isCompleted ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-950 border-slate-800 opacity-50'
                  }`}
                  onClick={() => setActiveStep(index)}
                >
                  <div className={`mt-0.5 ${isActive ? 'text-indigo-400' : isCompleted ? 'text-emerald-400' : 'text-slate-600'}`}>
                    {isCompleted ? <CheckCircle2 size={20} /> : isActive ? <Play size={20} className="animate-pulse" /> : <Circle size={20} />}
                  </div>
                  <div>
                    <h4 className={`text-xs font-black uppercase tracking-widest ${isActive ? 'text-indigo-400' : isCompleted ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {step.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 min-h-[400px]">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-2">Stage: {STEPS[activeStep].name}</h3>
            <p className="text-xs text-slate-400 font-medium mb-8">{STEPS[activeStep].desc}</p>
            
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[250px] text-center">
               {(() => {
                 const CurrentIcon = STEPS[activeStep].icon;
                 return <CurrentIcon size={48} className="text-indigo-500/50 mb-4" />;
               })()}
               <p className="text-sm text-slate-400 font-mono">Workflow actions for {STEPS[activeStep].name} will appear here.</p>
               <button 
                  onClick={() => setActiveStep(Math.min(6, activeStep + 1))}
                  className="mt-6 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
               >
                  Proceed to Next Phase <ArrowRight size={14} className="inline ml-2 -mt-0.5" />
               </button>
            </div>
          </div>

          {/* Protection Overlay */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-6">
            <div className="flex items-center gap-4 mb-4">
              <Shield className="text-emerald-500" size={24} />
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Protective Overlay</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed italic border-l-2 border-emerald-500/50 pl-4 mb-4">
              "To arm plan sponsors with comprehensive protection, we bundle <span className="text-white font-bold">Cyber coverage</span> with <span className="text-white font-bold">Fiduciary Liability Insurance</span> and the <span className="text-white font-bold">ERISA bond</span>, ensuring all-around protection and compliance."
            </p>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Under the high standards of ERISA law, a cybersecurity incident can rapidly turn into a fiduciary breach, especially when no insurance or response plan has been put in place. Uniquely, our Cyber Liability Insurance covers both the plan and the owner’s business.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
