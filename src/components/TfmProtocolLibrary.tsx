import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, Shield, FileText, ExternalLink, Search, CheckCircle2, AlertTriangle, Building2, Landmark, Scale } from 'lucide-react';

interface TfmStandard {
  id: string;
  title: string;
  section: string;
  category: 'Disbursements' | 'Investments' | 'Borrowing' | 'Warrants' | 'Startup';
  summary: string;
  requirements: string[];
  betcCodes?: string[];
}

const TFM_STANDARDS: TfmStandard[] = [
  {
    id: 'TFM-2010',
    title: 'Payee Setup and Maintenance',
    section: 'TFM Vol I, Part 4A, Chapter 4000',
    category: 'Disbursements',
    summary: 'Ensures disbursements are legal, proper, and correct. Federal entities must maintain vigilant internal management controls conforming to Treasury regulations and FASAB standards.',
    requirements: [
      'Compliance with GAO Yellow Book standards',
      'Adherence to Fiscal Service Green and Gold books for ACH/Checks',
      'Mandatory CARS TAS/BETC reporting classification at payment initiation',
      'Strict control of payment flow during budget transitions or debt ceiling constraints'
    ]
  },
  {
    id: 'TFM-3430',
    title: 'Investments Outside the US Treasury',
    section: 'TFM Vol I, Part 2, Chapter 3430',
    category: 'Investments',
    summary: 'Requirements for accountability and custodial responsibility over cash resources entrusted to the federal government but held in non-Treasury accounts.',
    requirements: [
      'Classification into Budgetary vs Nonbudgetary funds',
      'Mandatory recording to specific USSGL accounts',
      'Full accountability and reconciliation control over government-owned funds',
      'Support for government-wide collateral and reporting requirements'
    ],
    betcCodes: ['FHOTXC', 'FHOTXCAJ', 'FHOTXD', 'FHOTXDAJ', 'CNONFSC', 'CNFSCAJ']
  },
  {
    id: 'TFM-4810',
    title: 'Non-Credit Reform Borrowing',
    section: 'TFM Vol I, Part 4, Chapter 4810',
    category: 'Borrowing',
    summary: 'Responsibilities relating to borrowing funds from Treasury for Non-Credit Reform Accounts. Governed by specific Memorandums of Understanding (MOU).',
    requirements: [
      'Establishment of specific MOU between Treasury and Federal Program Agency',
      'Annual renewal of MOUs by September 30th',
      'Mandatory enrollment in CARS and IPAC systems',
      'Adaureliuss limited to immediate cash needs (within 60 calendar days)'
    ]
  },
  {
    id: 'TFM-2025',
    title: 'Warrants & NET Transactions',
    section: 'TFM Vol I, Part 2, Chapter 2025',
    category: 'Warrants',
    summary: 'Procedures for accounting for appropriated amounts by warrant and processing Non-Expenditure Transfers (NETs) between accounts.',
    requirements: [
      '3-5 business day lead time for agency-requested warrants',
      'Mandatory inclusion of TAFS (Treasury Appropriation Fund Symbol)',
      'Processing via CARS Agency Transaction Module (ATM)',
      'Specific BETC code selection based on warrant type (AP, APADV, etc.)'
    ],
    betcCodes: ['AP', 'APADV', 'APIND', 'RSAP', 'RSIND', 'STCR', 'FYCR']
  },
  {
    id: 'TFM-STARTUP',
    title: 'Agency Establishment Startup',
    section: 'TFM Vol I, Part 2, Chapter 2010',
    category: 'Startup',
    summary: 'Financial operations startup procedures for new federal entities and commissions regarding fiscal accounting and reporting.',
    requirements: [
      'Collaboration with OMB for account establishment',
      'Request for Agency Location Code (ALC) - typically 30-day assignment process',
      'Assignment of Treasury Appropriation Fund Symbols (TAFS)',
      'Arranging access to CARS and GTAS (Trial Balance System)'
    ]
  }
];

