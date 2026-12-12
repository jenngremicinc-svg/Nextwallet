import React, { useState } from 'react';
import { 
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Zap,
  ArrowRight
} from 'lucide-react';

export default function PaymentIntelligenceView() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6 flex items-center gap-2">
          <BrainCircuit size={24} className="text-indigo-400" /> Payment Intelligence
        </h2>
        
        <div className="space-y-6">
          <div className="p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl">
                <Lightbulb size={24} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-2">Liquidity Optimization Suggestion</h3>
                <p className="text-xs text-slate-300 font-mono mb-4 leading-relaxed">
                  Based on upcoming scheduled mandate debits ($1,240.00 on Jul 22) and historical card spend ($4,500/mo), we recommend shifting $10,000 from the Yield Escrow into Liquid Cash to avoid potential overdraft and maximize yield retention.
                </p>
                <div className="flex gap-4">
                  <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold uppercase tracking-widest text-[10px] transition-colors">
                    Execute Transfer
                  </button>
                  <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold uppercase tracking-widest text-[10px] transition-colors">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-500/20 text-rose-400 rounded-xl">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-2">Anomaly Detected</h3>
                <p className="text-xs text-slate-300 font-mono leading-relaxed">
                  A wire transfer attempt of $1,250,000 to Goldman Sachs was flagged and blocked due to a deviation from the established 30-day geographical footprint (Origin: SG). Awaiting manual review in the Governance Hub.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col">
        <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 mb-6">
          <TrendingUp size={16} className="text-emerald-400" /> Cashflow Forecast
        </h3>
        
        <div className="flex-1 flex flex-col justify-end relative h-48 mb-4">
          <div className="absolute inset-0 border-b border-l border-slate-800/50"></div>
          {/* Mock Chart Area */}
          <div className="relative w-full h-full flex items-end justify-between px-2 pb-2">
            {[40, 60, 45, 80, 50, 90, 75].map((h, i) => (
              <div key={i} className="w-[10%] bg-indigo-500/50 rounded-t-sm" style={{ height: `${h}%` }}></div>
            ))}
          </div>
        </div>
        
        <div className="mt-auto">
          <p className="text-xs text-slate-400 font-mono mb-2">Predicted Net Cashflow (Next 7D)</p>
          <p className="text-2xl font-mono text-emerald-400">+$24,500.00</p>
        </div>
      </div>
    </div>
  );
}
