
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  FileText, 
  ShieldCheck, 
  ExternalLink,
  Copy,
  Plus,
  Zap,
  Flame,
  User,
  Activity,
  ChevronRight,
  Database,
  Download,
  BookOpen,
  X
} from 'lucide-react';
import { liveDebtInstruments } from '../liveData';

import { downloadFile } from '../lib/download';

const NoteDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [showLegalPreview, setShowLegalPreview] = useState(false);
  const note = liveDebtInstruments.find(n => n.id === id);

  if (!note) {
    return <div className="p-20 text-center text-slate-400 font-mono italic">Note Registry Entry Not Found.</div>;
  }

  const handleDownload = () => {
    const content = `
DEBT INSTRUMENT EXPORT
======================
ID: ${note.id}
CUSIP: ${note.cusip}
ISIN: ${note.isin}
PRINCIPAL: $${note.principal.toLocaleString()}
COUPON: ${note.coupon}%
MATURITY: ${note.maturityDate}
ISSUER: JENNIFER MARIE GARCIA REMIC INC
    `.trim();
    downloadFile(content, `note-${note.id}.txt`);
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <Link to="/depot/ledger" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
          <ArrowLeft size={16} /> Back to Debt Ledger
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">CAF Fiduciary Status:</span>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20 text-[10px] font-bold uppercase">
            <ShieldCheck size={12} /> SECURED PROMISSORY NOTE
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Stats/Actions Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#0f172a] text-white rounded-[2rem] p-8 shadow-2xl border border-slate-800 relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all"></div>
            
            <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8">Asset Actions</h3>
            
            <div className="space-y-6">
              <ActionItem icon={<User size={18}/>} label="Custodian Entity" value="JENNIFER MARIE GARCIA REMIC INC" />
              <ActionItem icon={<Activity size={18}/>} label="Note Status" value={note.status} />
              <div className="pt-4 space-y-3">
                <button 
                  onClick={() => setShowLegalPreview(true)}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-indigo-900/40 flex items-center justify-center gap-2"
                >
                  <BookOpen size={16} /> View Legal Text
                </button>
                <button 
                  onClick={handleDownload}
                  className="w-full py-4 bg-white/5 border border-white/10 text-white hover:bg-white/10 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2"
                >
                  <Download size={16} /> Export PDF
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-500" /> Security Ranks
            </h3>
            <div className="space-y-4">
              <RankItem label="Seniority" value={note.securityProfile} />
              <RankItem label="Decimals" value={note.decimals.toString()} />
              <RankItem label="Mint Date" value={note.mintDate} />
              <RankItem label="Maturity" value={note.maturityDate} />
              <RankItem label="Coupon" value={`${note.coupon}% Fixed`} />
            </div>
          </div>
        </div>

        {/* Center/Right Main Data Column */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                  <Zap size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">{note.id}</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">CUSIP Identification: {note.cusip}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ledger Verified:</span>
                 <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 gap-6">
                <InfoRow label="Registration ID" value={note.isin} />
                <div className="grid grid-cols-2 gap-6">
                  <InfoRow label="Asset Class" value="REMIC Junior Tranche" />
                  <InfoRow label="Frequency" value="Monthly Installments" />
                  <InfoRow label="Payment ID" value="0xf5c8...3835" isAddress />
                  <InfoRow label="Tenor" value={`${note.tenorMonths} Months`} />
                </div>
                <InfoRow label="Issued By" value={note.deployedBy} />
                <InfoRow label="Security Anchor" value={note.txHash} isHash />
                <InfoRow label="Fiduciary Agent" value="031663709 (CAF AGENT)" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
               <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Principal Value</h3>
               <div className="flex items-baseline gap-4">
                 <p className="text-4xl font-black text-emerald-600 tracking-tighter">${note.principal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Face Value USD</p>
               </div>
               <div className="mt-8 pt-8 border-t border-slate-100 grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Monthly Payment</p>
                    <p className="text-lg font-black text-slate-900 font-mono tracking-tighter">${(note.principal * (note.coupon / 100) / 12).toFixed(2)}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Annual Yield</p>
                    <p className="text-lg font-black text-slate-900 font-mono tracking-tighter">${(note.principal * (note.coupon / 100)).toFixed(2)}</p>
                 </div>
               </div>
             </div>

             <div className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-xl relative overflow-hidden flex flex-col justify-between">
               <div className="relative z-10">
                 <h3 className="text-sm font-black uppercase tracking-widest mb-6">Collateral Pool</h3>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase text-slate-500 tracking-widest">
                       <span>Primary Asset Pool</span>
                       <span className="text-white">Active</span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl font-mono text-xs text-slate-300 leading-relaxed">
                       Note secured by Pool Beta Yield assets, including CAFT, JMGR, and CTC tokens.
                    </div>
                 </div>
               </div>
               <button className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all">
                  Audit Collateral Audit
               </button>
             </div>
          </div>
        </div>
      </div>

      {/* Legal Preview Modal */}
      {showLegalPreview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-[2rem] w-full max-w-4xl shadow-2xl relative animate-in fade-in zoom-in duration-300 my-8">
            <button 
              onClick={() => setShowLegalPreview(false)} 
              className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 z-10"
            >
              <X size={24} />
            </button>
            
            <div className="p-12 overflow-y-auto max-h-[85vh] font-mono text-[13px] leading-relaxed text-slate-800">
               <div className="text-center space-y-1 mb-8">
                  <p>════════════════════════════════════════════════════════════════════════</p>
                  <p className="font-bold text-lg">TRUST DEBT NOTE - SECURED PROMISSORY NOTE</p>
                  <p className="font-bold">JENNIFER MARIE GARCIA REMIC INC</p>
                  <p>════════════════════════════════════════════════════════════════════════</p>
               </div>

               <div className="grid grid-cols-2 gap-8 mb-10">
                  <div className="space-y-1">
                     <p><span className="inline-block w-32 font-bold">CUSIP:</span> {note.cusip}</p>
                     <p><span className="inline-block w-32 font-bold">CERTIFICATE NO:</span> {note.id}</p>
                     <p><span className="inline-block w-32 font-bold">TRANCHE:</span> {note.tranche}</p>
                  </div>
                  <div className="space-y-1">
                     <p><span className="inline-block w-32 font-bold">PRINCIPAL:</span> ${note.principal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                     <p><span className="inline-block w-32 font-bold">COUPON:</span> {note.coupon}% per annum</p>
                     <p><span className="inline-block w-32 font-bold">PAYMENT:</span> Monthly</p>
                  </div>
               </div>

               <div className="mb-8">
                  <p><span className="inline-block w-32 font-bold">ISSUE DATE:</span> {note.mintDate}</p>
                  <p><span className="inline-block w-32 font-bold">MATURITY:</span> {note.maturityDate}</p>
               </div>

               <p className="mb-8">FOR VALUE RECEIVED, the undersigned (the "Borrower") promises to pay to JENNIFER MARIE GARCIA REMIC INC (the "Lender"), or order, the principal sum of ${note.principal.toLocaleString(undefined, { minimumFractionDigits: 2 })} together with interest thereon at the rate of {note.coupon} percent ({note.coupon}%) per annum.</p>

               <div className="space-y-6">
                  <div>
                    <p className="font-bold">1. PAYMENT TERMS</p>
                    <p>Monthly payments of interest shall be made on the monthly payment date, beginning on the first such date following the Issue Date. All payments shall be applied first to accrued interest, then to principal.</p>
                  </div>
                  <div>
                    <p className="font-bold">2. INTEREST CALCULATION</p>
                    <p>Interest shall be calculated on the unpaid principal balance from time to time outstanding, computed on the basis of a 360-day year and actual days elapsed.</p>
                  </div>
                  <div>
                    <p className="font-bold">3. MATURITY</p>
                    <p>The entire unpaid principal balance, together with all accrued and unpaid interest, shall be due and payable in full on {note.maturityDate} (the "Maturity Date").</p>
                  </div>
                  <div>
                    <p className="font-bold">4. SECURITY</p>
                    <p>This Note is secured by the assets of Jennifer Marie Garcia REMIC Trust - Primary Pool (Pool Type: Multi-Asset REMIC), including but not limited to CAFT Tokens, JMGR Tokens, and CTC Tokens, as well as UCC-1 Financing Statements and related collateral.</p>
                  </div>
                  <div>
                    <p className="font-bold">5. GOVERNING LAW</p>
                    <p>This Note shall be governed by and construed in accordance with the laws of the State of Nevada, without regard to conflicts of law principles.</p>
                  </div>
                  <div>
                    <p className="font-bold">6. TAX TREATMENT</p>
                    <p>This Note represents a beneficial interest in a Real Estate Mortgage Investment Conduit (REMIC) as defined under IRC Section 860D. Tax reporting shall be in accordance with REMIC regulations.</p>
                  </div>
               </div>

               <div className="mt-12 text-center">
                  <p>════════════════════════════════════════════════════════════════════════</p>
                  <p className="font-bold">EXECUTED AS OF {note.mintDate.toUpperCase()}</p>
                  <div className="mt-8 flex justify-center">
                     <div className="text-center">
                        <p className="italic font-serif text-lg mb-2 underline decoration-indigo-400">Jennifer Marie Garcia</p>
                        <p className="font-bold">JENNIFER MARIE GARCIA REMIC INC</p>
                        <p className="text-xs">Principal/Director</p>
                     </div>
                  </div>
                  <p className="mt-8">════════════════════════════════════════════════════════════════════════</p>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ActionItem: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex gap-4">
    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
      {icon}
    </div>
    <div className="flex-1 overflow-hidden">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-bold text-slate-100 truncate">{value}</p>
    </div>
  </div>
);

const RankItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    <span className="text-xs font-black text-slate-900">{value}</span>
  </div>
);

const InfoRow: React.FC<{ label: string; value: string; isAddress?: boolean; isHash?: boolean }> = ({ label, value, isAddress, isHash }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 py-4 border-b border-slate-100 last:border-0 items-center group">
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    <div className="md:col-span-2 flex items-center justify-between gap-4 overflow-hidden">
      <span className={`text-sm font-bold truncate ${isAddress || isHash ? 'font-mono text-slate-500' : 'text-slate-900'}`}>
        {value}
      </span>
      {(isAddress || isHash) && (
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Copy size={14} className="text-slate-400 hover:text-indigo-600 cursor-pointer" onClick={() => navigator.clipboard.writeText(value)} />
          <ExternalLink size={14} className="text-slate-400 hover:text-indigo-600 cursor-pointer" />
        </div>
      )}
    </div>
  </div>
);

export default NoteDetail;
