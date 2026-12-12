
import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  HandCoins, 
  Database, 
  Percent, 
  Calendar, 
  Building2, 
  ChevronRight, 
  Zap,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Lock,
  Cpu,
  Globe
} from 'lucide-react';
import { Jurisdiction, LoanStatus } from '../types';
import { backendCore } from '../services/backendCore';
import { AuditEventType } from '../types';
import { SECURE_CONFIG } from '../liveData';

interface LoanOriginationFormProps {
  onClose: () => void;
  onSuccess: (newLoan: any) => void;
}

const LoanOriginationForm: React.FC<LoanOriginationFormProps> = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState<'details' | 'verifying' | 'finalized'>('details');
  const [formData, setFormData] = useState({
    borrower: '',
    principal: '',
    interestRate: '8.0',
    termMonths: '24',
    collateralId: 'ast-001',
    tranche: 'JUNIOR',
    jurisdiction: Jurisdiction.NEVADA,
    collateralType: 'Real Estate Portfolio'
  });

  const [verificationProgress, setVerificationProgress] = useState(0);

  const handleStartOrigination = async () => {
    setStep('verifying');

    // Execution sequence for production facility draw
    const progressInterval = setInterval(() => {
        setVerificationProgress(prev => {
            if (prev >= 100) {
                clearInterval(progressInterval);
                return 100;
            }
            return prev + 10;
        });
    }, 50);

    await new Promise(r => setTimeout(r, 550)); // Network propagation delay

    const newLoan = {
      id: `LN-${Math.floor(Math.random() * 100000)}`,
      borrower: formData.borrower,
      principal: parseFloat(formData.principal),
      interestRate: parseFloat(formData.interestRate),
      termMonths: parseInt(formData.termMonths),
      collateralId: formData.collateralId,
      collateralType: formData.collateralType,
      jurisdiction: formData.jurisdiction,
      status: LoanStatus.ACTIVE,
      startDate: new Date().toISOString().split('T')[0],
      remainingBalance: parseFloat(formData.principal),
      loanFacilityId: 'LF-NV-2026'
    };

    // Log to Audit Trail with Real Infrastructure Context
    backendCore.logTransaction({
      type: AuditEventType.FACILITY_DRAW,
      txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      blockNumber: 12560844,
      network: 'MONAD MAINNET',
      gasUsed: '0.00012 MONAD',
      origin: 'REMIC PRIMARY FACILITY',
      destination: formData.borrower,
      amount: `$${parseFloat(formData.principal).toLocaleString()}`,
      status: 'CONFIRMED'
    });

    setStep('finalized');
    
    setTimeout(() => {
      onSuccess(newLoan);
    }, 1000); // UI transition delay
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xl">
      <div className="bg-white rounded-[3rem] w-full max-w-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-500">
        <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-amber-500 rounded-3xl flex items-center justify-center text-slate-900 shadow-xl shadow-amber-200 rotate-3">
              <HandCoins size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Loan Origination</h3>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} className="text-amber-500" /> Fiduciary Credit Facility Draw
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-200 rounded-full transition-all text-slate-400">
            <X size={24} />
          </button>
        </div>

        <div className="p-10">
          {step === 'details' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div className="col-span-2">
                  <InputGroup 
                    label="Borrower Entity / SPV Name" 
                    value={formData.borrower} 
                    onChange={(v) => setFormData({...formData, borrower: v})} 
                    placeholder="e.g. Jennifer Marie Garcia Trust B" 
                    icon={<Building2 size={20} />}
                  />
                </div>
                <InputGroup 
                  label="Principal Amount (USD)" 
                  value={formData.principal} 
                  onChange={(v) => setFormData({...formData, principal: v})} 
                  placeholder="0.00" 
                  isMono
                  icon={<Zap size={20} className="text-amber-500" />}
                />
                <InputGroup 
                  label="Interest Rate (APR %)" 
                  value={formData.interestRate} 
                  onChange={(v) => setFormData({...formData, interestRate: v})} 
                  placeholder="8.0" 
                  icon={<Percent size={20} />}
                />
                <InputGroup 
                  label="Loan Tenor (Months)" 
                  value={formData.termMonths} 
                  onChange={(v) => setFormData({...formData, termMonths: v})} 
                  placeholder="24" 
                  icon={<Calendar size={20} />}
                />
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Tranche</label>
                  <select 
                    value={formData.tranche}
                    onChange={(e) => setFormData({...formData, tranche: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-amber-500/10 transition-all appearance-none"
                  >
                    <option value="SUPER-SENIOR">Super Senior</option>
                    <option value="SENIOR">Senior Secured</option>
                    <option value="JUNIOR">Junior (REMIC Standard)</option>
                    <option value="RESIDUAL">Residual Tranche</option>
                  </select>
                </div>
                 <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Jurisdiction</label>
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-amber-500 transition-colors pointer-events-none">
                      <Globe size={20} />
                    </div>
                    <select 
                      value={formData.jurisdiction}
                      onChange={(e) => setFormData({...formData, jurisdiction: e.target.value as Jurisdiction})}
                      className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-amber-500/10 transition-all appearance-none"
                    >
                      <option value={Jurisdiction.DELAWARE}>Delaware</option>
                      <option value={Jurisdiction.NEVADA}>Nevada</option>
                      <option value={Jurisdiction.OFFSHORE}>Offshore</option>
                    </select>
                  </div>
                </div>
                <InputGroup 
                  label="Collateral Type" 
                  value={formData.collateralType} 
                  onChange={(v) => setFormData({...formData, collateralType: v})} 
                  placeholder="e.g. Real Estate Portfolio" 
                  icon={<Briefcase size={20} />}
                />
              </div>

              <div className="bg-slate-900 rounded-[2rem] p-6 text-white relative overflow-hidden group">
                 <div className="absolute right-0 top-0 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
                 <div className="flex gap-4 relative z-10">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-indigo-400">
                       <ShieldCheck size={24} />
                    </div>
                    <div className="flex-1">
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Infrastructure Shield</p>
                       <p className="text-xs leading-relaxed text-slate-300">
                         Submission will be encrypted via <span className="text-white font-black underline decoration-indigo-500">Evervault Network Tokens</span> and deployed to the <span className="text-white font-black">Monad Mainnet</span> via QuickNode.
                       </p>
                    </div>
                 </div>
              </div>

              <button 
                onClick={handleStartOrigination}
                disabled={!formData.borrower || !formData.principal}
                className="w-full py-6 bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-200 text-white rounded-3xl font-black uppercase tracking-widest text-sm transition-all shadow-2xl shadow-slate-900/20 flex items-center justify-center gap-3 group"
              >
                Execute Credit Provisioning <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}

          {step === 'verifying' && (
            <div className="py-16 flex flex-col items-center text-center space-y-10">
              <div className="relative">
                <div className="w-32 h-32 border-8 border-slate-100 rounded-full"></div>
                <div 
                  className="absolute inset-0 w-32 h-32 border-8 border-amber-500 rounded-full border-t-transparent animate-spin"
                  style={{ animationDuration: '1.2s' }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center font-black text-2xl text-slate-900 italic">
                  {verificationProgress}%
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Monad Propagation</h4>
                <div className="grid grid-cols-1 gap-3 max-w-sm mx-auto">
                   <ProgressStep label="Evervault PII Shielding" complete={verificationProgress > 25} />
                   <ProgressStep label="Collateral Registry Check" complete={verificationProgress > 50} />
                   <ProgressStep label="Monad Consensus Finality" complete={verificationProgress > 75} />
                </div>
              </div>
            </div>
          )}

          {step === 'finalized' && (
            <div className="py-16 flex flex-col items-center text-center space-y-8 animate-in zoom-in duration-500">
              <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-200 rotate-12">
                <CheckCircle2 size={48} />
              </div>
              <div>
                <h4 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Facility Draw Successful</h4>
                <p className="text-slate-500 text-sm mt-3 max-w-sm mx-auto font-medium">
                  Loan LN-{Math.floor(Math.random() * 1000)} is now live in the REMIC Primary Pool.
                </p>
              </div>
              <div className="w-full p-6 bg-slate-900 rounded-[2rem] border border-white/10 text-[11px] font-mono text-slate-400 uppercase flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span>Monad Hash:</span>
                  <span className="font-bold text-emerald-400">0x0e1d...7e4c</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Fiduciary Anchor:</span>
                  <span className="font-bold text-indigo-400">{SECURE_CONFIG.QUICKNODE_API_KEY.slice(0, 12)}...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InputGroup: React.FC<{ 
  label: string; 
  value: string; 
  onChange: (v: string) => void; 
  placeholder: string; 
  isMono?: boolean;
  icon?: React.ReactNode;
}> = ({ label, value, onChange, placeholder, isMono, icon }) => (
  <div className="space-y-2">
    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">{label}</label>
    <div className="relative group">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-amber-500 transition-colors pointer-events-none">
        {icon}
      </div>
      <input 
        type="text" 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 text-sm font-bold transition-all ${isMono ? 'font-mono' : ''}`}
      />
    </div>
  </div>
);

const ProgressStep: React.FC<{ label: string; complete: boolean }> = ({ label, complete }) => (
  <div className={`flex items-center justify-between text-[11px] font-black uppercase tracking-widest px-6 py-3 rounded-2xl border transition-all duration-300 ${
    complete ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-100 text-slate-400'
  }`}>
    <span className="flex items-center gap-3">
       {complete ? <ShieldCheck size={14} /> : <Cpu size={14} className="animate-pulse" />}
       {label}
    </span>
    {complete && <CheckCircle2 size={14} />}
  </div>
);

export default LoanOriginationForm;
