import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, Clock, Play, CheckCircle2, AlertTriangle, XCircle, 
  Settings, RefreshCw, Layers, Shield, DollarSign, PieChart,
  Repeat, FileText
} from 'lucide-react';
import { workflowService, WorkflowLog } from '../services/WorkflowService';

interface AutomationCenterProps {
  onTrigger: (type: string) => Promise<void>;
  logs: WorkflowLog[];
  isReconciliationScheduled?: boolean;
  onToggleReconciliationSchedule?: () => void;
}

const AutomationCenter: React.FC<AutomationCenterProps> = ({ 
  onTrigger, 
  logs, 
  isReconciliationScheduled = true, 
  onToggleReconciliationSchedule 
}) => {
  const [activeTab, setActiveTab] = useState<'workflows' | 'history'>('workflows');
  const [isRunning, setIsRunning] = useState<string | null>(null);

  const workflows = [
    { 
      id: 'payouts', 
      name: 'Batch Payout Automation', 
      desc: 'Automatic settlement of pending distributions across liquidity pools.',
      icon: <DollarSign className="w-4 h-4" />,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      period: 'Every 24h'
    },
    { 
      id: 'interest', 
      name: 'Interest Accrual Engine', 
      desc: 'Calculate and post daily interest for active debt instruments.',
      icon: <Repeat className="w-4 h-4" />,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      period: 'Every 15m'
    },
    { 
      id: 'dividends', 
      name: 'Dividend Distribution', 
      desc: 'Schedule unit-based payouts to verified preferred token holders.',
      icon: <PieChart className="w-4 h-4" />,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      period: 'Monthly'
    },
    { 
      id: 'pools', 
      name: 'Pool Rebalancing', 
      desc: 'Adjust capacity and risk weightings across multi-asset pools.',
      icon: <Layers className="w-4 h-4" />,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      period: 'Real-time'
    },
    { 
      id: 'cards', 
      name: 'Card Fleet Security', 
      desc: 'Automated velocity checks and hardware-ID verification batch.',
      icon: <Shield className="w-4 h-4" />,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10',
      period: 'Continuous'
    },
    {
      id: 'form1099sa',
      name: 'Form 1099-SA HSA Distributions',
      desc: 'Process & validate Health Savings Account (HSA) and Archer MSA payouts with penalty assessments.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      period: 'Annually'
    },
    {
      id: 'form1099s',
      name: 'Form 1099-S Real Estate Proceeds',
      desc: 'Automate reporting of gross proceeds and digital assets from real estate enclave closures.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      period: 'On Closing'
    },
    {
      id: 'form1099r',
      name: 'Form 1099-R Retirement Distributions',
      desc: 'Calculate taxable vs basis components for pensions, IRAs, and annuities transmittals.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10',
      period: 'Annually'
    },
    {
      id: 'form1099patr',
      name: 'Form 1099-PATR Co-op Payouts',
      desc: 'Compute taxable patronage dividends and per-unit retain allocations for cooperatives.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      period: 'Annually'
    },
    {
      id: 'form1099q',
      name: 'Form 1099-Q Education Savings',
      desc: 'Analyze and compile Coverdell ESA and QTP educational plan distributions.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      period: 'Annually'
    },
    {
      id: 'form1099oid',
      name: 'Form 1099-OID Original Issue Discount',
      desc: 'Calculate and report accrued phantom income amortization on Zero-Coupon Treasury STRIPS.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
      period: 'Annually'
    },
    {
      id: 'form1099misc',
      name: 'Form 1099-MISC Miscellaneous Hub',
      desc: 'Aggregate and submit nonemployee compensation, rents, royalties, and legal fees.',
      icon: <FileText className="w-4 h-4" />,
      color: 'text-pink-400',
      bg: 'bg-pink-500/10',
      period: 'Annually'
    },
    {
      id: 'form1096',
      name: 'Form 1096 Aggregate Summary',
      desc: 'Compile annual transmittal summaries and totals for all 1099 series informational filings.',
      icon: <Layers className="w-4 h-4" />,
      color: 'text-teal-400',
      bg: 'bg-teal-500/10',
      period: 'Annually'
    },
    {
      id: 'nexusreconciliation',
      name: 'Nexus Wire Ledger Reconciliation',
      desc: 'Automated ISO 20022/Fedwire transaction matching & compliance lock securing.',
      icon: <Shield className="w-4 h-4" />,
      color: 'text-sky-400',
      bg: 'bg-sky-500/10',
      period: 'Continuous'
    },
    {
      id: 'vault_reconciliation',
      name: 'Vault GS1 Reconciliation',
      desc: 'Verify serials, lock stamps, and metadata on physical gold & jewelry against global GS1 EPCIS registry.',
      icon: <Shield className="w-4 h-4" />,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10',
      period: 'Daily'
    }
  ];

  const handleRun = async (id: string) => {
    setIsRunning(id);
    await onTrigger(id);
    setTimeout(() => setIsRunning(null), 1000);
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/60 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white uppercase tracking-tight">Automation Center</h2>
            <p className="text-[10px] text-slate-500 font-mono">AUTONOMOUS WORKFLOWS • v2.4</p>
          </div>
        </div>
        <div className="flex gap-1 p-1 bg-slate-950 rounded-lg">
          <button 
            onClick={() => setActiveTab('workflows')}
            className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${activeTab === 'workflows' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            ACTIVE
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${activeTab === 'history' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            LOGS
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === 'workflows' ? (
            <motion.div 
              key="workflows"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 space-y-3"
            >
              {workflows.map((wf) => (
                <div key={wf.id} className="group p-4 bg-slate-950/40 border border-slate-800/50 rounded-xl hover:border-slate-700 hover:bg-slate-950/60 transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${wf.bg} ${wf.color} flex items-center justify-center shadow-inner`}>
                        {wf.icon}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">{wf.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Clock className="w-2.5 h-2.5 text-slate-500" />
                          <span className="text-[9px] font-mono text-slate-500 uppercase">{wf.period} SCHEDULE</span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRun(wf.id)}
                      disabled={isRunning !== null}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isRunning === wf.id 
                          ? 'bg-indigo-500 text-white animate-spin' 
                          : 'bg-slate-800 text-slate-400 hover:bg-white hover:text-slate-900 group-hover:scale-110'
                      }`}
                    >
                      {isRunning === wf.id ? <RefreshCw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                    {wf.desc}
                  </p>
                  {wf.id === 'vault_reconciliation' && (
                    <div className="mt-3 pt-3 border-t border-slate-800/60 flex justify-between items-center bg-slate-950/20 -mx-4 -mb-4 px-4 py-2.5 rounded-b-xl">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-300">Daily Schedule Toggle</span>
                        <span className="text-[9px] text-slate-500">Run automatic GS1 check daily</span>
                      </div>
                      <button
                        onClick={() => onToggleReconciliationSchedule && onToggleReconciliationSchedule()}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
                          isReconciliationScheduled ? 'bg-rose-500' : 'bg-slate-800'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            isReconciliationScheduled ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 space-y-2"
            >
              {logs.length === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center text-slate-600">
                  <Clock className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-[10px] font-mono uppercase tracking-widest">No activity logged</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-950/40 border-l-2 border-slate-800 border rounded-r-lg">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        {log.status === 'SUCCESS' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                        {log.status === 'WARNING' && <AlertTriangle className="w-3 h-3 text-amber-500" />}
                        {log.status === 'FAILURE' && <XCircle className="w-3 h-3 text-rose-500" />}
                        <span className="text-[10px] font-black text-slate-300 uppercase letter-spacing-widest">{log.type}</span>
                      </div>
                      <span className="text-[9px] font-mono text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight mb-2">{log.details}</p>
                    <div className="flex items-center gap-2">
                       <div className="px-1.5 py-0.5 rounded bg-slate-800 text-[8px] font-mono text-slate-500 uppercase tracking-tighter">
                         AFFECTED: {log.affectedCount}
                       </div>
                       <div className="px-1.5 py-0.5 rounded bg-slate-800 text-[8px] font-mono text-slate-500 uppercase tracking-tighter">
                         ID: {log.id}
                       </div>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-3 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Scheduler Live</span>
        </div>
        <button className="p-1.5 text-slate-500 hover:text-white transition-colors">
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default AutomationCenter;
