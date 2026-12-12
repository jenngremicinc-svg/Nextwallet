import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  ArrowRightLeft, 
  RefreshCw, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  DollarSign, 
  Wallet, 
  Activity, 
  BrainCircuit,
  CreditCard,
  Send,
  Download,
  Filter
} from 'lucide-react';

export default function FiservBankingIntegration() {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'PAYMENTS' | 'TREASURY' | 'AI_INSIGHTS'>('DASHBOARD');
  const [loading, setLoading] = useState(true);

  const [accounts, setAccounts] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);

  // Simulation states
  const [newPaymentType, setNewPaymentType] = useState('ACH');
  const [newPaymentAmount, setNewPaymentAmount] = useState('');
  const [newPaymentDest, setNewPaymentDest] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [accRes, payRes, insRes] = await Promise.all([
        fetch('/api/v1/fiserv/accounts').then(r => r.json()),
        fetch('/api/v1/fiserv/payments').then(r => r.json()),
        fetch('/api/v1/fiserv/insights').then(r => r.json())
      ]);

      setAccounts(accRes.accounts || []);
      setPayments(payRes.queue || []);
      setInsights(insRes.insights || []);
    } catch (err) {
      console.error("Failed to load Fiserv banking data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInitiatePayment = async () => {
    if (!newPaymentAmount || !newPaymentDest) return;
    
    try {
      setSubmittingPayment(true);
      const res = await fetch('/api/v1/fiserv/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: newPaymentType,
          amount: parseFloat(newPaymentAmount),
          destination: newPaymentDest,
          trustId: 'Garcia Legacy'
        })
      });
      const data = await res.json();
      if (data.success) {
        setPayments([data.payment, ...payments]);
        setNewPaymentAmount('');
        setNewPaymentDest('');
      }
    } catch (err) {
      console.error("Payment initiation failed", err);
    } finally {
      setSubmittingPayment(false);
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200">
      
      {/* Header */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/10 rounded-xl border border-emerald-500/30">
              <Building2 className="text-emerald-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Enterprise Banking & Payments
                <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  Powered by Fiserv
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Unified banking connector, ACH/Wire/RTP orchestration, and cash positioning.</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'DASHBOARD', label: 'Banking Dashboard' },
            { id: 'PAYMENTS', label: 'Payment Orchestration' },
            { id: 'TREASURY', label: 'Treasury Connectivity' },
            { id: 'AI_INSIGHTS', label: 'AI Treasury' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-3">
            <RefreshCw className="animate-spin text-emerald-400" size={32} />
            <span className="font-mono text-xs text-slate-500">Establishing mTLS connection to Fiserv core...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* DASHBOARD */}
            {activeTab === 'DASHBOARD' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                
                {/* Account Balances */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {accounts.map((acc) => (
                    <div key={acc.id} className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-slate-200">{acc.bankName}</h4>
                          <div className="text-[10px] font-mono text-slate-500">{acc.type} • {acc.accountMask}</div>
                        </div>
                        <div className="p-2 bg-slate-950 border border-slate-800 rounded-lg">
                          <Wallet size={16} className="text-emerald-400" />
                        </div>
                      </div>
                      <div className="text-2xl font-black text-white">
                        {acc.currency === 'USD' ? '$' : '€'}{acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckCircle2 size={10} /> {acc.status}
                        </span>
                        <span className="text-slate-600">Sync: {new Date(acc.lastSync).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent Payment Activity Snapshot */}
                <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                      <ArrowRightLeft className="text-emerald-400" size={14} /> Settlement Status
                    </h4>
                  </div>
                  <table className="w-full text-left font-mono text-[11px]">
                    <thead className="bg-slate-900/40 text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-normal">TYPE</th>
                        <th className="px-6 py-3 font-normal">AMOUNT</th>
                        <th className="px-6 py-3 font-normal">DESTINATION</th>
                        <th className="px-6 py-3 font-normal">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {payments.slice(0, 4).map(pay => (
                        <tr key={pay.id} className="hover:bg-slate-900/20">
                          <td className="px-6 py-4 text-slate-400">{pay.type}</td>
                          <td className="px-6 py-4 text-slate-200 font-bold">${pay.amount.toLocaleString()}</td>
                          <td className="px-6 py-4 text-slate-400">{pay.destination}</td>
                          <td className="px-6 py-4">
                            {pay.status === 'SETTLED' ? <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 size={12}/> SETTLED</span> :
                             pay.status === 'FAILED' ? <span className="text-rose-400 flex items-center gap-1"><XCircle size={12}/> FAILED</span> :
                             <span className="text-amber-400 flex items-center gap-1"><Clock size={12}/> {pay.status}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* PAYMENTS ORCHESTRATION */}
            {activeTab === 'PAYMENTS' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Initiate Payment Form */}
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
                    <Send className="text-emerald-400" size={14} /> Initiate Payment
                  </h4>
                  
                  <div className="space-y-3 font-mono text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Network Rail</label>
                      <select 
                        value={newPaymentType}
                        onChange={e => setNewPaymentType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="ACH">ACH (Standard)</option>
                        <option value="WIRE">Wire Transfer</option>
                        <option value="RTP">Real-Time Payment (RTP)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Amount (USD)</label>
                      <input 
                        type="number"
                        placeholder="0.00"
                        value={newPaymentAmount}
                        onChange={e => setNewPaymentAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Destination Details</label>
                      <input 
                        type="text"
                        placeholder="Routing / Account or Name"
                        value={newPaymentDest}
                        onChange={e => setNewPaymentDest(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <button 
                      onClick={handleInitiatePayment}
                      disabled={submittingPayment}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase rounded-xl transition-all text-xs flex items-center justify-center gap-2 mt-4"
                    >
                      {submittingPayment ? <RefreshCw className="animate-spin" size={14} /> : <ShieldCheck size={14} />}
                      Authorize & Submit
                    </button>
                  </div>
                </div>

                {/* Payment Queue */}
                <div className="lg:col-span-2 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">Payment Queue & Status</h4>
                  <div className="space-y-3">
                    {payments.map(pay => (
                      <div key={pay.id} className="bg-slate-900/10 border border-slate-900 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg border ${
                            pay.status === 'SETTLED' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                            pay.status === 'FAILED' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                            'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          }`}>
                            <CreditCard size={18} />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-200">${pay.amount.toLocaleString()}</span>
                              <span className="text-[9px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-slate-400 font-mono">{pay.type}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">{pay.destination}</div>
                            {pay.reason && <div className="text-[10px] text-rose-400 font-mono mt-1">Reason: {pay.reason}</div>}
                          </div>
                        </div>
                        <div className="text-right flex flex-col items-end gap-1">
                          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${
                            pay.status === 'SETTLED' ? 'text-emerald-400' : pay.status === 'FAILED' ? 'text-rose-400' : 'text-amber-400'
                          }`}>{pay.status}</span>
                          <span className="text-[9px] text-slate-500 font-mono">{new Date(pay.scheduledFor).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {/* TREASURY CONNECTIVITY */}
            {activeTab === 'TREASURY' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="bg-slate-900/20 border border-slate-900 p-8 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                  <div className="relative">
                    <Activity size={48} className="text-emerald-400 opacity-20" />
                    <DollarSign size={24} className="text-emerald-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="space-y-2 max-w-lg">
                    <h3 className="text-lg font-bold text-slate-100">Treasury Cash Management Sync</h3>
                    <p className="text-xs text-slate-400 font-mono leading-relaxed">
                      Real-time synchronization between the Sovereign BITAS Accounting ledger and external Fiserv core banking systems. All settled payments automatically post to the general ledger.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl mt-8 text-left">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Unreconciled Transactions</div>
                      <div className="text-xl font-black text-white">0</div>
                      <div className="text-[9px] text-emerald-400 font-mono mt-1">100% Match Rate</div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Total Daily Cash Inflow</div>
                      <div className="text-xl font-black text-white">$145,800.00</div>
                      <div className="text-[9px] text-slate-500 font-mono mt-1">Sourced from Fiserv API</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI INSIGHTS */}
            {activeTab === 'AI_INSIGHTS' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {insights.map((insight) => (
                    <div key={insight.id} className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[9px] font-mono text-slate-400">
                            {insight.type}
                          </div>
                          <BrainCircuit size={16} className="text-emerald-400" />
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-mono">{insight.message}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-900">
                        <div className="text-[10px] text-emerald-400 font-bold uppercase mb-1">Recommendation</div>
                        <div className="text-[11px] text-slate-400 font-mono leading-relaxed">{insight.recommendation}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