export default function TfmProtocolLibrary() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredStandards = TFM_STANDARDS.filter(s => 
    (activeCategory === 'All' || s.category === activeCategory) &&
    (s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
     s.summary.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
            <Book className="w-6 h-6 text-indigo-500" /> TFX Regulatory Enclave
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Treasury Financial Manual (TFM) Protocol Integration</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            placeholder="Search Protocols..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none w-full md:w-64 transition-all"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Disbursements', 'Investments', 'Borrowing', 'Warrants', 'Startup'].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
              activeCategory === cat 
                ? 'bg-indigo-500 text-white shadow-[0_0_12px_rgba(99,102,241,0.4)]' 
                : 'bg-slate-900 text-slate-500 hover:text-slate-300 border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredStandards.map((std) => (
            <motion.div
              key={std.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`bg-slate-950/50 border border-slate-800 rounded-2xl overflow-hidden transition-all duration-300 ${
                expandedId === std.id ? 'ring-1 ring-indigo-500/50' : 'hover:border-slate-700'
              }`}
            >
              <div 
                className="p-5 cursor-pointer flex items-start justify-between"
                onClick={() => setExpandedId(expandedId === std.id ? null : std.id)}
              >
                <div className="flex gap-4">
                  <div className={`p-3 rounded-xl ${
                    std.category === 'Disbursements' ? 'bg-emerald-500/10 text-emerald-500' :
                    std.category === 'Investments' ? 'bg-amber-500/10 text-amber-500' :
                    std.category === 'Borrowing' ? 'bg-indigo-500/10 text-indigo-500' :
                    std.category === 'Warrants' ? 'bg-rose-500/10 text-rose-500' :
                    'bg-slate-500/10 text-slate-500'
                  }`}>
                    {std.category === 'Disbursements' && <Landmark size={20} />}
                    {std.category === 'Investments' && <Building2 size={20} />}
                    {std.category === 'Borrowing' && <Scale size={20} />}
                    {std.category === 'Warrants' && <FileText size={20} />}
                    {std.category === 'Startup' && <Shield size={20} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black text-slate-600 font-mono uppercase tracking-widest">{std.id}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-800" />
                      <span className="text-[9px] font-black text-indigo-400 font-mono uppercase tracking-widest">{std.category}</span>
                    </div>
                    <h3 className="text-sm font-black text-white uppercase tracking-tight">{std.title}</h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{std.section}</p>
                  </div>
                </div>
                <div className="p-2 text-slate-600">
                  <ExternalLink size={14} />
                </div>
              </div>

              <AnimatePresence>
                {expandedId === std.id && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-0 space-y-4">
                      <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                          "{std.summary}"
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <CheckCircle2 size={12} className="text-emerald-500" /> Compliance Requirements
                          </h4>
                          <ul className="space-y-2">
                            {std.requirements.map((req, i) => (
                              <li key={i} className="flex items-start gap-2 text-[10px] text-slate-400 leading-tight">
                                <span className="w-1 h-1 rounded-full bg-indigo-500 mt-1 shrink-0" />
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {std.betcCodes && (
                          <div className="space-y-2">
                            <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <AlertTriangle size={12} className="text-amber-500" /> Associated BETC Codes
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {std.betcCodes.map(code => (
                                <span key={code} className="px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[9px] font-mono font-bold text-indigo-400">
                                  {code}
                                </span>
                              ))}
                            </div>
                            <p className="text-[8px] text-slate-600 font-mono italic mt-2">
                              * Mandatory Business Event Type Codes (BETC) for CARS transaction processing.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredStandards.length === 0 && (
        <div className="p-12 text-center space-y-4">
          <Book className="w-12 h-12 text-slate-800 mx-auto" />
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest font-mono">No matching standards found</p>
        </div>
      )}
    </div>
  );
}
