import React, { useState } from 'react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Smartphone, 
  ShieldCheck, 
  Zap,
  CreditCard,
  User
} from 'lucide-react';
import { motion } from 'motion/react';

interface SovereignWalletProps {
  data: any[];
}

const SovereignWallet: React.FC<SovereignWalletProps> = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  console.log('SovereignWallet data:', data);

  if (!data || data.length === 0) return null;

  const activeWallet = data[activeIndex];

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Sovereign Wallet</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Institutional Digital Trust Cloud Wallet</p>
        </div>
        <div className="flex items-center gap-4">
          {data.map((wallet, index) => (
            <button
              key={wallet.owner}
              onClick={() => setActiveIndex(index)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                index === activeIndex ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10'
              }`}
            >
              {wallet.owner}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-center">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Treasury Health</p>
              <p className="text-lg font-black text-emerald-400 italic tracking-tighter">✓ {activeWallet.treasuryHealth}</p>
           </div>
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl text-center">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Security Score</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{activeWallet.securityScore}%</p>
           </div>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="p-8 bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[2.5rem] text-white">
           <p className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-70">Available Balance</p>
           <h3 className="text-4xl font-black italic tracking-tighter">${activeWallet.availableBalance.toLocaleString()}</h3>
           <p className="text-[10px] font-bold mt-2 opacity-70 italic">{activeWallet.currency}</p>
        </div>
        
        <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem]">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Stablecoin Balance</p>
           <h3 className="text-2xl font-black italic tracking-tighter text-white">{activeWallet.stablecoin.amount.toLocaleString()} {activeWallet.stablecoin.symbol}</h3>
        </div>

        <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem]">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Trust Assets</p>
           <h3 className="text-2xl font-black italic tracking-tighter text-white">${activeWallet.trustAssets.toLocaleString()}</h3>
        </div>

        <div className="p-8 bg-slate-900 border border-white/10 rounded-[2.5rem]">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Today's Spending</p>
           <h3 className="text-2xl font-black italic tracking-tighter text-white">${activeWallet.todaysSpending.toLocaleString()}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><CreditCard size={24} /></div>
              Wallet Operations for {activeWallet.owner}
           </h3>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                 { icon: ArrowUpRight, label: 'Send' },
                 { icon: ArrowDownLeft, label: 'Receive' },
                 { icon: Smartphone, label: 'QR Pay' },
                 { icon: Zap, label: 'Tap to Pay' }
              ].map((op, i) => (
                <button key={i} className="flex flex-col items-center justify-center p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-all gap-4">
                   <op.icon size={24} className="text-indigo-400" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-white">{op.label}</span>
                </button>
              ))}
           </div>
        </div>

        <div className="lg:col-span-4 p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
           <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-10">AI Wallet Assistant</h3>
           <div className="flex items-center gap-6 mb-10">
              <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400">
                 <Wallet size={24} />
              </div>
              <p className="text-[10px] font-bold text-white italic leading-relaxed">
                 {activeWallet.aiAdvisor}
              </p>
           </div>
           <div className="p-6 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span className="text-[9px] font-black text-white uppercase tracking-widest">Device Binding Active</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SovereignWallet;
