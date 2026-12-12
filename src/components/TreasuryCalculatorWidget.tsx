import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
    Calculator, 
    TrendingDown, 
    TrendingUp, 
    DollarSign,
    Plus,
    Minus,
    RefreshCcw,
    Zap
} from 'lucide-react';

interface TreasuryCalculatorWidgetProps {
    initialBalance: number;
}

const TreasuryCalculatorWidget: React.FC<TreasuryCalculatorWidgetProps> = ({ initialBalance }) => {
    const [adjustment, setAdjustment] = useState<number>(0);
    const [inflow, setInflow] = useState<number>(0);
    const [projected, setProjected] = useState<number>(initialBalance);

    useEffect(() => {
        setProjected(initialBalance + inflow - adjustment);
    }, [initialBalance, adjustment, inflow]);

    const percentageChange = initialBalance !== 0 ? ((projected - initialBalance) / initialBalance) * 100 : 0;

    return (
        <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group border border-slate-800">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:rotate-12 transition-transform">
                <Calculator size={48} className="text-white" />
            </div>
            
            <div className="relative z-10 space-y-6">
                <div>
                    <h4 className="text-sm font-black text-white uppercase italic tracking-tighter">Liquidity Simulator</h4>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Project hypotheticals on FBWT</p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
                            <Plus size={10} className="text-emerald-500" /> Collection Inflow
                        </label>
                        <div className="relative">
                            <input 
                                type="number" 
                                value={inflow}
                                onChange={(e) => setInflow(Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono font-black text-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
                            <Minus size={10} className="text-rose-500" /> Disbursement Outlay
                        </label>
                        <div className="relative">
                            <input 
                                type="number" 
                                value={adjustment}
                                onChange={(e) => setAdjustment(Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono font-black text-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">Projected FBWT</span>
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded text-[8px] font-black text-indigo-400">
                             <Zap size={8} /> LIVE_PROJECTION
                        </div>
                    </div>
                    
                    <div className="space-y-1">
                        <h5 className="text-2xl font-black text-white italic tracking-tighter">
                            ${projected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h5>
                        <div className="flex items-center gap-2">
                            {percentageChange >= 0 ? 
                                <TrendingUp size={12} className="text-emerald-500" /> : 
                                <TrendingDown size={12} className="text-rose-500" />
                            }
                            <span className={`text-[10px] font-black ${percentageChange >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {percentageChange.toFixed(2)}% Variance
                            </span>
                        </div>
                    </div>

                    <button 
                        onClick={() => { setInflow(0); setAdjustment(0); }}
                        className="w-full py-3 bg-white text-slate-900 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-xl"
                    >
                        <RefreshCcw size={12} /> Reset Parameters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TreasuryCalculatorWidget;
