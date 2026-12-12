import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  DollarSign, 
  Calendar, 
  FileText, 
  Download, 
  Clock, 
  ShieldCheck, 
  ArrowUpRight,
  TrendingUp,
  MessageSquare,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { motion } from 'motion/react';

const BeneficiaryPortal: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await sprint4Api.getBeneficiaryOverview();
      setData(res);
    } catch (error) {
      console.error('Failed to fetch beneficiary data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      {/* Hero Welcome */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
              <Heart className="text-rose-400" size={24} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Sovereign Family Trust</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic mb-4">Welcome back, Beneficiary</h1>
          <p className="text-slate-400 text-sm font-medium max-w-md">Your trusted portal for oversight, distribution tracking, and secure communication with your trustees.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Core Stats */}
        <div className="lg:col-span-2 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Trust Value</p>
              <div className="text-4xl font-black text-slate-900 tracking-tighter italic">
                ${data.totalValue.toLocaleString()}
              </div>
              <div className="mt-6 flex items-center gap-2 text-emerald-600">
                <TrendingUp size={16} />
                <span className="text-[10px] font-black uppercase">+5.2% from last quarter</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Next Scheduled Distribution</p>
              <div className="text-4xl font-black text-slate-900 tracking-tighter italic">
                {new Date(data.nextDistribution).toLocaleDateString()}
              </div>
              <div className="mt-6 flex items-center gap-2 text-indigo-600">
                <Calendar size={16} />
                <span className="text-[10px] font-black uppercase">{data.distributionSchedule} Frequency</span>
              </div>
            </div>
          </div>

          {/* Distribution History */}
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                <div className="p-3 bg-slate-900 rounded-2xl text-white"><DollarSign size={20} /></div>
                Recent Distributions
              </h3>
              <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline flex items-center gap-2">
                Full Ledger <ArrowUpRight size={14} />
              </button>
            </div>
            
            <div className="space-y-4">
              {data.recentDistributions.map((d: any) => (
                <div key={d.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-indigo-100 transition-all">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-sm">
                      <Clock size={20} />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{d.type}</h4>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{new Date(d.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-slate-900 tracking-tighter">${d.amount.toLocaleString()}</div>
                    <span className="text-[8px] font-black px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded uppercase tracking-widest">{d.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar: Documents & Identity */}
        <div className="space-y-10">
          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
            <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-indigo-400 flex items-center gap-2">
              <FileText size={16} /> Trust Documents
            </h3>
            <div className="space-y-6">
              {data.documents.map((doc: any) => (
                <div key={doc.id} className="group flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-indigo-600/20 rounded-xl text-indigo-400">
                      <FileText size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-200">{doc.name}</p>
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">{doc.size} • {doc.date}</p>
                    </div>
                  </div>
                  <Download size={14} className="text-slate-500 group-hover:text-white transition-colors" />
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
              Access Document Vault
            </button>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-[2.5rem] p-10">
            <div className="flex items-center gap-3 mb-6">
              <ShieldCheck className="text-indigo-600" size={24} />
              <h4 className="font-black text-slate-900 uppercase tracking-tight">Identity & Security</h4>
            </div>
            <p className="text-[10px] text-indigo-900 font-bold uppercase tracking-widest mb-6">Biometric MFA: Active</p>
            <div className="space-y-3">
              <button className="w-full py-3 bg-white border border-indigo-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all">
                Update Security Keys
              </button>
              <button className="w-full py-3 bg-white border border-indigo-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all">
                View Privacy Policy
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-slate-900 rounded-full mx-auto flex items-center justify-center text-white mb-6">
              <MessageSquare size={24} />
            </div>
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-2">Need Assistance?</h4>
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-6">Contact your assigned trustee for questions about your distributions or documents.</p>
            <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20">
              Message Trustee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BeneficiaryPortal;
