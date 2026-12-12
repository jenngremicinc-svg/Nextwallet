import React, { useState, useMemo } from 'react';
import { 
  Workflow, ArrowRightLeft, ShieldCheck, RefreshCw, Plus, 
  Trash2, AlertCircle, TrendingUp, ShieldAlert, Key, 
  CheckCircle2, PiggyBank, Briefcase, HeartPulse, Shield, 
  UserCheck, Phone, Check, ArrowDownRight, ArrowUpRight, Lock, Play
} from 'lucide-react';

export interface FidelityAccount {
  id: string;
  name: string;
  type: 'TRUST' | 'CORPORATE' | 'HEALTH' | 'ROTH';
  accountNumber: string;
  balance: number;
  currency: string;
  status: 'ACTIVE' | 'PENDING_RECON' | 'SUSPENDED';
}

export interface MoneyPipeline {
  id: string;
  name: string;
  sourceAccountId: string;
  targetAccountId: string;
  amount: number;
  frequency: 'ON_DEMAND' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  ruleType: 'PERCENT_SWEEP' | 'FIXED_THRESHOLD' | 'MAX_LIMIT_CONTRIBUTION';
  ruleValue: number; // e.g. 15% sweep, or $7,000 max limit
  isActive: boolean;
  lastExecuted: string | null;
}

interface FidelityMoneyFlowProps {
  addToast: (message: string) => void;
}

