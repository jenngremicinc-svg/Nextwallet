
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  ArrowRightLeft, 
  CheckCircle2, 
  ShieldAlert, 
  Zap, 
  History, 
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  RefreshCcw,
  Bot,
  BrainCircuit,
  Wallet,
  Coins,
  Search,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import { advisorService, Recommendation } from '../services/AdvisorService';

const StrategicAdvisor: React.FC<{ onNavigateToDispatcher?: (payload: { amount: number; target?: string; type?: string }) => void }> = ({ onNavigateToDispatcher }) => {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [checking, setChecking] = useState(0);
  const [savings, setSavings] = useState(0);
  const [bullion, setBullion] = useState({ platinum: 0, silver: 0, gold: 0 });
  const [spotPrices, setSpotPrices] = useState({ gold: 4145.30, silver: 66.58, platinum: 1658.00 });

  const isUSGPivotCompleted = recs.find(r => r.id === 'REC-003')?.status === 'COMPLETED';

  useEffect(() => {
    const interval = setInterval(() => {
      setSpotPrices(prev => ({
        gold: prev.gold + (Math.random() * 2 - 1),
        silver: prev.silver + (Math.random() * 0.2 - 0.1),
        platinum: prev.platinum + (Math.random() * 1 - 0.5)
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const unsubR = advisorService.subscribeRecommendations(setRecs);
    const unsubC = advisorService.subscribeChecking(setChecking);
    const unsubS = advisorService.subscribeSavings(setSavings);
    const unsubB = advisorService.subscribeBullion(setBullion);

    return () => {
      unsubR();
      unsubC();
      unsubS();
      unsubB();
    };
  }, []);

  const handleAction = (rec: Recommendation) => {
    if (rec.type === 'TRANSFER' && onNavigateToDispatcher && rec.payload) {
        onNavigateToDispatcher({
            id: rec.id,
            amount: rec.payload.amount,
            target: rec.payload.target,
            type: rec.payload.type
        });
        return;
    }
    advisorService.executeAction(rec.id);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Advisor Header */}
      <div className="bg-indigo-950 text-white rounded-[2.5rem] p-10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-10 opacity-10">
           <BrainCircuit size={160} className="text-white" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
           <div className="space-y-2">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                    <Compass size={24} className="text-indigo-300" />
                 </div>
                 <h2 className="text-3xl font-black uppercase italic tracking-tighter">Strategic Advisor</h2>
              </div>
              <p className="text-indigo-200/60 font-medium italic text-sm">Fiduciary AI monitoring your Core Node & Vault ecosystem.</p>
           </div>
           <div className="flex gap-4">
              <BalanceItem label="Checking" value={checking} color="emerald" />
              <BalanceItem label="Savings" value={savings} color="indigo" />
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
           <div className="flex items-center justify-between mb-2">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                 <Sparkles className="text-amber-500" size={14} /> Recommended Next Actions
              </h3>
              <span className="text-[10px] font-black text-slate-400">SYNCED_TO_UTC</span>
           </div>

           <AnimatePresence mode="popLayout">
              {recs.map((rec) => (
                <motion.div 
                  key={rec.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`bg-white border rounded-[2rem] p-8 transition-all hover:shadow-xl group relative overflow-hidden ${rec.status === 'COMPLETED' ? 'border-emerald-100 opacity-60' : 'border-slate-200'}`}
                >
                  {rec.status === 'COMPLETED' && (
                    <div className="absolute top-6 right-6">
                       <CheckCircle2 className="text-emerald-500" size={24} />
                    </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row gap-8">
                     <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                       rec.type === 'TRANSFER' ? 'bg-indigo-50 text-indigo-600' : 
                       rec.type === 'VERIFY' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                     }`}>
                        {rec.type === 'TRANSFER' ? <ArrowRightLeft size={28} /> : 
                         rec.type === 'VERIFY' ? <ShieldAlert size={28} /> : <TrendingUp size={28} />}
                     </div>
                     
                     <div className="flex-1 space-y-4">
                        <div>
                           <div className="flex items-center gap-3 mb-1">
                              <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">{rec.title}</h4>
                              <span className="bg-slate-100 text-slate-500 text-[8px] font-black px-2 py-0.5 rounded uppercase">{rec.impact}</span>
                           </div>
                           <p className="text-slate-500 text-xs leading-relaxed italic">{rec.description}</p>
                        </div>

                        {rec.status === 'PENDING' && (
                          <button 
                            onClick={() => handleAction(rec)}
                            className="flex items-center gap-2 bg-slate-900 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
                          >
                             {rec.actionLabel} <ChevronRight size={14} />
                          </button>
                        )}
                     </div>
                  </div>
                </motion.div>
              ))}
           </AnimatePresence>
        </div>

        <div className="space-y-6">
           <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <Coins size={16} className="text-amber-500" /> Settled Vault
              </h3>
              <div className="space-y-6">
                 <VaultAsset label="Silver" amount={bullion.silver} unit="oz" color="slate" symbol="Ag" price={spotPrices.silver} />
                 <VaultAsset label="Platinum" amount={bullion.platinum} unit="oz" color="indigo" symbol="Pt" price={spotPrices.platinum} />
                 <VaultAsset label="Gold" amount={bullion.gold} unit="oz" color="amber" symbol="Au" price={spotPrices.gold} />
              </div>
              
              <div className="mt-8 pt-8 border-t border-slate-100">
                 <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase">OneGold Status</span>
                    <span className="text-[10px] font-black text-emerald-500">SYNCED</span>
                 </div>
                 <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <p className="text-[9px] font-mono text-slate-500 leading-relaxed italic">
                       [AUTO-TRACER] IMAD: 14099-X <br />
                       [VERIFY] Fedwire Clear OK <br />
                       {isUSGPivotCompleted ? "[STATUS] USG Pivot Executed & Active. Gold asset trifecta balanced!" : "[STATUS] Awaiting manual dispatcher trigger for USG pivot."}
                    </p>
                 </div>
              </div>
           </div>

           <div className="bg-emerald-600/10 border border-emerald-500/20 rounded-[2.5rem] p-8 relative group overflow-hidden">
              <div className="relative z-10">
                 <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Bot size={14} /> Auto-Acknowledge
                 </h4>
                 <p className="text-xs text-slate-600 font-medium italic mb-4">
                    AI agent is standing by to auto-fill forms based on strategy recommendations.
                 </p>
                 <div className="w-full h-1 bg-white/50 rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ width: ['0%', '100%'] }}
                      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                      className="h-full bg-emerald-500"
                    />
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const BalanceItem: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div className="text-right px-6 border-r border-white/10 last:border-0">
     <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">{label}</p>
     <p className={`text-2xl font-black italic tracking-tighter text-${color}-400`}>${value.toLocaleString()}</p>
  </div>
);

const VaultAsset: React.FC<{ label: string; amount: number; unit: string; color: string; symbol: string; price?: number }> = ({ label, amount, unit, color, symbol, price }) => (
  <div className="flex items-center justify-between group">
     <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-${color}-500/10 border border-${color}-500/20 flex items-center justify-center text-${color}-600 font-black text-xs group-hover:bg-${color}-500 transition-all group-hover:text-white`}>
           {symbol}
        </div>
        <div>
           <p className="text-xs font-black text-slate-900 uppercase italic tracking-tighter">{label}</p>
           <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">
             {price ? `Spot: $${price.toFixed(2)}` : 'Bullion Allocation'}
           </p>
        </div>
     </div>
     <div className="text-right">
        <p className="text-lg font-mono font-black text-slate-900">{amount.toFixed(4)}</p>
        <p className="text-[10px] font-black text-slate-400 uppercase">{unit}</p>
     </div>
  </div>
);

export default StrategicAdvisor;
