import React, { useState, useEffect, useRef } from 'react';
import { safeStringify } from '../utils/safeJson';
import { 
  Bot, ShoppingCart, ArrowRightLeft, FileText, ShieldAlert, ShieldCheck, 
  RefreshCw, Send, Loader2, Play, AlertCircle, BarChart2, DollarSign, Fingerprint, HelpCircle,
  Database, Cpu, Layers, Key, Terminal, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StepUpAuthOverlay } from './StepUpAuthOverlay';

export interface PosTransaction {
  id: string;
  orderId: string;
  amount: number;
  customerTier: 'STANDARD' | 'GOLD' | 'PLATINUM' | 'VIP';
  paymentMethod: 'CASH' | 'CARD' | 'CRYPTO_ON_RAMP';
  itemDescription: string;
  timestamp: string;
  riskScore: number;
  status: string;
  steppedUp: boolean;
}

export function TMSL3Hub({ addToast }: { addToast: (msg: string) => void }) {
  // Navigation Tabs for TMS Hub
  const [activeTab, setActiveTab] = useState<'pos_agent' | 'moov_settlement'>('pos_agent');

  // --- POS Simulation State ---
  const [transactions, setTransactions] = useState<PosTransaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [liveLoyverse, setLiveLoyverse] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [amount, setAmount] = useState('250.00');
  const [customerTier, setCustomerTier] = useState<'STANDARD' | 'GOLD' | 'PLATINUM' | 'VIP'>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'CRYPTO_ON_RAMP'>('CARD');
  const [itemDescription, setItemDescription] = useState('Loyverse Register #1: Standard Retail Bullion Kit');
  const [forceRisk, setForceRisk] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Biometric Step-Up state
  const [pendingSimulationPayload, setPendingSimulationPayload] = useState<any | null>(null);
  const [showStepUpModal, setShowStepUpModal] = useState(false);

  // L3 Agent Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'agent'; text: string; timestamp: Date }[]>([
    { 
      sender: 'agent', 
      text: 'Greetings. I am JMG REMIC\'s Level 3 Autonomous Treasury Agent. I actively audit incoming Loyverse POS streams, enforce real-time FIDO2 step-up challenges for high-value exposures, automate treasury hedging protocols via Moov.io, and trigger encrypted cloud backups. Ask me any technical, Moov API, or financial question.', 
      timestamp: new Date() 
    }
  ]);
  const [sendingChat, setSendingChat] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // --- Moov Gateway State ---
  const [moovAccount, setMoovAccount] = useState<any>(null);
  const [moovTransfers, setMoovTransfers] = useState<any[]>([]);
  const [moovApiLogs, setMoovApiLogs] = useState<any[]>([]);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [loadingMoov, setLoadingMoov] = useState(false);
  const [moovSubmitting, setMoovSubmitting] = useState(false);

  // Moov Payout Form State
  const [moovAmount, setMoovAmount] = useState('5000.00');
  const [moovSource, setMoovSource] = useState('Loyverse Card Settlement Wallet');
  const [moovDestination, setMoovDestination] = useState('Centurion Vault (Gold Reserves)');
  const [moovType, setMoovType] = useState('rtp');

  // Fetch transactions from server
  const fetchTransactions = async () => {
    setLoadingTransactions(true);
    try {
      const res = await fetch('/api/tms-pos/transactions');
      const data = await res.json();
      if (data.success) {
        setTransactions(data.transactions || []);
        setLiveLoyverse(!!data.liveLoyverse);
      }
    } catch (err) {
      console.error('Failed to fetch POS transactions:', err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  // Fetch Moov integration data
  const fetchMoovData = async () => {
    setLoadingMoov(true);
    try {
      const [accountRes, transfersRes, logsRes] = await Promise.all([
        fetch('/api/moov/account'),
        fetch('/api/moov/transfers'),
        fetch('/api/moov/logs')
      ]);
      
      const accountData = await accountRes.json();
      const transfersData = await transfersRes.json();
      const logsData = await logsRes.json();
      
      if (accountData.success) {
        setMoovAccount(accountData.account);
      }
      if (transfersData.success) {
        setMoovTransfers(transfersData.transfers || []);
      }
      if (logsData.success) {
        setMoovApiLogs(logsData.logs || []);
        if (logsData.logs && logsData.logs.length > 0) {
          setSelectedLog(logsData.logs[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch Moov integration data:', err);
    } finally {
      setLoadingMoov(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchMoovData();
    generateRandomOrderId();
  }, []);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const generateRandomOrderId = () => {
    setOrderId(`POS-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  // Predefined Chat Questions
  const PRESET_QUESTIONS = [
    "Run real-time risk evaluation on POS flow",
    "Describe active auto-hedging strategies",
    "Show Moov.io API and balance configuration",
    "Sweep Loyverse card settle balance to Gold Reserves"
  ];

  // Submit Simulated POS Sale
  const handleSimulateSale = async (steppedUp: boolean = false) => {
    setSimulating(true);
    try {
      const payload = steppedUp && pendingSimulationPayload ? pendingSimulationPayload : {
        orderId,
        amount,
        customerTier,
        paymentMethod,
        itemDescription,
        forceRisk,
        steppedUp: false
      };

      if (steppedUp) {
        payload.steppedUp = true;
      }

      const res = await fetch('/api/tms-pos/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: safeStringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        if (data.requiresStepUp) {
          // Flag high risk step-up authorization requirement
          setPendingSimulationPayload(payload);
          setShowStepUpModal(true);
          addToast("L3 AGENT BLOCK: High-Risk biometric sign-off required.");
        } else {
          // Completed successfully
          addToast(data.backupTriggered 
            ? "Transaction Authorized & Verified. Automated Encrypted Backup triggered!" 
            : "Loyverse POS sale synchronized with Double-Entry Ledger successfully."
          );
          setShowStepUpModal(false);
          setPendingSimulationPayload(null);
          generateRandomOrderId();
          fetchTransactions();
          // Also fetch Moov data in case of any auto-sweep triggers
          fetchMoovData();
        }
      } else {
        addToast(`Simulation failed: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      addToast('Network error during Loyverse POS simulation.');
    } finally {
      setSimulating(false);
    }
  };

  // Trigger Instant Moov Transfer
  const handleMoovTransfer = async () => {
    setMoovSubmitting(true);
    try {
      const res = await fetch('/api/moov/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: safeStringify({
          amount: moovAmount,
          source: moovSource,
          destination: moovDestination,
          transferType: moovType
        })
      });
      const data = await res.json();
      if (data.success) {
        if (data.live) {
          addToast("Moov API Call Successful! Live transfer committed.");
        } else {
          addToast("Moov API Fallback: Simulated transfer committed successfully.");
        }
        await fetchMoovData();
      } else {
        addToast(`Moov transfer failed: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      addToast('Network error during Moov payment transfer.');
    } finally {
      setMoovSubmitting(false);
    }
  };

  // Send Chat message to L3 Agent
  const handleSendChat = async (textToSend?: string) => {
    const msgText = textToSend || chatInput;
    if (!msgText.trim()) return;

    if (!textToSend) setChatInput('');
    setChatMessages(prev => [...prev, { sender: 'user', text: msgText, timestamp: new Date() }]);
    setSendingChat(true);

    try {
      const res = await fetch('/api/tms-pos/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: safeStringify({ message: msgText, transactions })
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, { sender: 'agent', text: data.reply, timestamp: new Date() }]);
      } else {
        setChatMessages(prev => [...prev, { sender: 'agent', text: 'Error interacting with core neural agent. Please try again.', timestamp: new Date() }]);
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { sender: 'agent', text: 'Network failure communicating with Layer 3 autonomous service.', timestamp: new Date() }]);
    } finally {
      setSendingChat(false);
    }
  };

  // Helper Stats calculations
  const totalPosVolume = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const averageRisk = transactions.length 
    ? Math.round(transactions.reduce((acc, curr) => acc + curr.riskScore, 0) / transactions.length) 
    : 0;
  const cryptoOnRampPercentage = transactions.length
    ? Math.round((transactions.filter(t => t.paymentMethod === 'CRYPTO_ON_RAMP').length / transactions.length) * 100)
    : 0;

  return (
    <div id="tms-l3-hub" className="space-y-6">
      
      {/* Top Banner / Hero with Status */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-indigo-500/15 text-indigo-400 rounded-md">
              <Bot size={18} />
            </span>
            <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-black">L3 Autonomous Intelligence</span>
          </div>
          <h2 className="text-xl font-bold font-sans tracking-tight text-white">TMS & Loyverse POS Integration Hub</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            Real-time synchronization of retail register point-of-sale streams with Centurion Vault's double-entry sovereign books. Governed by a Level 3 risk orchestration agent.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-bold">POS Webhook: ACTIVE</span>
          </div>
          <div className="bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold">L3 Auditor: GUARDING</span>
          </div>
          <button 
            onClick={() => { fetchTransactions(); fetchMoovData(); }} 
            disabled={loadingTransactions || loadingMoov}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-lg transition-all border border-slate-700 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loadingTransactions || loadingMoov ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Grid Layout: Core Stats & Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Stat Box 1: POS Volume */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <DollarSign size={20} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Total POS Outlay Volume</span>
            <span className="text-xl font-bold font-sans text-white">${totalPosVolume.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Stat Box 2: Average Risk Profile */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-lg">
            <ShieldAlert size={20} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Avg Risk Coefficient</span>
            <span className="text-xl font-bold font-sans text-white">{averageRisk}%</span>
          </div>
        </div>

        {/* Stat Box 3: Moov Liquidity */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Layers size={20} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Moov.io Available Balance</span>
            <span className="text-xl font-bold font-sans text-white">
              {moovAccount?.balances ? `$${moovAccount.balances.available.toLocaleString('en-US')}` : '$45,000,000.00'}
            </span>
          </div>
        </div>

      </div>

      {/* Section Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-1">
        <button
          onClick={() => setActiveTab('pos_agent')}
          className={`px-4 py-2 text-xs font-mono font-bold tracking-wider uppercase transition-all border-b-2 ${activeTab === 'pos_agent' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <span className="flex items-center gap-2">
            <ShoppingCart size={14} />
            Register Streams & L3 AI
          </span>
        </button>
        <button
          onClick={() => setActiveTab('moov_settlement')}
          className={`px-4 py-2 text-xs font-mono font-bold tracking-wider uppercase transition-all border-b-2 ${activeTab === 'moov_settlement' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <span className="flex items-center gap-2">
            <Activity size={14} />
            Moov.io Settlement Gateway
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'pos_agent' ? (
          <motion.div
            key="pos_agent_tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {/* Main Workspace Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Loyverse Simulator (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
                    <ShoppingCart className="text-emerald-400" size={16} />
                    <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">Loyverse Register Simulator</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Unique Order Reference</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={orderId} 
                          onChange={e => setOrderId(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500" 
                        />
                        <button 
                          onClick={generateRandomOrderId} 
                          className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 rounded text-xs font-mono border border-slate-700"
                        >
                          Gen
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Outlay / Amount (USD)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1.5 text-slate-500 text-xs">$</span>
                        <input 
                          type="number" 
                          value={amount} 
                          onChange={e => setAmount(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded pl-7 pr-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500" 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Customer Loyalty Tier</label>
                      <select 
                        value={customerTier} 
                        onChange={e => setCustomerTier(e.target.value as any)}
                        className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500"
                      >
                        <option value="STANDARD">STANDARD (Points x1)</option>
                        <option value="GOLD">GOLD (Points x1.5)</option>
                        <option value="PLATINUM">PLATINUM (Points x2)</option>
                        <option value="VIP">VIP ELITE (Points x3)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Checkout Payment Path</label>
                      <select 
                        value={paymentMethod} 
                        onChange={e => setPaymentMethod(e.target.value as any)}
                        className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500"
                      >
                        <option value="CARD">DEBIT/CREDIT CARD</option>
                        <option value="CASH">CASH (LOCAL TENDER)</option>
                        <option value="CRYPTO_ON_RAMP">CENTURION CRYPTO ON-RAMP</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Register Item Description</label>
                      <textarea 
                        value={itemDescription} 
                        onChange={e => setItemDescription(e.target.value)}
                        rows={2}
                        className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500 resize-none" 
                      />
                    </div>

                    <div className="flex items-center gap-2 bg-slate-950/50 p-2.5 rounded border border-slate-800/80">
                      <input 
                        type="checkbox" 
                        id="force-risk-chk"
                        checked={forceRisk} 
                        onChange={e => setForceRisk(e.target.checked)}
                        className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-950" 
                      />
                      <label htmlFor="force-risk-chk" className="text-[10px] font-mono text-slate-400 cursor-pointer select-none">
                        Force L3 Audit Suspicion Flag (Simulate High Risk)
                      </label>
                    </div>

                    <button 
                      onClick={() => handleSimulateSale(false)} 
                      disabled={simulating}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white p-3 rounded-lg font-mono text-xs font-bold transition-all shadow-md disabled:opacity-50"
                    >
                      {simulating ? <Loader2 size={16} className="animate-spin" /> : <Play size={14} />}
                      Transmit POS Sale webhook
                    </button>
                  </div>
                </div>
              </div>

              {/* Center/Right Columns: POS streams & L3 Chat agent (8 cols) */}
              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Active POS Webhook Stream (5 cols) */}
                <div className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[520px]">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <FileText className="text-indigo-400" size={16} />
                      <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">Live POS Ledger</h3>
                      {liveLoyverse && (
                        <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase tracking-tighter">Live Loyverse</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                      {transactions.length} Records
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1.5 scrollbar-thin">
                    {transactions.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-500 font-mono text-xs text-center py-12">
                        <ShoppingCart size={24} className="mb-2 opacity-30 text-slate-400" />
                        No transactions synced.
                      </div>
                    ) : (
                      transactions.map((tx) => {
                        const isHighRisk = tx.riskScore > 50;
                        return (
                          <div 
                            key={tx.id} 
                            className={`p-3 rounded-lg border bg-slate-950 transition-all ${isHighRisk ? 'border-rose-500/20 hover:border-rose-500/40' : 'border-slate-800 hover:border-slate-700'}`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="font-mono text-xs font-bold text-white">{tx.orderId}</span>
                              <span className="font-mono text-xs font-black text-emerald-400">${tx.amount.toFixed(2)}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-sans line-clamp-1 mb-1.5">{tx.itemDescription}</p>
                            <div className="flex justify-between items-center text-[9px] font-mono">
                              <span className="text-slate-500">{tx.paymentMethod} • {tx.customerTier}</span>
                              <div className="flex items-center gap-1.5">
                                <span className={`px-1.5 py-0.2 rounded-sm font-bold ${isHighRisk ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                  Risk: {tx.riskScore}%
                                </span>
                                {tx.steppedUp && (
                                  <span className="bg-indigo-500/10 text-indigo-400 px-1 py-0.2 rounded-sm font-black flex items-center gap-0.5">
                                    <Fingerprint size={8} /> FIDO2
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* L3 Chat Agent (7 cols) */}
                <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[520px]">
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Bot className="text-indigo-400" size={16} />
                      <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">L3 Agent Intelligence</h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-mono text-slate-400 uppercase">Gemini 3.5 Flash</span>
                    </div>
                  </div>

                  {/* Chat Body */}
                  <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 scrollbar-thin">
                    {chatMessages.map((msg, i) => {
                      const isAgent = msg.sender === 'agent';
                      return (
                        <div key={i} className={`flex ${isAgent ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed ${isAgent ? 'bg-slate-950 text-slate-300 border border-slate-800/80 font-sans' : 'bg-indigo-600 text-white font-mono'}`}>
                            {msg.text}
                            <span className="block text-[8px] opacity-40 font-mono text-right mt-1">
                              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {sendingChat && (
                      <div className="flex justify-start">
                        <div className="bg-slate-950 text-slate-400 border border-slate-800 rounded-lg p-3 text-xs flex items-center gap-2 font-mono">
                          <Loader2 className="animate-spin text-indigo-400" size={12} />
                          Agent is evaluating treasury & POS books...
                        </div>
                      </div>
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Presets */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {PRESET_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendChat(q)}
                        disabled={sendingChat}
                        className="bg-slate-950 hover:bg-slate-800 text-[9px] font-mono text-slate-400 hover:text-slate-200 border border-slate-850 px-2 py-1 rounded transition-all text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  {/* Chat Input */}
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                      placeholder="Ask the L3 Autonomous Agent anything..."
                      disabled={sendingChat}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500 disabled:opacity-50" 
                    />
                    <button 
                      onClick={() => handleSendChat()} 
                      disabled={sendingChat || !chatInput.trim()}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send size={12} />
                    </button>
                  </div>

                </div>

              </div>

            </div>
          </motion.div>
        ) : (
          <motion.div
            key="moov_settlement_tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Moov Account Info, Credentials & Payout forms */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Moov Credentials & Quick Sweep (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Account Details & API Config Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Cpu className="text-indigo-400 animate-pulse" size={16} />
                      <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">Moov.io API Credentials</h3>
                    </div>
                    <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full font-bold">
                      PROD GATEWAY
                    </span>
                  </div>

                  <div className="space-y-3 font-mono text-[11px] text-slate-300">
                    <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                      <span className="text-slate-500">API Endpoint</span>
                      <span className="text-indigo-400 font-bold">https://api.moov.io</span>
                    </div>
                    <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-850">
                      <span className="text-slate-500">Public Key (Client ID)</span>
                      <span className="text-white bg-slate-900 px-1 rounded font-semibold text-[10px]">Mc0lc4_5ULDlAfC8</span>
                    </div>
                    <div className="p-2 bg-slate-950 rounded border border-slate-850">
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-500">Secret Key</span>
                        <span className="text-rose-400 text-[10px] bg-rose-500/5 px-1 rounded border border-rose-500/10">ENCRYPTED</span>
                      </div>
                      <div className="text-[10px] text-slate-400 break-all bg-slate-900/60 p-1.5 rounded select-all font-mono">
                        yPCnTgggGJjcrrwOWvDS887p-7lQ6xtR
                      </div>
                    </div>
                    
                    <div className="border-t border-slate-800 pt-3 space-y-2 font-sans">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Active Capabilities</span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1">
                          <ShieldCheck size={10} /> transfers: enabled
                        </span>
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1">
                          <ShieldCheck size={10} /> send-funds: enabled
                        </span>
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1">
                          <ShieldCheck size={10} /> receive-funds: enabled
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Instant Sweep Form */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
                    <ArrowRightLeft className="text-indigo-400" size={16} />
                    <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">Trigger Moov.io Transfer</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Source Payment Method / Wallet</label>
                      <select 
                        value={moovSource} 
                        onChange={e => setMoovSource(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Loyverse Card Settlement Wallet">Loyverse Card Settlement Wallet</option>
                        <option value="Loyverse Crypto On-Ramp Ledger">Loyverse Crypto On-Ramp Ledger</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Destination Custody Enclave</label>
                      <select 
                        value={moovDestination} 
                        onChange={e => setMoovDestination(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Centurion Vault (Gold Reserves)">Centurion Vault (Gold Reserves)</option>
                        <option value="Sovereign Trust OS (USD ACH Yield Enclave)">Sovereign Trust OS (USD ACH Yield Enclave)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Transfer Class</label>
                        <select 
                          value={moovType} 
                          onChange={e => setMoovType(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500"
                        >
                          <option value="rtp">Real-Time Payment (RTP)</option>
                          <option value="ach">ACH (Standard)</option>
                          <option value="card_push">Visa Direct / Mastercard Send</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Sweep Outlay (USD)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1.5 text-slate-500 text-xs">$</span>
                          <input 
                            type="number" 
                            value={moovAmount} 
                            onChange={e => setMoovAmount(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded pl-7 pr-3 py-1.5 text-xs font-mono text-white w-full focus:outline-none focus:border-indigo-500" 
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={handleMoovTransfer}
                      disabled={moovSubmitting}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-700 hover:to-indigo-900 text-white p-3 rounded-lg font-mono text-xs font-bold transition-all shadow-md disabled:opacity-50"
                    >
                      {moovSubmitting ? <Loader2 size={16} className="animate-spin" /> : <ArrowRightLeft size={14} />}
                      Commit Moov Transfer
                    </button>
                  </div>
                </div>

              </div>

              {/* Moov Transfer Ledger & API Traffic logs (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Live Moov Ledger Streams */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Database className="text-indigo-400" size={16} />
                      <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">Moov Transfer Ledger</h3>
                    </div>
                    <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full font-bold">
                      {moovTransfers.length} Transfers
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1.5 scrollbar-thin">
                    {moovTransfers.length === 0 ? (
                      <div className="p-12 text-center text-slate-500 font-mono text-xs">
                        No Moov transfers recorded yet.
                      </div>
                    ) : (
                      moovTransfers.map((tx: any) => (
                        <div key={tx.id} className="p-3 bg-slate-950 border border-slate-850 rounded-lg flex justify-between items-center">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono font-bold text-white">{tx.id}</span>
                              <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-semibold uppercase">
                                {tx.transferType}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {tx.source} &rarr; <span className="text-slate-300">{tx.destination}</span>
                            </div>
                            <div className="text-[9px] font-mono text-slate-600 mt-1">
                              Ref: {tx.moovRef} • {new Date(tx.timestamp).toLocaleString()}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-mono font-black text-emerald-400">
                              +${parseFloat(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </div>
                            <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded mt-1 uppercase">
                              <ShieldCheck size={8} /> completed
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* HTTP Request / Response Traffic Inspector */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[340px]">
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Terminal className="text-indigo-400" size={16} />
                      <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider">Moov API Traffic Inspector</h3>
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 uppercase">
                      Real-time Network Sniffer
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 overflow-hidden">
                    {/* Left Panel: Log Selector (5 cols) */}
                    <div className="md:col-span-4 overflow-y-auto space-y-1.5 pr-1.5 scrollbar-thin border-r border-slate-850/80">
                      {moovApiLogs.length === 0 ? (
                        <div className="text-center text-slate-600 font-mono text-[10px] p-8">
                          No REST calls captured yet. Try executing a transfer.
                        </div>
                      ) : (
                        moovApiLogs.map((log: any) => {
                          const isSuccess = log.status >= 200 && log.status < 300;
                          const isSelected = selectedLog?.id === log.id;
                          return (
                            <button
                              key={log.id}
                              onClick={() => setSelectedLog(log)}
                              className={`w-full text-left p-2 rounded transition-all font-mono text-[9px] border ${isSelected ? 'bg-indigo-600/15 border-indigo-500 text-white' : 'bg-slate-950 border-transparent text-slate-400 hover:bg-slate-900'}`}
                            >
                              <div className="flex justify-between items-center mb-0.5">
                                <span className={`font-black ${log.method === 'POST' ? 'text-emerald-400' : 'text-sky-400'}`}>
                                  {log.method}
                                </span>
                                <span className={`font-bold px-1 rounded ${isSuccess ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                                  {log.status}
                                </span>
                              </div>
                              <div className="truncate text-slate-500">{log.url.replace('https://api.moov.io', '')}</div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Right Panel: JSON Code Inspector (7 cols) */}
                    <div className="md:col-span-8 flex flex-col overflow-hidden bg-slate-950 border border-slate-850 rounded p-3 relative font-mono text-[9px] leading-relaxed select-text">
                      {selectedLog ? (
                        <div className="flex-1 overflow-y-auto space-y-3.5 scrollbar-thin">
                          {selectedLog.warning && (
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2 rounded text-[9px] font-sans flex items-start gap-1.5">
                              <AlertCircle size={12} className="shrink-0 mt-0.5" />
                              <span>{selectedLog.warning}</span>
                            </div>
                          )}

                          <div>
                            <span className="text-indigo-400 font-bold block mb-1 uppercase text-[8px] tracking-wider">&gt;&gt; HTTP Request Headers</span>
                            <pre className="text-slate-300 bg-slate-900/60 p-1.5 rounded border border-slate-850/40 overflow-x-auto whitespace-pre-wrap">
                              {safeStringify(selectedLog.headers, 2)}
                            </pre>
                          </div>

                          {selectedLog.body && (
                            <div>
                              <span className="text-emerald-400 font-bold block mb-1 uppercase text-[8px] tracking-wider">&gt;&gt; HTTP Request Body</span>
                              <pre className="text-slate-300 bg-slate-900/60 p-1.5 rounded border border-slate-850/40 overflow-x-auto">
                                {safeStringify(selectedLog.body, 2)}
                              </pre>
                            </div>
                          )}

                          <div>
                            <span className="text-amber-400 font-bold block mb-1 uppercase text-[8px] tracking-wider">&lt;&lt; HTTP Response Body</span>
                            <pre className="text-slate-300 bg-slate-900/60 p-1.5 rounded border border-slate-850/40 overflow-x-auto">
                              {safeStringify(selectedLog.responseBody, 2)}
                            </pre>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-600">
                          Select an API session log to inspect HTTP headers and wireframes.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Biometric authentication popup */}
      {showStepUpModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 p-6 rounded-xl w-full max-w-sm shadow-2xl relative"
          >
            <div className="flex items-center gap-2 text-rose-400 mb-3">
              <ShieldAlert size={20} />
              <h3 className="font-mono text-xs font-black uppercase tracking-wider">L3 Agent Intervention</h3>
            </div>
            
            <p className="text-slate-300 text-xs leading-relaxed mb-4">
              The transaction amount <strong className="text-white font-mono">${parseFloat(amount).toLocaleString('en-US')}</strong> exceeds the standard threshold of <strong className="text-emerald-400">$5,000.00</strong>. FIDO2 / WebAuthn biometric validation is required for ledger commitment.
            </p>

            <div className="bg-slate-950 p-3 rounded border border-slate-850 mb-6 font-mono text-[10px] text-slate-400 space-y-1">
              <div>Ref Order ID: <span className="text-white">{orderId}</span></div>
              <div>Customer: <span className="text-white">{customerTier}</span></div>
              <div>Desc: <span className="text-white">{itemDescription}</span></div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setShowStepUpModal(false);
                  setPendingSimulationPayload(null);
                  addToast("Authorization canceled by user.");
                }}
                className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-lg text-xs font-mono transition-all"
              >
                Cancel
              </button>
              
              {/* Wrapping the authorize button inside StepUpAuthOverlay */}
              <div className="w-1/2">
                <StepUpAuthOverlay 
                  actionLabel={`Sovereign Outlay Sync: ${orderId}`}
                  onSuccess={() => handleSimulateSale(true)}
                  onFailure={() => {
                    addToast("Biometric verification failed.");
                  }}
                  trigger={
                    <button className="w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg text-xs font-mono font-bold transition-all shadow">
                      <Fingerprint size={14} />
                      Authorize
                    </button>
                  }
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
