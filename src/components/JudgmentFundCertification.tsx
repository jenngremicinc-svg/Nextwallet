import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Scale, 
    FileCheck, 
    Gavel, 
    ShieldCheck, 
    Download, 
    History,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Lock,
    ExternalLink,
    ArrowRight,
    RefreshCcw
} from 'lucide-react';
import { downloadFile } from '../lib/download';

interface JudgmentRequest {
    id: string;
    caption: string;
    agency: string;
    amount: number;
    filingDate: string;
    status: 'AUTHENTICATING' | 'CERTIFIED' | 'REIMBURSABLE';
}

const JudgmentFundCertification: React.FC = () => {
    const [requests, setRequests] = useState<JudgmentRequest[]>([
        { id: 'JF-2026-001', caption: 'Garcia vs. United States', agency: 'Department of Justice', amount: 1250000.00, filingDate: '2026-06-15', status: 'CERTIFIED' },
        { id: 'JF-2026-002', caption: 'REMIC Environmental Settlement', agency: 'EPA', amount: 450000.00, filingDate: '2026-06-18', status: 'AUTHENTICATING' },
        { id: 'JF-2026-003', caption: 'Institutional Labor Dispute', agency: 'DOL', amount: 89000.00, filingDate: '2026-06-20', status: 'REIMBURSABLE' }
    ]);

    const [isCertifying, setIsCertifying] = useState(false);

    const handleCertify = () => {
        setIsCertifying(true);
        setTimeout(() => {
            setIsCertifying(false);
            // Logic to update state or add toast would go here
        }, 2000);
    };

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Header / Info Section */}
            <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Scale size={300} />
                </div>
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                        <div className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest text-indigo-400">
                            <Lock size={12} /> TFM Chapter 3100 Compliant
                        </div>
                        <h2 className="text-5xl font-black italic uppercase tracking-tighter leading-none">
                            Judgment Fund <br/> Certification
                        </h2>
                        <p className="text-slate-400 font-medium leading-relaxed max-w-md">
                            Prescribing guidance for certifying payments and recording corresponding intragovernmental receivables for judgments and settlements against the United States.
                        </p>
                        <div className="flex gap-4">
                            <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-xl">
                                Request New Payment
                            </button>
                            <button className="px-8 py-4 bg-slate-800 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-700 transition-all border border-slate-700">
                                View GUIDANCE (TFX)
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">BFS Role</p>
                            <h4 className="text-xl font-black italic uppercase">Certification</h4>
                            <p className="text-[10px] text-slate-400 mt-2 font-mono">FISCAL_SERVICE_AUTH: GRANTED</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Obligation</p>
                            <h4 className="text-xl font-black italic uppercase">Reimbursable</h4>
                            <p className="text-[10px] text-slate-400 mt-2 font-mono">USSGL_COMPLIANCE: 100%</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Workflow Area */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Certification Queue */}
                <div className="lg:col-span-8">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Certification Queue</h3>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Institutional Settlement Pipeline</p>
                            </div>
                            <button className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl transition-all">
                                <History size={20} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {requests.map((req) => (
                                <motion.div 
                                    key={req.id}
                                    whileHover={{ y: -5 }}
                                    className="p-8 border border-slate-100 rounded-[2.5rem] bg-slate-50 hover:bg-white hover:shadow-2xl hover:border-indigo-500/20 transition-all group"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex gap-6">
                                            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 ${req.status === 'CERTIFIED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                                {req.status === 'CERTIFIED' ? <CheckCircle2 size={32} /> : <Clock size={32} />}
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">{req.id}</span>
                                                    <ArrowRight size={10} className="text-slate-300" />
                                                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{req.agency}</span>
                                                </div>
                                                <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">{req.caption}</h4>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filed On: {req.filingDate}</p>
                                            </div>
                                        </div>
                                        <div className="text-right space-y-3">
                                            <p className="text-2xl font-black text-slate-900 italic tracking-tighter">
                                                ${req.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </p>
                                            <div className="flex items-center justify-end gap-3 text-[9px] font-black uppercase tracking-[0.2em]">
                                                {req.status === 'AUTHENTICATING' ? (
                                                    <button 
                                                        onClick={handleCertify}
                                                        className="px-6 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2"
                                                    >
                                                        {isCertifying ? <RefreshCcw size={12} className="animate-spin" /> : <Gavel size={12} />} 
                                                        {isCertifying ? 'Certifying...' : 'Certify Payment'}
                                                    </button>
                                                ) : (
                                                    <span className={`px-4 py-2 rounded-xl border ${req.status === 'CERTIFIED' ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/5' : 'border-amber-500/30 text-amber-600 bg-amber-500/5'}`}>
                                                        {req.status}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Requirements / Compliance Sidebar */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="bg-slate-50 border border-slate-200 rounded-[3rem] p-10 flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-xl mb-6">
                            <ShieldCheck size={40} />
                        </div>
                        <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Fiduciary Rules</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">TFM 3100 Protocol</p>
                        <div className="w-full space-y-3 text-left">
                            {[
                                'Identify Legally Correct Agency',
                                'Verify Availability of Funds',
                                'Establish Reimbursement Obligation',
                                'GPG-Sign Certification Package'
                            ].map((rule, i) => (
                                <div key={i} className="flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-2xl text-[10px] font-black text-slate-600 uppercase tracking-tight">
                                    <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                                    {rule}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-rose-50 border border-rose-200 rounded-[3rem] p-10">
                        <div className="flex items-center gap-4 mb-6">
                            <AlertTriangle size={24} className="text-rose-500" />
                            <h4 className="text-xs font-black text-rose-900 uppercase tracking-widest">Terrorism Compliance</h4>
                        </div>
                        <p className="text-[10px] text-rose-700 font-medium leading-relaxed mb-6">
                            Prohibiting transactions with persons who commit, threaten to commit, or support terrorism as per Section 3135.
                        </p>
                        <button className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-rose-500 transition-all shadow-lg active:scale-95">
                            Run OFAC Screening
                        </button>
                    </div>

                    <button 
                        onClick={() => downloadFile(JSON.stringify(requests), 'judgment-fund-audit.json', 'application/json')}
                        className="w-full py-6 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[3rem] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 transition-all"
                    >
                        <Download size={20} /> Export Audit Ledger
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JudgmentFundCertification;
