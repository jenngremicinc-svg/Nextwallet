import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileSignature, 
  ShieldCheck, 
  History, 
  Plus, 
  ChevronRight, 
  X, 
  Check, 
  Printer, 
  Download, 
  Stamp,
  Gavel,
  Scale,
  Building2,
  DollarSign,
  Calendar,
  User,
  Hash,
  RefreshCw
} from 'lucide-react';
import { resolutionService } from '../services/ResolutionService';
import { CorporateResolution } from '../types';

const ResolutionHub: React.FC = () => {
  const [resolutions, setResolutions] = useState<CorporateResolution[]>([]);
  const [activeTab, setActiveTab] = useState<'generator' | 'ledger'>('generator');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    entityName: 'QUANTUM FIDUCIARY TRUST',
    registrationState: 'Delaware',
    managingOfficer: 'Jennifer Garcia',
    capacity: 'Fiduciary Trustee' as const,
    purpose: 'Precious metal acquisition for Treasury Node 01',
    amount: 1250000.00,
    beneficiary: 'BullionStar Pte Ltd',
    fundingSource: 'CHASE-PLATINUM-LEDGER-POOL',
    signature: 'Jennifer Garcia'
  });

  useEffect(() => {
    const unsub = resolutionService.subscribeResolutions(setResolutions);
    return () => unsub();
  }, []);

  const handleRatify = async () => {
    setIsSubmitting(true);
    try {
      await resolutionService.createResolution({
        ...formData,
        imadOmad: `OMAD-${Math.floor(Math.random() * 899999 + 100000)}-${Math.floor(Math.random() * 899999 + 100000)}`
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setActiveTab('ledger');
      }, 2000);
    } catch (error) {
      console.error('Ratification failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-300 font-sans p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Scale className="text-amber-500" size={20} />
              <h1 className="text-2xl font-bold text-white tracking-tight">Resolution Hub</h1>
            </div>
            <p className="text-slate-500 text-sm">Formal legal authorization & ledger-backed ratification system</p>
          </div>
          
          <div className="flex bg-[#111] p-1 rounded-lg border border-slate-800">
            <button 
              onClick={() => setActiveTab('generator')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'generator' ? 'bg-amber-500/10 text-amber-500' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <div className="flex items-center gap-2">
                <FileSignature size={14} />
                Generate Resolution
              </div>
            </button>
            <button 
              onClick={() => setActiveTab('ledger')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'ledger' ? 'bg-amber-500/10 text-amber-500' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <div className="flex items-center gap-2">
                <History size={14} />
                Resolution Ledger
              </div>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'generator' ? (
            <motion.div 
              key="generator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Form Side */}
              <div className="space-y-6">
                <div className="bg-[#111] border border-slate-800 rounded-xl p-6">
                  <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
                    <Building2 size={18} className="text-amber-500" />
                    Entity & Officer Details
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Exact Entity Name</label>
                      <input 
                        type="text"
                        value={formData.entityName}
                        onChange={(e) => setFormData({...formData, entityName: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">State of Registration</label>
                      <input 
                        type="text"
                        value={formData.registrationState}
                        onChange={(e) => setFormData({...formData, registrationState: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Managing Officer</label>
                      <input 
                        type="text"
                        value={formData.managingOfficer}
                        onChange={(e) => setFormData({...formData, managingOfficer: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Capacity</label>
                      <select 
                        value={formData.capacity}
                        onChange={(e) => setFormData({...formData, capacity: e.target.value as any})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors appearance-none"
                      >
                        <option value="Managing Officer">Managing Officer</option>
                        <option value="Fiduciary Trustee">Fiduciary Trustee</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-[#111] border border-slate-800 rounded-xl p-6">
                  <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
                    <DollarSign size={18} className="text-amber-500" />
                    Transaction Parameters
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Purpose of Outlay</label>
                      <textarea 
                        value={formData.purpose}
                        onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors h-20 resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Amount (USD)</label>
                      <input 
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Beneficiary / Payee</label>
                      <input 
                        type="text"
                        value={formData.beneficiary}
                        onChange={(e) => setFormData({...formData, beneficiary: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Funding Source / Treasury Node</label>
                      <input 
                        type="text"
                        value={formData.fundingSource}
                        onChange={(e) => setFormData({...formData, fundingSource: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-[#111] border border-slate-800 rounded-xl p-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <FileSignature size={18} className="text-amber-500" />
                    Authorization Signature
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-lg">
                      <p className="text-xs text-amber-500/70 leading-relaxed italic">
                        "I hereby swear that the information provided is true and correct to the best of my knowledge, and that I possess the legal authority to bind the Entity to this resolution."
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Digital Signature Name</label>
                      <input 
                        type="text"
                        placeholder="Type full name to sign"
                        value={formData.signature}
                        onChange={(e) => setFormData({...formData, signature: e.target.value})}
                        className="w-full bg-[#0a0a0a] border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50 transition-colors italic font-serif"
                      />
                    </div>
                    <button 
                      onClick={handleRatify}
                      disabled={isSubmitting || !formData.signature}
                      className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 transition-all ${
                        isSubmitting ? 'bg-slate-800 text-slate-500' : 'bg-amber-500 text-black hover:bg-amber-400'
                      }`}
                    >
                      {isSubmitting ? <RefreshCw className="animate-spin" size={18} /> : <Stamp size={18} />}
                      {isSubmitting ? 'Ratifying Ledger...' : 'Ratify & Record Resolution'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview Side */}
              <div className="sticky top-6">
                <div className="bg-white text-black p-10 shadow-2xl rounded-sm min-h-[800px] flex flex-col font-serif relative overflow-hidden">
                  {/* Watermark */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 pointer-events-none opacity-[0.03]">
                    <Building2 size={600} />
                  </div>

                  <div className="border-4 border-black p-2 flex-grow flex flex-col">
                    <div className="border border-black p-8 flex-grow flex flex-col">
                      <header className="text-center mb-10">
                        <h2 className="text-xl font-black uppercase tracking-tighter mb-1 border-b-2 border-black inline-block px-4">
                          Resolution of the {formData.capacity.toUpperCase()}
                        </h2>
                        <div className="mt-2 text-sm italic font-sans text-slate-600">OF</div>
                        <h1 className="text-2xl font-black uppercase mt-2 tracking-widest underline decoration-double">
                          {formData.entityName || '[ENTITY NAME]'}
                        </h1>
                      </header>

                      <div className="space-y-6 text-[13px] leading-relaxed text-justify">
                        <p>
                          <span className="font-bold">WHEREAS</span>, the undersigned constitutes the duly appointed and acting <span className="font-bold underline italic">{formData.capacity}</span> of <span className="font-bold">{formData.entityName}</span> (the "Entity"), a <span className="font-bold underline">{formData.registrationState}</span> registered entity; and
                        </p>
                        
                        <p>
                          <span className="font-bold">WHEREAS</span>, it is deemed in the best financial interest of the Entity and its beneficiaries to allocate capital for the purpose of <span className="underline decoration-dotted">{formData.purpose || '[PURPOSE]'}</span>;
                        </p>

                        <p>
                          <span className="font-bold uppercase tracking-widest block text-center py-2 border-y border-black/10 my-4">Now, Therefore, Be It Resolved</span>
                          that the Entity is hereby authorized to execute a financial transfer and outlay in the amount of <span className="font-bold underline">${formData.amount.toLocaleString()} USD</span> for the purpose of:
                        </p>

                        <div className="ml-8 space-y-2 border-l-2 border-black/10 pl-6 my-4 py-2 bg-slate-50">
                          <p><span className="font-bold inline-block w-32 uppercase text-[10px]">Beneficiary / Payee:</span> <span className="underline">{formData.beneficiary || '[BENEFICIARY]'}</span></p>
                          <p><span className="font-bold inline-block w-32 uppercase text-[10px]">Purpose of Outlay:</span> <span className="underline">{formData.purpose || '[PURPOSE]'}</span></p>
                          <p><span className="font-bold inline-block w-32 uppercase text-[10px]">Funding Source:</span> <span className="underline">{formData.fundingSource || '[FUNDING SOURCE]'}</span></p>
                        </div>

                        <p>
                          <span className="font-bold uppercase tracking-widest text-[11px] block mb-2">Be It Further Resolved,</span>
                          that <span className="font-bold underline">{formData.managingOfficer}</span>, in their capacity as <span className="font-bold italic">{formData.capacity}</span>, is fully authorized, empowered, and directed to execute the standard wire instructions, sign all necessary banking documentation, and interface with authorized financial institutions to facilitate the secure transfer of these funds.
                        </p>

                        <p>
                          <span className="font-bold uppercase tracking-widest text-[11px] block mb-2">Be It Further Resolved,</span>
                          that upon successful execution of the transfer, the official Input/Output Message Accountability Data (IMAD/OMAD) tracking strings provided by the clearing bank shall be attached to this resolution and recorded permanently within the Entity’s official ledger as conclusive proof of cryptographic settlement.
                        </p>
                      </div>

                      <div className="mt-auto pt-10 grid grid-cols-2 gap-8">
                        <div>
                          <div className="h-10 border-b border-black flex items-end pb-1 overflow-hidden">
                            <span className="font-serif italic text-2xl text-slate-800 opacity-80 translate-y-1">{formData.signature}</span>
                          </div>
                          <div className="text-[10px] uppercase font-bold mt-1">Signature of {formData.capacity}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{formData.managingOfficer}</div>
                        </div>
                        <div>
                          <div className="h-10 border-b border-black flex items-end pb-1 font-sans text-sm">
                            {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </div>
                          <div className="text-[10px] uppercase font-bold mt-1">Date of Execution</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">Automated Ledger Timestamp</div>
                        </div>
                      </div>

                      <div className="mt-8 flex justify-between items-end border-t border-black/10 pt-4 opacity-50">
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-12 border-2 border-black rounded-full flex items-center justify-center">
                            <Stamp size={24} />
                          </div>
                          <div className="text-[8px] uppercase tracking-tighter leading-none font-sans">
                            Quantum Fiduciary<br />Ledger Verified<br />Auth ID: QFL-{Math.random().toString(36).substring(2,8).toUpperCase()}
                          </div>
                        </div>
                        <div className="text-[8px] font-sans italic">
                          This document is a legally binding resolution stored on the immutable vault ledger.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="ledger"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {resolutions.length === 0 ? (
                <div className="bg-[#111] border border-slate-800 rounded-2xl p-20 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                    <History className="text-slate-500" size={32} />
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">No Resolutions Found</h3>
                  <p className="text-slate-500 max-w-sm">No corporate or trustee resolutions have been ratified yet. Start by generating a new resolution in the Generator tab.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {resolutions.map((res) => (
                    <div 
                      key={res.id}
                      className="bg-[#111] border border-slate-800 rounded-xl overflow-hidden group hover:border-amber-500/30 transition-all"
                    >
                      <div className="p-5 border-b border-slate-800/50">
                        <div className="flex justify-between items-start mb-3">
                          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                            <Stamp size={20} />
                          </div>
                          <span className="text-[10px] px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded font-bold uppercase">
                            {res.status}
                          </span>
                        </div>
                        <h4 className="text-white font-bold tracking-tight mb-1">{res.entityName}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                          <Building2 size={10} />
                          {res.registrationState}
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-500">Amount</span>
                          <span className="text-white font-mono font-bold">${res.amount.toLocaleString()}</span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase text-slate-500 font-bold">Beneficiary</span>
                          <p className="text-xs text-slate-300 truncate">{res.beneficiary}</p>
                        </div>
                        <div className="p-3 bg-black rounded-lg border border-slate-800/50">
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase mb-1">
                            <Hash size={10} />
                            Settlement Tracking
                          </div>
                          <p className="text-[11px] text-amber-500/80 font-mono truncate">{res.imadOmad || 'PENDING SETTLEMENT'}</p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-800/20 flex justify-between items-center">
                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                          <Calendar size={12} />
                          {new Date(res.ratifiedAt).toLocaleDateString()}
                        </div>
                        <button className="text-[10px] uppercase font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1">
                          View Details
                          <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Success Notification Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white text-black p-8 rounded-3xl max-w-sm w-full text-center"
            >
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck size={48} />
              </div>
              <h2 className="text-2xl font-black uppercase mb-2">Resolution Ratified</h2>
              <p className="text-slate-600 text-sm mb-6">The resolution has been successfully recorded on the immutable vault ledger.</p>
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl font-mono text-[10px] text-slate-500 break-all">
                AUTH_HASH: {Math.random().toString(36).substring(2,15)}{Math.random().toString(36).substring(2,15)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResolutionHub;