export function FidelityMoneyFlow({ addToast }: FidelityMoneyFlowProps) {
  // Default accounts specified by user: Revocable Living Trust, Corporate, Health, Roth
  const [accounts, setAccounts] = useState<FidelityAccount[]>([
    {
      id: 'fid-trust',
      name: 'Revocable Living Trust Account',
      type: 'TRUST',
      accountNumber: 'FID-TRST-8812',
      balance: 1450000.00,
      currency: 'USD',
      status: 'ACTIVE'
    },
    {
      id: 'fid-corp',
      name: 'Fidelity Corporate Brokerage',
      type: 'CORPORATE',
      accountNumber: 'FID-CORP-4402',
      balance: 852400.00,
      currency: 'USD',
      status: 'ACTIVE'
    },
    {
      id: 'fid-hsa',
      name: 'Fidelity Health Savings (HSA)',
      type: 'HEALTH',
      accountNumber: 'FID-HLTH-9901',
      balance: 24500.00,
      currency: 'USD',
      status: 'ACTIVE'
    },
    {
      id: 'fid-roth',
      name: 'Fidelity Roth IRA (Backdoor)',
      type: 'ROTH',
      accountNumber: 'FID-ROTH-0012',
      balance: 93800.00,
      currency: 'USD',
      status: 'ACTIVE'
    }
  ]);

  // Default money pipelines linking these accounts
  const [pipelines, setPipelines] = useState<MoneyPipeline[]>([
    {
      id: 'pipe-corp-trust',
      name: 'Corporate S-Corp Asset Sweep',
      sourceAccountId: 'fid-corp',
      targetAccountId: 'fid-trust',
      amount: 150000.00,
      frequency: 'MONTHLY',
      ruleType: 'PERCENT_SWEEP',
      ruleValue: 20, // Sweep 20% of corporate surplus to Trust
      isActive: true,
      lastExecuted: '2026-07-01 10:15'
    },
    {
      id: 'pipe-corp-roth',
      name: 'Backdoor Roth Conversion Pathway',
      sourceAccountId: 'fid-corp',
      targetAccountId: 'fid-roth',
      amount: 7000.00,
      frequency: 'ON_DEMAND',
      ruleType: 'MAX_LIMIT_CONTRIBUTION',
      ruleValue: 7000, // Maximum statutory Roth contribution
      isActive: true,
      lastExecuted: '2026-01-14 09:00'
    },
    {
      id: 'pipe-corp-hsa',
      name: 'HSA Maximum Funding Sweep',
      sourceAccountId: 'fid-corp',
      targetAccountId: 'fid-hsa',
      amount: 4150.00,
      frequency: 'MONTHLY',
      ruleType: 'FIXED_THRESHOLD',
      ruleValue: 4150, // HSA IRS limit sweep
      isActive: true,
      lastExecuted: '2026-06-15 14:30'
    },
    {
      id: 'pipe-trust-hsa',
      name: 'Emergency Trust Health Override',
      sourceAccountId: 'fid-trust',
      targetAccountId: 'fid-hsa',
      amount: 15000.00,
      frequency: 'ON_DEMAND',
      ruleType: 'FIXED_THRESHOLD',
      ruleValue: 15000,
      isActive: false,
      lastExecuted: null
    }
  ]);

  // Pipeline form state
  const [isAddingPipeline, setIsAddingPipeline] = useState(false);
  const [newPipeName, setNewPipeName] = useState('');
  const [newPipeSource, setNewPipeSource] = useState('fid-corp');
  const [newPipeTarget, setNewPipeTarget] = useState('fid-trust');
  const [newPipeAmount, setNewPipeAmount] = useState('5000');
  const [newPipeFreq, setNewPipeFreq] = useState<'ON_DEMAND' | 'DAILY' | 'WEEKLY' | 'MONTHLY'>('MONTHLY');
  const [newPipeRule, setNewPipeRule] = useState<'PERCENT_SWEEP' | 'FIXED_THRESHOLD' | 'MAX_LIMIT_CONTRIBUTION'>('FIXED_THRESHOLD');
  const [newPipeRuleValue, setNewPipeRuleValue] = useState('5000');

  // Triggering visual money transfer state
  const [executingPipeline, setExecutingPipeline] = useState<MoneyPipeline | null>(null);
  const [animationStep, setAnimationStep] = useState<number>(0); // 0 = Idle, 1 = Connecting, 2 = Authenticating, 3 = Verifying CAF (if >1000), 4 = Settling, 5 = Completed

  // Compliance CAF Verification modal inside the pipeline execution
  const [agentNumber, setAgentNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isVerifyingState, setIsVerifyingState] = useState(false);
  const [verificationError, setVerificationError] = useState('');

  // Helper icons for account type
  const getAccountIcon = (type: 'TRUST' | 'CORPORATE' | 'HEALTH' | 'ROTH') => {
    switch (type) {
      case 'TRUST':
        return <Shield className="text-emerald-400" size={20} />;
      case 'CORPORATE':
        return <Briefcase className="text-cyan-400" size={20} />;
      case 'HEALTH':
        return <HeartPulse className="text-rose-400" size={20} />;
      case 'ROTH':
        return <PiggyBank className="text-indigo-400" size={20} />;
    }
  };

  const getAccountBadgeColor = (type: 'TRUST' | 'CORPORATE' | 'HEALTH' | 'ROTH') => {
    switch (type) {
      case 'TRUST': return 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20';
      case 'CORPORATE': return 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/20';
      case 'HEALTH': return 'bg-rose-950/50 text-rose-400 border border-rose-500/20';
      case 'ROTH': return 'bg-indigo-950/50 text-indigo-400 border border-indigo-500/20';
    }
  };

  // Add a new pipeline
  const handleAddPipeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPipeName.trim()) {
      addToast("Pipeline name is required");
      return;
    }
    if (newPipeSource === newPipeTarget) {
      addToast("Source and Target accounts must be different");
      return;
    }

    const newPipe: MoneyPipeline = {
      id: 'pipe-' + Math.random().toString(36).substring(2, 9),
      name: newPipeName.trim(),
      sourceAccountId: newPipeSource,
      targetAccountId: newPipeTarget,
      amount: parseFloat(newPipeAmount) || 0,
      frequency: newPipeFreq,
      ruleType: newPipeRule,
      ruleValue: parseFloat(newPipeRuleValue) || 0,
      isActive: true,
      lastExecuted: null
    };

    setPipelines(prev => [...prev, newPipe]);
    setIsAddingPipeline(false);
    setNewPipeName('');
    addToast(`Pipeline "${newPipe.name}" initialized successfully.`);
  };

  // Toggle active status of a pipeline
  const togglePipeline = (id: string) => {
    setPipelines(prev => prev.map(p => {
      if (p.id === id) {
        const nextState = !p.isActive;
        addToast(`Pipeline "${p.name}" has been ${nextState ? 'enabled' : 'disabled'}.`);
        return { ...p, isActive: nextState };
      }
      return p;
    }));
  };

  // Delete a pipeline
  const deletePipeline = (id: string) => {
    setPipelines(prev => prev.filter(p => p.id !== id));
    addToast("Pipeline routing rule removed.");
  };

  // Launch pipeline transfer execution
  const startPipelineExecution = (pipe: MoneyPipeline) => {
    setExecutingPipeline(pipe);
    setAnimationStep(1); // Connecting node pipelines...
    
    // Step 1: Connecting (2 seconds)
    setTimeout(() => {
      setAnimationStep(2); // Secure gateway authentication...
      
      // Step 2: Authentication (1.5 seconds)
      setTimeout(() => {
        // If amount > 1000, we trigger CAF compliance verification step
        if (pipe.amount > 1000) {
          setAnimationStep(3); // Waiting for IRS CAF Verification
          setAgentNumber('');
          setPhoneNumber('');
          setVerificationError('');
        } else {
          executeDirectSettlement(pipe);
        }
      }, 1500);
    }, 2000);
  };

  // Skip verification and settle directly
  const executeDirectSettlement = (pipe: MoneyPipeline) => {
    setAnimationStep(4); // Transfer settling...
    
    setTimeout(() => {
      // Adjust balances
      setAccounts(prevAccs => prevAccs.map(acc => {
        if (acc.id === pipe.sourceAccountId) {
          return { ...acc, balance: acc.balance - pipe.amount };
        }
        if (acc.id === pipe.targetAccountId) {
          return { ...acc, balance: acc.balance + pipe.amount };
        }
        return acc;
      }));

      // Update pipeline history
      setPipelines(prevPipes => prevPipes.map(p => {
        if (p.id === pipe.id) {
          return { ...p, lastExecuted: new Date().toISOString().replace('T', ' ').substring(0, 16) };
        }
        return p;
      }));

      setAnimationStep(5); // Completed successfully
      addToast(`🔒 PIPELINE EXECUTED: $${pipe.amount.toLocaleString()} moved from ${getAccountName(pipe.sourceAccountId)} to ${getAccountName(pipe.targetAccountId)}.`);

      // Push a live movement event into our server stream too!
      fetch("/api/treasury/live-movements/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: pipe.amount,
          direction: "OUTGOING", // outgoing from source
          institution: "Fidelity Investments",
          token: "TKN-FID-" + Math.floor(1000 + Math.random() * 9000),
          network: "PLAID_SYNC",
          status: "SETTLED"
        })
      }).catch(err => console.error("Could not sync live movement:", err));

    }, 2000);
  };

  // Handle IRS CAF / MFA submitted inside modal
  const handleModalVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentNumber.trim()) {
      setVerificationError("IRS CAF Agent Number is required");
      return;
    }
    if (!phoneNumber.trim()) {
      setVerificationError("Authorized phone number is required");
      return;
    }

    setIsVerifyingState(true);
    setVerificationError('');

    // Simulate multi-factor compliance verification
    setTimeout(() => {
      setIsVerifyingState(false);
      if (executingPipeline) {
        addToast(`🔒 IRS CAF Clearance Approved for Agent ${agentNumber}. Routing payment...`);
        executeDirectSettlement(executingPipeline);
      }
    }, 1500);
  };

  // Helper name mapping
  const getAccountName = (id: string) => {
    const acc = accounts.find(a => a.id === id);
    return acc ? acc.name : "Unknown Account";
  };

  const getAccountBalance = (id: string) => {
    const acc = accounts.find(a => a.id === id);
    return acc ? acc.balance : 0;
  };

  return (
    <div className="space-y-8">
      {/* Overview Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#090d1a] border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-cyan-500/10 rounded-xl border border-cyan-500/20">
              <Workflow className="text-cyan-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">
                Fidelity Asset Pipeline & Money Flows
              </h2>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-mono">
                Multisegment Capital Routing Hub (Trust, Corporate, HSA, Roth)
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mt-2 max-w-2xl">
            Simulate and trigger secure liquidity distribution sweeps across your asset categories.
            Payments over $1,000 auto-trigger multi-factor validation via IRS CAF Agent Clearance protocol.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingPipeline(true)}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus size={14} /> Create New Pipeline
          </button>
        </div>
      </div>

      {/* Interactive visual pipeline map */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Visual Pipeline Topology Graph */}
        <div className="xl:col-span-8 bg-[#0d1324] border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[460px]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.02),transparent)]" />
          
          <div className="relative z-10 flex items-center justify-between border-b border-slate-800 pb-4">
            <span className="text-xs font-black text-slate-300 uppercase tracking-wider">
              Asset Topology & Routing Rules
            </span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Fidelity SEC-Link Active
              </span>
            </div>
          </div>

          {/* Interactive Topology Graph */}
          <div className="my-8 relative min-h-[250px] grid grid-cols-2 md:grid-cols-4 gap-4 items-center justify-center">
            
            {/* Source - Corporate Node */}
            {accounts.map((acc) => {
              const activeSourcePipes = pipelines.filter(p => p.sourceAccountId === acc.id && p.isActive);
              const activeTargetPipes = pipelines.filter(p => p.targetAccountId === acc.id && p.isActive);
              
              const isExecutingSource = executingPipeline?.sourceAccountId === acc.id;
              const isExecutingTarget = executingPipeline?.targetAccountId === acc.id;

              return (
                <div 
                  key={acc.id}
                  className={`p-4 bg-[#090d1a] rounded-2xl border transition-all relative flex flex-col justify-between min-h-[140px] text-xs ${
                    isExecutingSource ? 'border-amber-500 shadow-md shadow-amber-500/10 scale-105' :
                    isExecutingTarget ? 'border-cyan-500 shadow-md shadow-cyan-500/10 scale-105' :
                    'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-1.5 bg-slate-950 rounded-lg border border-slate-800">
                      {getAccountIcon(acc.type)}
                    </div>
                    <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${getAccountBadgeColor(acc.type)}`}>
                      {acc.type}
                    </span>
                  </div>

                  <div className="mt-3">
                    <p className="text-[10px] text-slate-400 font-bold line-clamp-1">{acc.name}</p>
                    <p className="text-[14px] font-mono font-black text-white mt-1">
                      ${acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[8px] font-mono text-slate-500">
                    <span>{acc.accountNumber}</span>
                    <span className="text-emerald-500 font-bold">● {acc.status}</span>
                  </div>

                  {/* Flow routing dynamic dots */}
                  {activeSourcePipes.length > 0 && (
                    <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    </div>
                  )}
                </div>
              );
            })}

          </div>

          {/* Active Flow Execution Process Status */}
          <div className="mt-auto pt-4 border-t border-slate-800 bg-slate-950/40 p-4 rounded-2xl">
            {executingPipeline ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5 animate-pulse">
                    <RefreshCw size={12} className="animate-spin" />
                    Executing Pipeline: {executingPipeline.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Routing ${executingPipeline.amount.toLocaleString()} ({executingPipeline.frequency})
                  </span>
                </div>

                {/* Progress bar state indicator */}
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden relative">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-cyan-400 h-full transition-all duration-500"
                    style={{ 
                      width: `${
                        animationStep === 1 ? 20 :
                        animationStep === 2 ? 45 :
                        animationStep === 3 ? 60 :
                        animationStep === 4 ? 85 :
                        animationStep === 5 ? 100 : 0
                      }%` 
                    }}
                  />
                </div>

                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                  <span className={animationStep >= 1 ? 'text-cyan-400 font-bold' : ''}>1. Linking Nodes</span>
                  <span className={animationStep >= 2 ? 'text-cyan-400 font-bold' : ''}>2. SEC Authenticate</span>
                  <span className={animationStep >= 3 ? 'text-amber-400 font-bold animate-pulse' : animationStep >= 4 ? 'text-cyan-400 font-bold' : ''}>3. CAF Check</span>
                  <span className={animationStep >= 4 ? 'text-cyan-400 font-bold' : ''}>4. Settlement</span>
                  <span className={animationStep >= 5 ? 'text-emerald-400 font-bold' : ''}>5. Cleared</span>
                </div>

                {/* Specific feedback depending on execution phase */}
                {animationStep === 3 && (
                  <div className="mt-2 p-3 bg-amber-950/40 border border-amber-500/20 rounded-xl space-y-3">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                      <Lock size={12} /> Dual-Factor Compliance Hold
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Transaction amount (${executingPipeline.amount.toLocaleString()}) exceeds compliance thresholds. 
                      You must enter your authorized IRS CAF Agent number and verified phone number to release funding.
                    </p>

                    {/* Compact compliance authorization forms */}
                    <form onSubmit={handleModalVerifySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">CAF Agent Number</span>
                        <input
                          type="text"
                          required
                          value={agentNumber}
                          onChange={(e) => setAgentNumber(e.target.value)}
                          placeholder="e.g. CAF-8842-11"
                          className="w-full bg-slate-950 text-xs text-white px-2.5 py-1.5 rounded-lg border border-slate-800 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Authorized Callback Phone</span>
                        <input
                          type="tel"
                          required
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="e.g. +1 (555) 019-2834"
                          className="w-full bg-slate-950 text-xs text-white px-2.5 py-1.5 rounded-lg border border-slate-800 font-mono"
                        />
                      </div>
                      
                      {verificationError && (
                        <p className="col-span-full text-[9px] text-rose-400 font-semibold">{verificationError}</p>
                      )}

                      <div className="col-span-full flex gap-2 justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setExecutingPipeline(null);
                            setAnimationStep(0);
                            addToast("Pipeline execution aborted by user.");
                          }}
                          className="px-3 py-1.5 bg-slate-900 text-slate-400 text-[10px] font-bold uppercase rounded-lg hover:text-white transition-all"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isVerifyingState}
                          className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black uppercase rounded-lg transition-all flex items-center gap-1.5"
                        >
                          {isVerifyingState ? <RefreshCw size={10} className="animate-spin" /> : <ShieldCheck size={11} />}
                          Authorize Release
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {animationStep === 5 && (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => {
                        setExecutingPipeline(null);
                        setAnimationStep(0);
                      }}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all"
                    >
                      Clear Execution Log
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-500 text-xs font-semibold py-2">
                No active pipeline transfer running. Click "Run" on any active pipeline routing to trigger.
              </div>
            )}
          </div>

        </div>

        {/* Existing Pipeline Rules and Actions */}
        <div className="xl:col-span-4 bg-[#0d1324] border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">
              Asset Pipelines
            </h3>
            <span className="text-[10px] font-mono bg-slate-950 text-cyan-400 px-2 py-0.5 rounded border border-slate-850">
              {pipelines.length} CONFIGURED
            </span>
          </div>

          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {pipelines.map((pipe) => {
              const isPipeActive = pipe.isActive;
              const sourceAcc = accounts.find(a => a.id === pipe.sourceAccountId);
              const targetAcc = accounts.find(a => a.id === pipe.targetAccountId);

              return (
                <div 
                  key={pipe.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 bg-[#090d1a] ${
                    isPipeActive ? 'border-slate-800/80' : 'border-slate-850/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-200 line-clamp-1">{pipe.name}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => togglePipeline(pipe.id)}
                        className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                          isPipeActive 
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10 hover:bg-emerald-900/60' 
                            : 'bg-slate-950 text-slate-500 border border-slate-850 hover:bg-slate-900'
                        }`}
                      >
                        {isPipeActive ? "ACTIVE" : "PAUSED"}
                      </button>
                      <button
                        onClick={() => deletePipeline(pipe.id)}
                        className="p-1 hover:bg-slate-900 rounded text-slate-500 hover:text-rose-400 transition-colors"
                        title="Delete pipeline rule"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Flow details path */}
                  <div className="flex items-center justify-between text-[10px] bg-[#04060c] p-2.5 rounded-xl border border-slate-850">
                    <div className="flex flex-col">
                      <span className="text-slate-500 font-bold uppercase tracking-widest text-[8px]">From</span>
                      <span className="font-semibold text-slate-300 truncate max-w-[95px]">{sourceAcc?.name}</span>
                    </div>
                    <ArrowRightLeft size={12} className="text-cyan-400" />
                    <div className="flex flex-col text-right">
                      <span className="text-slate-500 font-bold uppercase tracking-widest text-[8px]">To</span>
                      <span className="font-semibold text-slate-300 truncate max-w-[95px]">{targetAcc?.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black">Rule Structure</span>
                      <span className="text-[10px] text-slate-300 font-mono font-bold">
                        {pipe.ruleType === 'PERCENT_SWEEP' ? `Sweep ${pipe.ruleValue}% Surplus` : 
                         pipe.ruleType === 'MAX_LIMIT_CONTRIBUTION' ? `IRS Cap Limit: $${pipe.ruleValue.toLocaleString()}` :
                         `Sweep to threshold: $${pipe.ruleValue.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black block">Execution Target</span>
                      <span className="text-xs font-mono font-black text-cyan-400">${pipe.amount.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Manual Run trigger button */}
                  {isPipeActive && (
                    <button
                      onClick={() => startPipelineExecution(pipe)}
                      disabled={!!executingPipeline}
                      className="w-full py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-[10px] text-cyan-400 font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Play size={10} className="fill-cyan-400 text-cyan-400" /> Execute Sweep Trigger
                    </button>
                  )}

                  {pipe.lastExecuted && (
                    <div className="text-[8px] text-slate-500 font-mono text-center pt-1 border-t border-slate-850">
                      Last pipeline synchronization: {pipe.lastExecuted}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Interactive modal for creating a new pipeline rule */}
      {isAddingPipeline && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-[#0b0f19] border border-slate-800 max-w-lg w-full rounded-3xl p-6 shadow-2xl relative space-y-5">
            <button 
              onClick={() => setIsAddingPipeline(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded-lg transition-colors"
            >
              <Trash2 size={18} className="rotate-45" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/10 rounded-xl border border-cyan-500/20">
                <Workflow className="text-cyan-400" size={24} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider">Configure Liquidity Pipeline</h4>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest">Add automated sweep & distribution routing logic</p>
              </div>
            </div>

            <form onSubmit={handleAddPipeline} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Pipeline Name / Description
                </label>
                <input
                  type="text"
                  required
                  value={newPipeName}
                  onChange={(e) => setNewPipeName(e.target.value)}
                  placeholder="e.g. S-Corp profit sweep to Roth backdoor"
                  className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Source Funding Account
                  </label>
                  <select
                    value={newPipeSource}
                    onChange={(e) => setNewPipeSource(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name} (${acc.balance.toLocaleString()})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Destination Target Account
                  </label>
                  <select
                    value={newPipeTarget}
                    onChange={(e) => setNewPipeTarget(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name} (${acc.balance.toLocaleString()})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPipeAmount}
                    onChange={(e) => setNewPipeAmount(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Execution Trigger
                  </label>
                  <select
                    value={newPipeFreq}
                    onChange={(e) => setNewPipeFreq(e.target.value as any)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                  >
                    <option value="ON_DEMAND">Manual Trigger</option>
                    <option value="DAILY">Daily Automatic</option>
                    <option value="WEEKLY">Weekly Sweep</option>
                    <option value="MONTHLY">Monthly Sweep</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Fiduciary Rule Type
                  </label>
                  <select
                    value={newPipeRule}
                    onChange={(e) => setNewPipeRule(e.target.value as any)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                  >
                    <option value="FIXED_THRESHOLD">Fixed Distribution</option>
                    <option value="PERCENT_SWEEP">Percentage Sweep</option>
                    <option value="MAX_LIMIT_CONTRIBUTION">Max Statutory Limit Cap</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Rule Trigger Parameter (Threshold / Limit Amount)
                </label>
                <input
                  type="number"
                  required
                  value={newPipeRuleValue}
                  onChange={(e) => setNewPipeRuleValue(e.target.value)}
                  className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                />
              </div>

              <div className="pt-2 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddingPipeline(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl font-bold uppercase transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-black uppercase tracking-widest transition-all"
                >
                  Enable Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
