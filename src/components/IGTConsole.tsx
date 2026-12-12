import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    ArrowRightLeft, 
    Link2, 
    ShieldCheck, 
    FileJson, 
    ArrowUpRight, 
    ArrowDownLeft, 
    RefreshCcw, 
    Info, 
    FileText,
    AlertTriangle,
    Zap,
    Scale,
    Landmark
} from 'lucide-react';

interface IGTTransaction {
    id: string;
    type: 'EXPENDITURE' | 'NON-EXPENDITURE' | 'CUSTODIAL';
    sourceTAS: string;
    targetTAS: string;
    amount: number;
    protocol: string; // e.g., SF 1151 or IPAC
    status: 'MATCHED' | 'UNMATCHED' | 'PENDING';
}

const IGTConsole: React.FC = () => {
    const [activeView, setActiveView] = useState<'TRANSFERS' | 'CUSTODIAL'>('TRANSFERS');
    const [transactions] = useState<IGTTransaction[]>([
        { id: 'IGT-1001', type: 'NON-EXPENDITURE', sourceTAS: '020 000 1234', targetTAS: '070 000 5678', amount: 2500000, protocol: 'SF 1151 (CARS)', status: 'MATCHED' },
        { id: 'IGT-1002', type: 'EXPENDITURE', sourceTAS: '020 000 1234', targetTAS: '014 000 9999', amount: 840000, protocol: 'IPAC', status: 'UNMATCHED' },
        { id: 'IGT-1003', type: 'CUSTODIAL', sourceTAS: '020 000 1111', targetTAS: '020 000 2222', amount: 150000, protocol: 'CUSTODIAL_SETTLEMENT', status: 'MATCHED' },
    ]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Navigation Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <ArrowRightLeft size={160} />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/40 rounded-full text-[9px] font-black uppercase tracking-widest text-indigo-400">Appendix 9 & 10 Protocol</span>
                    </div>
                    <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none">
                        IGT Control <br/> & Reciprocals
                    </h2>
                </div>

                <div className="flex gap-2 relative z-10">
                    <button 
                        onClick={() => setActiveView('TRANSFERS')}
                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'TRANSFERS' ? 'bg-white text-slate-900 shadow-xl scale-105' : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10'}`}
                    >
                        Transfers Hub
                    </button>
                    <button 
                        onClick={() => setActiveView('CUSTODIAL')}
                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'CUSTODIAL' ? 'bg-white text-slate-900 shadow-xl scale-105' : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10'}`}
                    >
                        Custodial Ledger
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                    {/* Main Registry */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">
                                    {activeView === 'TRANSFERS' ? 'Inter-Agency Transfers' : 'Custodial & Non-Entity Collections'}
                                </h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Reciprocal Category Identification</p>
                            </div>
                            <span className="p-3 bg-slate-100 rounded-2xl text-slate-400">
                                <FileJson size={20} />
                            </span>
                        </div>

                        <div className="space-y-4">
                            {transactions.filter(t => activeView === 'CUSTODIAL' ? t.type === 'CUSTODIAL' : t.type !== 'CUSTODIAL').map(txn => (
                                <div key={txn.id} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 hover:border-indigo-500/30 transition-all group">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${txn.type === 'EXPENDITURE' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                                            {txn.type === 'EXPENDITURE' ? <ArrowUpRight size={24} /> : <ArrowDownLeft size={24} />}
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">{txn.id}</span>
                                                <span className="text-[8px] font-black bg-white px-2 py-0.5 border border-slate-200 rounded text-slate-500">{txn.protocol}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-black text-slate-600">{txn.sourceTAS}</span>
                                                <Link2 size={12} className="text-slate-300" />
                                                <span className="text-xs font-black text-indigo-500">{txn.targetTAS}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <p className="text-xl font-black text-slate-900 italic tracking-tighter">${txn.amount.toLocaleString()}</p>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${txn.status === 'MATCHED' ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{txn.status}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Educational Card from Appendix 9 */}
                    <div className="bg-indigo-50 border border-indigo-100 p-10 rounded-[3rem] shadow-xl">
                        <div className="flex items-start gap-8">
                            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-lg shrink-0 outline outline-4 outline-indigo-200">
                                <Zap className="text-indigo-600" size={28} />
                            </div>
                            <div className="space-y-3">
                                <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">Reciprocal Protocol Knowledge</h4>
                                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                                    Expenditure transfers result in an <span className="font-black text-rose-500 uppercase">outlay</span> and are executed via IPAC. 
                                    Non-expenditure transfers record the movement of fund balance and authority via <span className="font-black text-emerald-600 uppercase">SF 1151 in CARS</span>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    {/* Transfer Responsibilities Table 8 */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Trading Partner Roles</h4>
                        <div className="space-y-6">
                            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <ArrowUpRight size={14} /> Transferring Entity
                                </p>
                                <ul className="space-y-2">
                                    {['Analyze Statutory Authority', 'Identify Eliminating USSGL', 'Define Accounting Treatment'].map((r, i) => (
                                        <li key={i} className="text-[9px] font-bold text-slate-600 flex items-center gap-2 uppercase">
                                            <div className="w-1 h-1 bg-indigo-300 rounded-full" /> {r}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <ArrowDownLeft size={14} /> Receiving Entity
                                </p>
                                <ul className="space-y-2">
                                    {['Confirm Treatment Acceptance', 'Monitor Transfer Differences', 'Facilitate Remediation'].map((r, i) => (
                                        <li key={i} className="text-[9px] font-bold text-slate-600 flex items-center gap-2 uppercase">
                                            <div className="w-1 h-1 bg-emerald-300 rounded-full" /> {r}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Common Errors from Appendix 10 */}
                    <div className="bg-rose-50 border border-rose-100 rounded-[3rem] p-8 shadow-xl">
                        <div className="flex items-center gap-3 mb-6">
                            <AlertTriangle className="text-rose-500" size={20} />
                            <h4 className="text-xs font-black text-rose-900 uppercase tracking-widest">Recirpocal Errors</h4>
                        </div>
                        <div className="space-y-4">
                            <div className="p-5 bg-white border border-rose-100 rounded-2xl shadow-sm">
                                <p className="text-[10px] font-black text-rose-800 uppercase mb-1">Indicator Mismatch</p>
                                <p className="text-[9px] text-rose-600 font-medium">Exchange vs Non-exchange reporting discrepancy causes RC separation issues.</p>
                            </div>
                            <div className="p-5 bg-white border border-rose-100 rounded-2xl shadow-sm">
                                <p className="text-[10px] font-black text-rose-800 uppercase mb-1">Timing Difference</p>
                                <p className="text-[9px] text-rose-600 font-medium">Transactions recorded in different FYs. Must reconcile within same FY.</p>
                            </div>
                        </div>
                    </div>

                    <button className="w-full py-6 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase italic tracking-tighter text-sm flex items-center justify-center gap-4 hover:scale-105 transition-all shadow-2xl active:scale-95">
                        <RefreshCcw size={20} /> Sync Reciprocal Ledger
                    </button>
                    
                    <div className="text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-400 rounded-full text-[8px] font-black uppercase tracking-widest">
                            <ShieldCheck size={10} /> USSGL_TRANSACTION_RECONCILED
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IGTConsole;
