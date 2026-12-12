import React, { useState } from 'react';
import { ShieldCheck, Heart, GraduationCap, Home, Wrench, AlertTriangle, ChevronRight } from 'lucide-react';

export const HEMSFiduciaryDashboard: React.FC = () => {
    const [distributions, setDistributions] = useState([
        { id: 'DIST-001', category: 'Health', amount: 5000, status: 'APPROVED', date: '2026-06-25' },
        { id: 'DIST-002', category: 'Maintenance', amount: 2500, status: 'PENDING', date: '2026-06-28' },
    ]);

    return (
        <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 space-y-8">
            <div className="flex justify-between items-center border-b border-slate-800 pb-6">
                <div>
                    <h2 className="text-2xl font-black text-white italic tracking-tighter">HEMS Fiduciary Dashboard</h2>
                    <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">NRS 164 Compliance & Distribution Management</p>
                </div>
                <button className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest">
                    Submit Request
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <HemsCategoryCard label="Health" icon={<Heart />} />
                <HemsCategoryCard label="Education" icon={<GraduationCap />} />
                <HemsCategoryCard label="Maintenance" icon={<Home />} />
                <HemsCategoryCard label="Support" icon={<Wrench />} />
            </div>

            <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800">
                <h3 className="text-sm font-black text-white uppercase mb-4">Distribution History</h3>
                <div className="space-y-4">
                    {distributions.map(d => (
                        <div key={d.id} className="flex justify-between items-center bg-slate-900 p-4 rounded-xl text-xs">
                            <span className="font-bold text-slate-300">{d.category}</span>
                            <span className="text-slate-400 font-mono">${d.amount.toLocaleString()}</span>
                            <span className={`font-black uppercase px-2 py-1 rounded ${d.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                {d.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="bg-indigo-900/20 border border-indigo-500/20 p-6 rounded-2xl flex gap-4">
                <AlertTriangle className="text-indigo-400" size={32} />
                <div>
                    <h4 className="text-white font-black">NRS 164 Guidance</h4>
                    <p className="text-xs text-indigo-200 mt-1">Under Nevada law (NRS 164), trustee distributions under HEMS must be categorized and documented for compliance. Ensure all distributions align with the trust instrument.</p>
                </div>
            </div>
        </div>
    );
};

const HemsCategoryCard: React.FC<{ label: string; icon: React.ReactNode }> = ({ label, icon }) => (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 space-y-3">
        <div className="text-indigo-400">{icon}</div>
        <span className="text-xs font-black text-slate-200 uppercase tracking-widest">{label}</span>
    </div>
);
