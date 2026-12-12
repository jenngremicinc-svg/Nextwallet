import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard, 
  Wallet, 
  Activity, 
  ShieldCheck, 
  ExternalLink,
  RefreshCw,
  Plus,
  Send,
  CheckCircle2,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import axios from 'axios';

interface Account {
  id: string;
  name: string;
  bank: string;
  interest_rate: string;
  currency: string;
  status: string;
}

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  description: string;
  created_at: string;
  status: string;
}

export default function IncreaseDashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'accounts' | 'transactions' | 'transfer' | 'compliance'>('accounts');
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [accsRes, txnsRes] = await Promise.all([
        axios.get('/api/increase/accounts'),
        axios.get('/api/increase/transactions')
      ]);
      setAccounts(accsRes.data.data || []);
      setTransactions(txnsRes.data.data || []);
      setError(null);
    } catch (err: any) {
      console.error("Error fetching Increase data:", err);
      setError(err.response?.data?.detail || "Failed to connect to Increase API. Please ensure INCREASE_API_KEY is configured.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 h-full overflow-y-auto custom-scrollbar pr-4">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase flex items-center gap-3">
            <Building2 className="text-indigo-400" size={32} /> Increase Banking
          </h2>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.2em]">Programmatic Fiduciary Infrastructure</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchData}
            className="p-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-2xl transition-all"
            disabled={isLoading}
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => setIsTransferModalOpen(true)}
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl text-xs font-black uppercase font-mono tracking-widest transition-all shadow-[0_0_20px_rgba(99,102,241,0.2)] flex items-center gap-2"
          >
            <Plus size={16} /> New Transfer
          </button>
        </div>
      </header>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-3xl flex items-center gap-4">
          <div className="p-2 bg-rose-500/20 rounded-xl text-rose-400">
            <AlertCircle size={20} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-mono text-rose-200">{error}</p>
          </div>
          <button className="text-[10px] font-mono text-rose-400 underline uppercase font-black tracking-widest">Connect</button>
        </div>
      )}

      {/* Tabs */}
      <nav className="flex gap-2 p-1 bg-slate-950 border border-slate-900 rounded-[2rem] w-fit">
        {[
          { id: 'accounts', label: 'Accounts', icon: Wallet },
          { id: 'transactions', label: 'Ledger', icon: Activity },
          { id: 'transfer', label: 'Transfers', icon: Send },
          { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full text-[10px] font-black uppercase font-mono tracking-widest transition-all ${
              activeTab === tab.id 
              ? 'bg-indigo-500 text-white' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
        
        {/* Left Column: Accounts / Summary */}
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === 'accounts' && (
              <motion.div 
                key="accounts"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-48 bg-slate-900/30 border border-slate-900 rounded-[2.5rem] animate-pulse" />
                  ))
                ) : accounts.length > 0 ? (
                  accounts.map((acc) => (
                    <div key={acc.id} className="bg-slate-900/30 border border-slate-900 rounded-[2.5rem] p-8 space-y-6 hover:border-indigo-500/30 transition-all group">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">{acc.bank.replace(/_/g, ' ')}</p>
                          <h4 className="text-xl font-black text-white italic tracking-tighter">{acc.name}</h4>
                        </div>
                        <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 group-hover:border-indigo-500/30 transition-colors">
                          <Wallet size={20} className="text-slate-600 group-hover:text-indigo-400" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Available Balance</p>
                        <p className="text-3xl font-black text-white font-mono tracking-tighter">$1,248,500.00 <span className="text-xs text-indigo-400">USD</span></p>
                      </div>
                      <div className="flex items-center gap-4 pt-4">
                        <div className="flex-1 h-1 bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 w-[65%]" />
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono uppercase">ID: {acc.id.slice(-8)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center space-y-4">
                    <Wallet size={48} className="mx-auto text-slate-800" />
                    <div className="space-y-1">
                      <p className="text-white font-black uppercase italic tracking-tighter">No Accounts Found</p>
                      <p className="text-[10px] text-slate-500 font-mono uppercase">Create an account to get started with Increase.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'transactions' && (
              <motion.div 
                key="transactions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-slate-900/30 border border-slate-900 rounded-[2.5rem] overflow-hidden"
              >
                <div className="p-8 border-b border-slate-900 flex justify-between items-center">
                  <div className="space-y-1">
                    <h4 className="text-xl font-black text-white italic tracking-tighter uppercase">Transaction Ledger</h4>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Real-time audit trail of all movements</p>
                  </div>
                </div>
                <div className="divide-y divide-slate-900">
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="p-6 flex items-center gap-6 animate-pulse">
                        <div className="w-10 h-10 bg-slate-950 rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-slate-950 rounded w-1/3" />
                          <div className="h-2 bg-slate-950 rounded w-1/4" />
                        </div>
                      </div>
                    ))
                  ) : transactions.length > 0 ? (
                    transactions.map((tx) => (
                      <div key={tx.id} className="p-6 flex items-center gap-6 hover:bg-slate-950/50 transition-colors group">
                        <div className={`p-3 rounded-2xl ${tx.amount > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {tx.amount > 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-white uppercase truncate">{tx.description}</p>
                          <p className="text-[9px] text-slate-500 font-mono uppercase">{new Date(tx.created_at).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-black font-mono tracking-tighter ${tx.amount > 0 ? 'text-emerald-400' : 'text-white'}`}>
                            {tx.amount > 0 ? '+' : ''}${(tx.amount / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </p>
                          <p className="text-[9px] text-slate-600 font-mono uppercase tracking-widest">{tx.status}</p>
                        </div>
                        <button className="p-2 text-slate-700 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="p-20 text-center space-y-4">
                      <Activity size={48} className="mx-auto text-slate-800" />
                      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">No transaction activity recorded</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Cards & Insights */}
        <div className="space-y-8 text-white">
          <div className="bg-slate-900/30 border border-slate-900 rounded-[2.5rem] p-8 space-y-8">
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase italic tracking-tighter">Increase Cards</h4>
              <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">Virtual & Physical Credit Nodes</p>
            </div>
            
            <div className="space-y-4">
              <div className="relative aspect-[1.58/1] w-full rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-900 p-6 flex flex-col justify-between overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                <div className="flex justify-between items-start relative z-10">
                  <div className="w-10 h-8 bg-amber-400/20 rounded-md border border-amber-400/30" />
                  <Building2 size={20} className="text-white/40" />
                </div>
                <div className="space-y-4 relative z-10">
                  <p className="text-lg font-mono tracking-[0.2em] font-medium opacity-90">4242 5812 9901 2451</p>
                  <div className="flex justify-between items-end">
                    <div className="space-y-0.5">
                      <p className="text-[7px] uppercase font-mono opacity-50">Card Holder</p>
                      <p className="text-[10px] font-black uppercase tracking-widest font-mono">REMIC INC TREASURY</p>
                    </div>
                    <div className="space-y-0.5 text-right">
                      <p className="text-[7px] uppercase font-mono opacity-50">Expires</p>
                      <p className="text-[10px] font-black uppercase tracking-widest font-mono">08/28</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button className="flex items-center justify-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl text-[9px] font-black uppercase font-mono text-slate-400 hover:text-white transition-colors">
                  <ShieldCheck size={12} /> Freeze
                </button>
                <button className="flex items-center justify-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl text-[9px] font-black uppercase font-mono text-slate-400 hover:text-white transition-colors">
                  <CreditCard size={12} /> Details
                </button>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/30 border border-slate-900 rounded-[2.5rem] p-8 space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-widest font-mono text-slate-500 italic">Financial Health</h4>
            <div className="space-y-6">
              {[
                { label: 'Settlement Speed', value: 'Instant', trend: 'Network Optimized' },
                { label: 'Reserve Utilization', value: '14.2%', trend: 'Nominal' },
                { label: 'Risk Rating', value: 'Low', trend: 'Verified' },
              ].map((stat, i) => (
                <div key={i} className="flex justify-between items-center group">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black uppercase text-white tracking-tighter italic">{stat.label}</p>
                    <p className="text-[9px] font-mono text-slate-600 uppercase">{stat.trend}</p>
                  </div>
                  <p className="text-sm font-black font-mono text-indigo-400 italic tracking-tighter">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Modal Placeholder */}
      <AnimatePresence>
        {isTransferModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-8 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 max-w-xl w-full shadow-2xl relative overflow-hidden"
            >
               <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl" />
               
               <div className="relative z-10 space-y-8">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Initiate ACH Transfer</h3>
                      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Next-day settlement pipeline</p>
                    </div>
                    <button 
                      onClick={() => setIsTransferModalOpen(false)}
                      className="p-2 text-slate-600 hover:text-white transition-colors"
                    >
                      <Plus size={24} className="rotate-45" />
                    </button>
                  </div>

                  <form className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase font-mono text-slate-500 tracking-widest px-4 italic">Recipient Name</label>
                      <input 
                        type="text"
                        placeholder="E.G. JANUS GLOBAL ASSETS"
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-xs font-mono text-white focus:border-indigo-500 transition-colors uppercase outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase font-mono text-slate-500 tracking-widest px-4 italic">Routing Number</label>
                        <input 
                          type="text"
                          placeholder="000000000"
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-xs font-mono text-white focus:border-indigo-500 transition-colors outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase font-mono text-slate-500 tracking-widest px-4 italic">Account Number</label>
                        <input 
                          type="text"
                          placeholder="000000000"
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-xs font-mono text-white focus:border-indigo-500 transition-colors outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase font-mono text-slate-500 tracking-widest px-4 italic">Amount (USD)</label>
                      <div className="relative">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">$</span>
                        <input 
                          type="number"
                          placeholder="0.00"
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-6 py-4 text-xs font-mono text-white focus:border-indigo-500 transition-colors outline-none"
                        />
                      </div>
                    </div>

                    <button 
                      type="button"
                      className="w-full py-5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-[2rem] text-xs font-black uppercase font-mono tracking-widest transition-all shadow-[0_0_30px_rgba(99,102,241,0.3)] flex items-center justify-center gap-3"
                    >
                      Authorize Transaction <ArrowUpRight size={18} />
                    </button>
                  </form>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
