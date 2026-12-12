import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    ShieldCheck, 
    Link2, 
    AlertCircle, 
    BarChart3, 
    CheckCircle2, 
    Clock, 
    RefreshCcw, 
    Search, 
    Filter,
    Settings,
    ChevronRight,
    ArrowRightLeft,
    Layers,
    FileText,
    Zap,
    Scale,
    Binary,
    Download,
    Check,
    Play,
    Sparkles
} from 'lucide-react';

interface ReconAccount {
    id: string;
    name: string;
    subledger: number;
    glBalance: number;
    variance: number;
    status: 'CERTIFIED' | 'ADJUSTMENT_REQUIRED' | 'PENDING';
    materiality: number;
}

interface TransactionMatch {
    id: string;
    date: string;
    glDesc: string;
    glAmount: number;
    subDesc: string;
    subAmount: number;
    matchType: '1:1' | '1:Many' | 'UNMATCHED';
    status: 'MATCHED' | 'UNMATCHED' | 'RESOLVED';
}

const FinancialControlCenter: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'MATCHING' | 'PREP' | 'CERTIFICATION' | 'ORCHESTRATION'>('MATCHING');
    
    const [reconAccounts, setReconAccounts] = useState<ReconAccount[]>([
        { id: '1010-001', name: 'FBWT - General Fund', subledger: 14500200.50, glBalance: 14500200.50, variance: 0, status: 'CERTIFIED', materiality: 5000 },
        { id: '1310-042', name: 'Accounts Receivable - Custodial', subledger: 840300.00, glBalance: 845000.00, variance: -4700, status: 'ADJUSTMENT_REQUIRED', materiality: 1000 },
        { id: '2110-005', name: 'Accounts Payable - FBWT Disbursing', subledger: 2190000.75, glBalance: 2194000.75, variance: 4000, status: 'PENDING', materiality: 2500 },
    ]);

    const [transactions, setTransactions] = useState<Record<string, TransactionMatch[]>>({
        '1010-001': [
            { id: 'TX-101', date: '2026-06-25', glDesc: 'Treasury Disb. ALC 001', glAmount: 12000200.50, subDesc: 'Disb. Subledger Batch 01', subAmount: 12000200.50, matchType: '1:1', status: 'MATCHED' },
            { id: 'TX-102', date: '2026-06-26', glDesc: 'FBWT General Collection', glAmount: 2500000.00, subDesc: 'Lockbox Remit Batch 4A', subAmount: 2500000.00, matchType: '1:1', status: 'MATCHED' },
        ],
        '1310-042': [
            { id: 'TX-201', date: '2026-06-24', glDesc: 'Invoice #AR-2026-091', glAmount: 12500.00, subDesc: 'Customer Inbound Receipt', subAmount: 12500.00, matchType: '1:1', status: 'MATCHED' },
            { id: 'TX-202', date: '2026-06-25', glDesc: 'Invoice #AR-2026-092', glAmount: 45200.00, subDesc: 'Direct Deposit Custodial', subAmount: 45200.00, matchType: '1:1', status: 'MATCHED' },
            { id: 'TX-203', date: '2026-06-26', glDesc: 'CARS deposit DD-881', glAmount: 782600.00, subDesc: 'Subledger Billing Record', subAmount: 782600.00, matchType: '1:1', status: 'MATCHED' },
            { id: 'TX-204', date: '2026-06-27', glDesc: 'SF-1151 AR Transfer', glAmount: 4700.00, subDesc: 'Unmatched subledger batch', subAmount: 0, matchType: 'UNMATCHED', status: 'UNMATCHED' },
        ],
        '2110-005': [
            { id: 'TX-301', date: '2026-06-25', glDesc: 'Voucher #AP-9904', glAmount: 1450000.00, subDesc: 'Disbursing Agent Voucher AP9904', subAmount: 1450000.00, matchType: '1:1', status: 'MATCHED' },
            { id: 'TX-302', date: '2026-06-26', glDesc: 'Voucher #AP-9905', glAmount: 740000.75, subDesc: 'Vendor Disbursement Record', subAmount: 740000.75, matchType: '1:1', status: 'MATCHED' },
            { id: 'TX-303', date: '2026-06-27', glDesc: 'Unassigned AP Fee Record', glAmount: 4000.00, subDesc: 'Unidentified Subledger Incurrence', subAmount: 0, matchType: '1:Many', status: 'UNMATCHED' },
        ]
    });

    const [selectedAccount, setSelectedAccount] = useState<string>('1310-042');
    const [isMatching, setIsMatching] = useState(false);
    const [matchingStep, setMatchingStep] = useState(0);
    const [hasMatched, setHasMatched] = useState(false);
    const [matchingLogs, setMatchingLogs] = useState<string[]>([
        '[17:10:11 UTC] SYSTEM_ONLINE: Fiduciary match listening services online.',
        '[17:10:12 UTC] SYNC_STABLE: CARS and Oracle ledger nodes connected.'
    ]);

    const runGlobalMatching = () => {
        setIsMatching(true);
        setMatchingStep(0);
        setMatchingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] INITIATING GLOBAL TRANSACTION MATCHING PROTOCOLS...`]);
        
        const steps = [
            "INGESTING ACTIVE TRANSACTION BATCHES FROM TREASURY AND BANK API NODES...",
            "EXECUTING 1:1 DETERMINISTIC MATCHING ON GENERAL LEDGER...",
            "RESOLVING 2110-005 BATCH VARIANCE VIA 1:MANY COMBINATORICS...",
            "ISOLATING ACCOUNTS RECEIVABLE TIMING DISCREPANCIES (1310-042)...",
            "FINISHING LEDGER INTEGRITY CHECKS & SYSTEM RECOMMENDATIONS..."
        ];

        const executeStep = (stepIdx: number) => {
            if (stepIdx >= steps.length) {
                setTimeout(() => {
                    setIsMatching(false);
                    setHasMatched(true);
                    
                    setReconAccounts(prev => prev.map(acc => {
                        if (acc.id === '2110-005') {
                            return { ...acc, subledger: 2194000.75, variance: 0, status: 'CERTIFIED' };
                        }
                        return acc;
                    }));

                    setTransactions(prev => {
                        const apTx = prev['2110-005'].map(tx => {
                            if (tx.id === 'TX-303') {
                                return { ...tx, subDesc: 'Auto-Matched AP Fee Record', subAmount: 4000.00, matchType: '1:Many' as const, status: 'MATCHED' as const };
                            }
                            return tx;
                        });
                        return { ...prev, '2110-005': apTx };
                    });

                    setMatchingLogs(prev => [
                        ...prev, 
                        `[${new Date().toLocaleTimeString()}] MATCHING ENGINE RUN COMPLETE.`,
                        `[${new Date().toLocaleTimeString()}] COMPLIANT: 2110-005 AP HAS BEEN RECONCILED SUCCESSFULLY.`,
                        `[${new Date().toLocaleTimeString()}] EXCEPTION REPORT GENERATED FOR 1310-042 (AR).`
                    ]);
                }, 400);
                return;
            }

            setMatchingStep(stepIdx);
            setMatchingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${steps[stepIdx]}`]);
            
            setTimeout(() => {
                executeStep(stepIdx + 1);
            }, 600);
        };

        executeStep(0);
    };

    const executeAutoAdjustment = (id: string) => {
        setMatchingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] EXECUTE AUTO-ADJUSTMENT: Generating compensating ledger journal entry for ${id}...`]);
        
        setTimeout(() => {
            setReconAccounts(prev => prev.map(acc => {
                if (acc.id === id) {
                    return { ...acc, subledger: 845000.00, variance: 0, status: 'CERTIFIED' };
                }
                return acc;
            }));

            setTransactions(prev => {
                const accountsTx = prev[id].map(tx => {
                    if (tx.status === 'UNMATCHED') {
                        return { ...tx, subAmount: 4700.00, subDesc: 'Compensating Adjusting Entry (AE-992)', status: 'RESOLVED' as const };
                    }
                    return tx;
                });
                return { ...prev, [id]: accountsTx };
            });

            setMatchingLogs(prev => [
                ...prev,
                `[${new Date().toLocaleTimeString()}] ADJUSTMENT EXECUTED: General Ledger balanced with subledger.`,
                `[${new Date().toLocaleTimeString()}] STATUS INQUIRY: Account ${id} certified with zero variance.`
            ]);
        }, 500);
    };


    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Master Header */}
            <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <ShieldCheck size={300} />
                </div>
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono">
                            <Binary size={12} /> Institutional Recon Suite v4.0
                        </div>
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter leading-none">
                            Financial <br/> Integrity Center
                        </h2>
                        <p className="text-slate-400 font-medium leading-relaxed max-w-sm">
                            Automated GL-to-subledger matching, proactive error detection, and continuous close orchestration for federal agencies.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            {(['MATCHING', 'PREP', 'CERTIFICATION', 'ORCHESTRATION'] as const).map(tab => (
                                <button 
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-slate-900 shadow-xl scale-105' : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10'}`}
                                >
                                    {tab === 'PREP' ? 'Continuous Prep' : tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Continuous Matching</p>
                            <h4 className="text-3xl font-black italic text-emerald-400">98.4%</h4>
                            <p className="text-[9px] text-slate-500 mt-2 uppercase font-black tracking-tighter">Current Match Rate</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Anomalies</p>
                            <h4 className="text-3xl font-black italic text-rose-400">12</h4>
                            <p className="text-[9px] text-slate-500 mt-2 uppercase font-black tracking-tighter">Requires Review</p>
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'MATCHING' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                        {/* Transaction Matching Engine */}
                        <div className="lg:col-span-8">
                            <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-2xl space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Matching Matrix</h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">GL vs Subledger Ledger Sync Workspace</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors"><Filter size={16} /></button>
                                        <button className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors"><Search size={16} /></button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                                    {/* Left Column: Account Selection Cards */}
                                    <div className="xl:col-span-5 space-y-3">
                                        <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-2">Recon Accounts</h4>
                                        {reconAccounts.map(account => {
                                            const isSelected = selectedAccount === account.id;
                                            return (
                                                <div 
                                                    key={account.id} 
                                                    onClick={() => {
                                                        setSelectedAccount(account.id);
                                                        setMatchingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Selected ledger account: ${account.id} (${account.name})`]);
                                                    }}
                                                    className={`p-4 rounded-2xl cursor-pointer transition-all border text-left ${
                                                        isSelected 
                                                            ? 'bg-indigo-50/60 border-indigo-500 ring-2 ring-indigo-500/10 shadow-sm' 
                                                            : 'bg-slate-50 border-slate-100 hover:border-slate-300'
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${account.status === 'CERTIFIED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                                {account.status === 'CERTIFIED' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                                                            </div>
                                                            <div>
                                                                <p className="text-[8px] font-black text-slate-400 uppercase font-mono">{account.id}</p>
                                                                <h5 className="text-xs font-black text-slate-800 uppercase tracking-tight truncate max-w-[120px]" title={account.name}>{account.name}</h5>
                                                            </div>
                                                        </div>
                                                        <span className={`text-[8px] font-mono font-black px-1.5 py-0.5 rounded ${account.variance === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                                            {account.variance === 0 ? 'MATCHED' : `DIFF: $${Math.abs(account.variance).toLocaleString()}`}
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2 text-[10px] pt-2 border-t border-slate-200/50">
                                                        <div>
                                                            <span className="text-[7px] text-slate-400 font-bold uppercase">GL Balance</span>
                                                            <p className="font-mono font-bold text-slate-700">${account.glBalance.toLocaleString()}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-[7px] text-slate-400 font-bold uppercase">Subledger</span>
                                                            <p className="font-mono font-bold text-slate-700">${account.subledger.toLocaleString()}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Right Column: Detailed side-by-side reconciliation workspace */}
                                    <div className="xl:col-span-7 bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4">
                                        {(() => {
                                            const activeAcc = reconAccounts.find(acc => acc.id === selectedAccount);
                                            if (!activeAcc) return <p className="text-xs text-slate-400">Select an account to view sync history.</p>;
                                            return (
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-center border-b border-slate-200/60 pb-3">
                                                        <div>
                                                            <span className="text-[8px] font-black text-slate-400 uppercase font-mono">{activeAcc.id}</span>
                                                            <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight leading-tight">{activeAcc.name}</h4>
                                                        </div>
                                                        <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${
                                                            activeAcc.status === 'CERTIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                                        }`}>
                                                            {activeAcc.status}
                                                        </span>
                                                    </div>

                                                    {/* Variance Action Trigger */}
                                                    {activeAcc.variance !== 0 && (
                                                        <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl space-y-2">
                                                            <div className="flex gap-2">
                                                                <AlertCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                                                                <div>
                                                                    <p className="text-[9px] font-black text-rose-800 uppercase">Subledger Desync Isolation</p>
                                                                    <p className="text-[9px] text-rose-700 leading-relaxed font-medium">
                                                                        Unmatched transactions detected totaling <span className="font-black">${Math.abs(activeAcc.variance).toLocaleString()}</span>. Resolve this variance with an automated adjustment ledger entry.
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <button 
                                                                onClick={() => executeAutoAdjustment(activeAcc.id)}
                                                                className="w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-black uppercase text-[8px] tracking-widest rounded-lg transition-all"
                                                            >
                                                                Post Compensating adjustment & Reconcile
                                                            </button>
                                                        </div>
                                                    )}

                                                    {/* Side-by-side transaction list */}
                                                    <div className="space-y-3">
                                                        <h5 className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Active Sync Ledger Log</h5>
                                                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                                                            {transactions[selectedAccount]?.map((tx) => (
                                                                <div key={tx.id} className="p-3 bg-white border border-slate-100 rounded-xl text-left space-y-1.5">
                                                                    <div className="flex justify-between items-center text-[8px] font-mono border-b border-slate-50 pb-1">
                                                                        <span className="text-slate-400 font-bold">{tx.id} • {tx.date}</span>
                                                                        <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-wider ${
                                                                            tx.status === 'MATCHED' ? 'bg-emerald-50 text-emerald-700' :
                                                                            tx.status === 'RESOLVED' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                                                                            'bg-rose-50 text-rose-700'
                                                                        }`}>
                                                                            {tx.status} {tx.matchType !== 'UNMATCHED' && `(${tx.matchType})`}
                                                                        </span>
                                                                    </div>

                                                                    <div className="grid grid-cols-2 gap-4 text-[10px]">
                                                                        <div className="border-r border-slate-100 pr-2">
                                                                            <span className="text-[6px] text-slate-400 uppercase font-black tracking-widest block">GL Source</span>
                                                                            <p className="font-bold text-slate-800 truncate" title={tx.glDesc}>{tx.glDesc}</p>
                                                                            <p className="font-mono text-slate-900 font-black mt-0.5">${tx.glAmount.toLocaleString()}</p>
                                                                        </div>
                                                                        <div className="pl-2">
                                                                            <span className="text-[6px] text-slate-400 uppercase font-black tracking-widest block text-right">Subledger Source</span>
                                                                            <p className="font-bold text-slate-800 truncate text-right" title={tx.subDesc}>{tx.subDesc || '---'}</p>
                                                                            <p className="font-mono text-slate-900 font-black text-right mt-0.5">
                                                                                {tx.subAmount > 0 ? `$${tx.subAmount.toLocaleString()}` : '$0.00'}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Matching Controls */}
                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-indigo-600 rounded-[3rem] p-8 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:rotate-12 transition-transform">
                                    <Zap size={80} />
                                </div>
                                <h4 className="text-xl font-black uppercase italic tracking-tighter mb-4">Auto-Match Engine</h4>
                                <p className="text-xs text-indigo-100 leading-relaxed font-medium mb-6">
                                    Continuous 1:1 and 1:Many AI-driven reconciliation protocols configured against CARS and standard bank files.
                                </p>
                                
                                {isMatching ? (
                                    <div className="bg-indigo-950/40 border border-indigo-400/20 p-4 rounded-2xl space-y-3">
                                        <div className="flex items-center gap-2">
                                            <RefreshCcw className="animate-spin text-white" size={14} />
                                            <span className="text-[9px] font-black uppercase tracking-widest">Running Step {matchingStep + 1}/5...</span>
                                        </div>
                                        <div className="w-full bg-indigo-950/60 h-1.5 rounded-full overflow-hidden">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${(matchingStep + 1) * 20}%` }}
                                                className="h-full bg-emerald-400"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={runGlobalMatching}
                                        className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-all shadow-lg active:scale-95"
                                    >
                                        Run Global Matching
                                    </button>
                                )}
                            </div>

                            {/* Match Engine Live Console Terminal */}
                            <div className="bg-slate-950 border border-slate-900 rounded-[3rem] p-6 shadow-2xl text-left space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                                        Ledger Matching Ledger Console
                                    </span>
                                    <button 
                                        onClick={() => setMatchingLogs([`[${new Date().toLocaleTimeString()}] Console logs cleared. System monitoring active.`])}
                                        className="text-[7px] text-slate-500 hover:text-white uppercase font-mono tracking-widest font-black"
                                    >
                                        Clear
                                    </button>
                                </div>
                                <div className="font-mono text-[8px] text-slate-300 space-y-1 max-h-[140px] overflow-y-auto leading-relaxed">
                                    {matchingLogs.map((log, i) => (
                                        <div key={i} className="truncate">
                                            {log.includes("COMPLETE") || log.includes("COMPLIANT") || log.includes("ADJUSTMENT") ? (
                                                <span className="text-emerald-400">{log}</span>
                                            ) : log.includes("INITIATING") || log.includes("INGESTING") ? (
                                                <span className="text-indigo-400">{log}</span>
                                            ) : (
                                                <span>{log}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl text-left">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Import Sources</h4>
                                <div className="space-y-3">
                                    {[
                                        { label: 'Bank Statement (AFP)', icon: <Layers size={14} />, status: 'CONNECTED' },
                                        { label: 'ERP Ledger (SAP/Oracle)', icon: <Binary size={14} />, status: 'SYNCING' },
                                        { label: 'Treasury SF 1151 Rail', icon: <ArrowRightLeft size={14} />, status: 'STABLE' }
                                    ].map((source, i) => (
                                        <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                            <div className="flex items-center gap-3">
                                                <div className="text-indigo-500">{source.icon}</div>
                                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-tight">{source.label}</span>
                                            </div>
                                            <span className="text-[7px] font-black text-emerald-500 uppercase tracking-widest">{source.status}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'PREP' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-10"
                    >
                        <div className="lg:col-span-8 space-y-8">
                            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Automated JE Prep</h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Continuous Journal Entry Generation</p>
                                    </div>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-600">
                                        <RefreshCcw size={12} /> Sync Sources
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                                    <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white relative overflow-hidden group hover:scale-[1.02] transition-all">
                                        <div className="relative z-10">
                                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">JE Generation Status</p>
                                            <h4 className="text-4xl font-black italic tracking-tighter mb-2">1,240</h4>
                                            <p className="text-[10px] text-slate-400 font-medium">Prepared for Review</p>
                                        </div>
                                        <div className="absolute bottom-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                                            <Binary size={60} />
                                        </div>
                                    </div>
                                    <div className="p-8 bg-indigo-600 rounded-[2.5rem] text-white relative overflow-hidden group hover:scale-[1.02] transition-all shadow-xl shadow-indigo-200">
                                        <div className="relative z-10">
                                            <p className="text-[9px] font-black text-indigo-200 uppercase tracking-widest mb-4">Validations Checked</p>
                                            <h4 className="text-4xl font-black italic tracking-tighter mb-2">100%</h4>
                                            <p className="text-[10px] text-indigo-100 font-medium">Zero Synthetic Errors</p>
                                        </div>
                                        <div className="absolute bottom-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                                            <CheckCircle2 size={60} />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Pending Journal Batches</h4>
                                    {[
                                        { batch: 'ALC-020-PYRL', source: 'Payroll (ADP)', amount: '$1.2M', items: 124, status: 'READY' },
                                        { batch: 'CUST-AF-COLL', source: 'Billing (Salesforce)', amount: '$450K', items: 89, status: 'VALIDATING' },
                                        { batch: 'FBWT-TRS-DISB', source: 'Treasury SF 1151', amount: '$8.4M', items: 12, status: 'AI_DRAFTED' }
                                    ].map((b, i) => (
                                        <div key={i} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-3xl">
                                            <div className="flex items-center gap-6">
                                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                                    <FileText size={20} className="text-indigo-600" />
                                                </div>
                                                <div>
                                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{b.batch}</p>
                                                    <h5 className="text-sm font-black text-slate-800 uppercase tracking-tight">{b.source}</h5>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-12">
                                                <div className="text-right">
                                                    <p className="text-xs font-black text-slate-900">{b.amount}</p>
                                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{b.items} line items</p>
                                                </div>
                                                <button className="px-5 py-2 bg-white border border-slate-200 rounded-xl text-[8px] font-black uppercase text-slate-600 shadow-sm hover:scale-105 transition-all">Review JEs</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-slate-900 rounded-[3rem] p-10 text-white space-y-8 shadow-2xl overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-8 opacity-5">
                                    <Scale size={120} />
                                </div>
                                <div className="relative z-10 space-y-8">
                                    <div>
                                        <h4 className="text-2xl font-black uppercase italic tracking-tighter">Ending Balance Compute</h4>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Roll-forward Reconciliation Status</p>
                                    </div>
                                    <div className="space-y-4 p-6 bg-white/5 border border-white/10 rounded-3xl font-mono text-[10px]">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 italic">Opening Balance</span>
                                            <span className="text-white">$14,200,450.00</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 italic">Period Activity</span>
                                            <span className="text-emerald-400">+$300,200.50</span>
                                        </div>
                                        <div className="border-t border-white/10 pt-2 flex justify-between font-black">
                                            <span className="text-slate-300">Ending Balance</span>
                                            <span className="text-indigo-400 font-black">$14,500,650.50</span>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Evidence Lineage</span>
                                                <span className="text-[9px] font-black text-emerald-400">VERIFIED</span>
                                            </div>
                                            <div className="flex gap-1">
                                                {[1,2,3,4,5,6].map(i => <div key={i} className="flex-1 h-1 bg-emerald-500/30 rounded-full" />)}
                                            </div>
                                        </div>
                                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                                            <div className="flex justify-between items-center">
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">SOX Controls</span>
                                                <span className="text-[9px] font-black text-indigo-400">ENFORCED</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-xl space-y-6">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Universal Ingestion</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <button className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-slate-100 transition-all group">
                                        <FileText size={20} className="text-indigo-500 group-hover:scale-110 transition-transform" />
                                        <span className="text-[8px] font-black text-slate-600 uppercase">Excel/PDF</span>
                                    </button>
                                    <button className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-slate-100 transition-all group">
                                         <Download size={20} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                                         <span className="text-[8px] font-black text-slate-600 uppercase">Cloud APIs</span>
                                    </button>
                                </div>
                                <p className="text-[8px] text-slate-400 font-medium text-center uppercase tracking-widest pt-4">Direct Google Sheets Connection Active</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'CERTIFICATION' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-slate-900 rounded-[3rem] p-10 text-white space-y-8">
                                <div>
                                    <h4 className="text-2xl font-black uppercase italic tracking-tighter">Variance Narrative</h4>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">AI-Proposed Explanations</p>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3">Analysis Result</p>
                                        <p className="text-xs font-medium text-slate-300 leading-relaxed italic">
                                            "The -$4,700 variance in AR component 1310-042 appears connected to a timing delay in the SF 1151 cycle from Treasury Department 020. Recommend manual override or wait for batch confirmation."
                                        </p>
                                    </div>
                                    <button className="w-full py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                                        Adopt Narrative
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Variance Driver Drill-Down</h4>
                                <div className="space-y-4">
                                    {[
                                        { driver: 'Vendor Timing', impact: '-$2,400', count: 12 },
                                        { driver: 'Tech Outage', impact: '-$1,800', count: 5 },
                                        { driver: 'Manual Rejection', impact: '-$500', count: 1 }
                                    ].map((d, i) => (
                                        <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-800 uppercase">{d.driver}</p>
                                                <p className="text-[8px] text-slate-400 font-medium">Lineage from Source AFP</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-rose-500">{d.impact}</p>
                                                <p className="text-[8px] text-slate-400 font-medium">{d.count} transactions</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-8">
                            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 h-full">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Certification Registry</h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Reviewer Workflow & Sign-off</p>
                                    </div>
                                    <button className="p-3 bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-colors">
                                        <Settings size={20} />
                                    </button>
                                </div>
                                <div className="space-y-6">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="flex flex-col md:flex-row items-center justify-between p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 gap-6 group hover:border-indigo-500/30 transition-all">
                                            <div className="flex items-center gap-6">
                                                <div className="w-14 h-14 bg-white rounded-3xl flex items-center justify-center shadow-lg border border-slate-100 group-hover:scale-110 transition-transform">
                                                    <Scale className="text-indigo-600" size={24} />
                                                </div>
                                                <div className="space-y-1">
                                                    <h5 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter leading-tight">Q2 Final Recon Pack</h5>
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Fiscal Year 2026 • Reporting Type U</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-4">
                                                <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50">View Evidence</button>
                                                <button className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg hover:bg-indigo-500 shadow-indigo-100">Certify Period</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'ORCHESTRATION' && (
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-4 gap-8"
                    >
                        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl">
                             <div className="flex items-center justify-between mb-10">
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter leading-tight">Close Orchestration</h3>
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Period End Dependency Mapping</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-3xl font-black text-indigo-600 italic">42%</p>
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Complete</p>
                                </div>
                             </div>

                             <div className="space-y-4">
                                {[
                                    { task: 'Ingest Bank Transaction Batch', owner: 'AUTOMATION', days: 'T-5', status: 'DONE' },
                                    { task: 'Certify Fund Balance 1010', owner: 'ALC_CONTROLLER', days: 'T-4', status: 'IN_PROGRESS' },
                                    { task: 'USSGL 4000 Budgetary Recon', owner: 'BUDGET_OFFICE', days: 'T-2', status: 'PENDING' },
                                    { task: 'Final Statement Generation', owner: 'SYSTEM', days: 'T-0', status: 'LOCKED' }
                                ].map((task, i) => (
                                    <div key={i} className="group p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between gap-6 hover:bg-white hover:shadow-xl transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${task.status === 'DONE' ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 text-slate-300'}`}>
                                                {task.status === 'DONE' ? <CheckCircle2 size={16} /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                                            </div>
                                            <div>
                                                <h5 className="text-sm font-black text-slate-800 uppercase tracking-tight">{task.task}</h5>
                                                <div className="flex gap-3 text-[8px] font-black tracking-widest uppercase mt-1">
                                                    <span className="text-indigo-500">{task.owner}</span>
                                                    <span className="text-slate-400">•</span>
                                                    <span className="text-slate-400">{task.days}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                             <span className={`text-[8px] font-black uppercase px-2 py-1 rounded ${
                                                 task.status === 'DONE' ? 'bg-emerald-100 text-emerald-700' :
                                                 task.status === 'IN_PROGRESS' ? 'bg-indigo-100 text-indigo-700' :
                                                 'bg-slate-200 text-slate-500'
                                             }`}>
                                                 {task.status}
                                             </span>
                                             <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>

                        <div className="space-y-8">
                            <div className="bg-rose-50 border border-rose-100 rounded-[3rem] p-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <AlertCircle className="text-rose-500" size={24} />
                                    <h4 className="text-xs font-black text-rose-900 uppercase tracking-widest">Risk Alerts</h4>
                                </div>
                                <div className="space-y-4">
                                    <div className="p-4 bg-white rounded-2xl border border-rose-100 shadow-sm">
                                        <p className="text-[9px] font-black text-rose-800 uppercase mb-1">Slippage Detected</p>
                                        <p className="text-[8px] text-rose-600 font-medium leading-relaxed">Task 'USSGL 4000' is 2 days behind. Buffer threshold exhausted.</p>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full py-8 bg-slate-100 border-2 border-dashed border-slate-200 rounded-[3rem] flex flex-col items-center justify-center gap-3 hover:bg-slate-200 transition-all text-slate-400">
                                <Download size={24} />
                                <span className="text-[9px] font-black uppercase tracking-widest">Export Audit Trail</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FinancialControlCenter;
