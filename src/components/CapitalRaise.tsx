import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText, TrendingUp, Users, Shield, Plus, Check, Download, Layers, Settings, ArrowUpRight,
  ChevronRight, PieChart as PieIcon, DollarSign, Briefcase, Award, FolderLock, Key, Send
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

interface InvestorCommitment {
  id: string;
  name: string;
  fund: string;
  stage: 'INITIAL_CONTACT' | 'DILIGENCE' | 'TERM_SHEET_ISSUED' | 'CLOSED_SETTLED';
  amount: number;
  contactEmail: string;
}

interface DataRoomDoc {
  id: string;
  name: string;
  type: string;
  size: string;
  classification: 'CONFIDENTIAL' | 'PROPRIETARY' | 'PUBLIC';
  synchronized: boolean;
}

export default function CapitalRaise() {
  const [activeSubTab, setActiveSubTab] = useState<'tracker' | 'materials' | 'structuring' | 'dataroom'>('tracker');

  // 1. Investor Tracker State
  const [investors, setInvestors] = useState<InvestorCommitment[]>([
  ]);

  const [newInvName, setNewInvName] = useState('');
  const [newInvFund, setNewInvFund] = useState('');
  const [newInvAmount, setNewInvAmount] = useState('1000000');
  const [newInvStage, setNewInvStage] = useState<'INITIAL_CONTACT' | 'DILIGENCE' | 'TERM_SHEET_ISSUED' | 'CLOSED_SETTLED'>('INITIAL_CONTACT');

  // 2. Security Structuring State
  const [raiseAmount, setRaiseAmount] = useState(10000000); // 10M default target
  const [preMoneyVal, setPreMoneyVal] = useState(40000000); // 40M pre-money
  const [securityType, setSecurityType] = useState<'SAFE' | 'CONVERTIBLE_NOTE' | 'PREFERRED_EQUITY'>('PREFERRED_EQUITY');
  const [interestRate, setInterestRate] = useState(6); // 6% convertible note
  const [safeDiscount, setSafeDiscount] = useState(20); // 20% discount

  // Calculated Metrics
  const postMoneyVal = preMoneyVal + raiseAmount;
  const investorOwnership = (raiseAmount / postMoneyVal) * 100;
  const founderOwnership = 100 - investorOwnership;

  const capitalStackData = [
    { name: 'Founders / Existing Holders', value: founderOwnership, color: '#6366f1' },
    { name: 'New Investors Stack', value: investorOwnership, color: '#10b981' }
  ];

  // 3. Pitch Deck / Institutional Materials Builder
  const [deckTheme, setDeckTheme] = useState('Cosmic Slate');
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    {
      title: '1. Executive Summary',
      problem: 'Enterprise cash concentration across instant rails requires non-custodial cryptographic guarantees.',
      solution: 'Payment Galaxy™ acts as the high-availability failover router leveraging FIPS 140-3 HSM Enclaves.'
    },
    {
      title: '2. Market Opportunity',
      problem: 'Legacy banks charge 1.5-3% interchange on credit card rails.',
      solution: 'Direct RTP/FedNow settlement clears bank-to-bank for 0% processing fees.'
    },
    {
      title: '3. Strategic Traction',
      problem: 'Complex audit trails impede regulatory compliance filing timelines.',
      solution: 'ISO 20022 unified pain.001 metadata guarantees instant matching & auto-reconciliation.'
    }
  ];

  // 4. Data Room Documents
  const [dataRoomDocs, setDataRoomDocs] = useState<DataRoomDoc[]>([
    { id: 'DRD-01', name: 'Sovereign_Trust_OS_Investment_Summary.pdf', type: 'Investment Memo', size: '4.8 MB', classification: 'CONFIDENTIAL', synchronized: true },
    { id: 'DRD-02', name: 'Consolidated_Financial_Model_Q2_Projection.xlsx', type: 'Financial Model', size: '12.4 MB', classification: 'PROPRIETARY', synchronized: true },
    { id: 'DRD-03', name: 'Luna_K7_HSM_FIPS_Level_4_Compliance_Review.pdf', type: 'Technical Review', size: '8.2 MB', classification: 'PROPRIETARY', synchronized: true },
    { id: 'DRD-04', name: 'Standard_Series_Seed_Preferred_Share_Terms.docx', type: 'Legal Template', size: '1.5 MB', classification: 'CONFIDENTIAL', synchronized: true }
  ]);

  const handleAddInvestor = () => {
    if (!newInvName || !newInvFund) return;
    const newInv: InvestorCommitment = {
      id: `INV-${Math.floor(10 + Math.random() * 90)}`,
      name: newInvName,
      fund: newInvFund,
      stage: newInvStage,
      amount: Number(newInvAmount),
      contactEmail: 'dealflow@' + newInvFund.toLowerCase().replace(/[^a-z]/g, '') + '.com'
    };
    setInvestors([...investors, newInv]);
    setNewInvName('');
    setNewInvFund('');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp size={24} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Sovereign Capital Console™</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            End-to-End Capital Raise Management, Securities Structuring, and Institutional Investor Data Rooms
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
          <button
            onClick={() => setActiveSubTab('tracker')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'tracker'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Investor Pipeline
          </button>
          <button
            onClick={() => setActiveSubTab('structuring')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'structuring'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Securities Structuring
          </button>
          <button
            onClick={() => setActiveSubTab('materials')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'materials'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Institutional Decks
          </button>
          <button
            onClick={() => setActiveSubTab('dataroom')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'dataroom'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Confidential Data Room
          </button>
        </div>
      </div>

      {/* Content Sections */}
      <AnimatePresence mode="wait">
        {/* SUBTAB: INVESTOR PIPELINE */}
        {activeSubTab === 'tracker' && (
          <motion.div
            key="tracker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Active Pipeline Board */}
            <div className="lg:col-span-2 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Users size={18} className="text-emerald-400" />
                Active Institutional Dealflow
              </h2>
              <p className="text-xs text-slate-400">
                Track status and indicative commitment values for high-net-worth sovereign allocators.
              </p>

              <div className="space-y-3 overflow-y-auto max-h-[380px]">
                {investors.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 flex justify-between items-center hover:bg-slate-900/60 transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">{inv.name}</span>
                        <span className="text-xs text-slate-400">({inv.fund})</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">{inv.contactEmail}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="block text-sm font-bold font-mono text-slate-100">
                          ${inv.amount.toLocaleString()}
                        </span>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded ${
                            inv.stage === 'CLOSED_SETTLED'
                              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                              : inv.stage === 'TERM_SHEET_ISSUED'
                              ? 'border-indigo-500/20 bg-indigo-500/10 text-indigo-400'
                              : inv.stage === 'DILIGENCE'
                              ? 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                              : 'border-slate-700 bg-slate-800 text-slate-400'
                          }`}
                        >
                          {inv.stage.replace('_', ' ')}
                        </span>
                      </div>
                      <ChevronRight size={16} className="text-slate-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pipeline Onboarding Panel */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                  <Plus size={18} className="text-emerald-400" />
                  Onboard Investor Lead
                </h2>
                <p className="text-xs text-slate-400 mb-4">
                  Register pre-vetted institutional leads for primary securities issuance campaigns.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Lead Partner Name
                    </label>
                    <input
                      type="text"
                      value={newInvName}
                      onChange={(e) => setNewInvName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="e.g. Kenji Tanaka"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Fund / Entity Name
                    </label>
                    <input
                      type="text"
                      value={newInvFund}
                      onChange={(e) => setNewInvFund(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                      placeholder="e.g. Apex Sovereign Trust"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Target Commitment (USD)
                    </label>
                    <input
                      type="number"
                      value={newInvAmount}
                      onChange={(e) => setNewInvAmount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Initial Deal Stage
                    </label>
                    <select
                      value={newInvStage}
                      onChange={(e: any) => setNewInvStage(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="INITIAL_CONTACT">Initial Contact</option>
                      <option value="DILIGENCE">Due Diligence</option>
                      <option value="TERM_SHEET_ISSUED">Term Sheet Issued</option>
                      <option value="CLOSED_SETTLED">Closed & Settled</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                onClick={handleAddInvestor}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-all"
              >
                Log Pipeline Lead
              </button>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: SECURITIES STRUCTURING */}
        {activeSubTab === 'structuring' && (
          <motion.div
            key="structuring"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Input Parameters */}
            <div className="lg:col-span-5 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Settings size={18} className="text-emerald-400" />
                Capital Stack & Dilution Modeler
              </h2>
              <p className="text-xs text-slate-400">
                Structure security vehicles (SAFE, Notes, Shares) to establish clean cap-stack boundaries.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Security Architecture
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setSecurityType('PREFERRED_EQUITY')}
                      className={`py-2 rounded-lg border text-center transition-all text-xs font-medium ${
                        securityType === 'PREFERRED_EQUITY'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Preferred Equity
                    </button>
                    <button
                      onClick={() => setSecurityType('SAFE')}
                      className={`py-2 rounded-lg border text-center transition-all text-xs font-medium ${
                        securityType === 'SAFE'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      YC SAFE
                    </button>
                    <button
                      onClick={() => setSecurityType('CONVERTIBLE_NOTE')}
                      className={`py-2 rounded-lg border text-center transition-all text-xs font-medium ${
                        securityType === 'CONVERTIBLE_NOTE'
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      Conv. Note
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Target Campaign Size (USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-500 text-sm">$</span>
                    <input
                      type="number"
                      value={raiseAmount}
                      onChange={(e) => setRaiseAmount(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Pre-Money Valuation (USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-500 text-sm">$</span>
                    <input
                      type="number"
                      value={preMoneyVal}
                      onChange={(e) => setPreMoneyVal(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </div>

                {securityType === 'CONVERTIBLE_NOTE' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Convertible Interest Rate (%)
                    </label>
                    <input
                      type="number"
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                )}

                {securityType === 'SAFE' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      SAFE Valuation Cap Discount (%)
                    </label>
                    <input
                      type="number"
                      value={safeDiscount}
                      onChange={(e) => setSafeDiscount(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Live dilutive simulation & cap graph */}
            <div className="lg:col-span-7 bg-slate-950/55 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2 mb-1">
                  <PieIcon size={18} className="text-emerald-400" />
                  Post-Money Cap Distribution Projections
                </h2>
                <p className="text-xs text-slate-400">
                  Calculation based on clean pre-money valuation parameters.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 items-center">
                  <div className="h-44 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={capitalStackData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {capitalStackData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 uppercase font-mono block">Founder Allocation</span>
                      <p className="text-base font-bold text-indigo-400">{founderOwnership.toFixed(2)}%</p>
                      <p className="text-[10px] text-slate-400">Value Pool: ${(preMoneyVal).toLocaleString()}</p>
                    </div>

                    <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 uppercase font-mono block">New Dilutive Space</span>
                      <p className="text-base font-bold text-emerald-400">{investorOwnership.toFixed(2)}%</p>
                      <p className="text-[10px] text-slate-400">Value Pool: ${raiseAmount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="text-slate-500 uppercase font-mono text-[9px] block">Post-Valuation Cap</span>
                  <p className="font-bold text-white font-mono">${postMoneyVal.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-mono text-[9px] block">Security Vehicle</span>
                  <p className="font-bold text-emerald-400 font-mono">{securityType.replace('_', ' ')}</p>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-mono text-[9px] block">Dilution Rate</span>
                  <p className="font-bold text-indigo-400 font-mono">{investorOwnership.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: INSTITUTIONAL DECKS */}
        {activeSubTab === 'materials' && (
          <motion.div
            key="materials"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Visual Slide Workspace */}
            <div className="lg:col-span-8 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                  <Award size={18} className="text-emerald-400" />
                  Guided Pitch Presentation Builder
                </h2>
                <div className="flex gap-1 text-xs">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`px-2 py-1 rounded font-mono ${
                        activeSlide === idx ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Presentation Slide Preview */}
              <div className="border border-slate-800 bg-slate-950 rounded-xl p-8 min-h-[260px] flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-4 right-4 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-bold tracking-wider font-mono">
                  {deckTheme} Theme
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Institutional Slides</span>
                  <h3 className="text-xl font-bold text-white tracking-tight">{slides[activeSlide].title}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg">
                      <span className="text-[9px] text-amber-400 uppercase font-mono block mb-1">Observed Friction</span>
                      <p className="text-xs text-slate-300 leading-relaxed">{slides[activeSlide].problem}</p>
                    </div>

                    <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-lg">
                      <span className="text-[9px] text-emerald-400 uppercase font-mono block mb-1">Platform Resolution</span>
                      <p className="text-xs text-slate-300 leading-relaxed">{slides[activeSlide].solution}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-900/80 pt-4 flex justify-between text-[10px] text-slate-500 font-mono uppercase">
                  <span>Sovereign Fund Materials</span>
                  <span>Slide {activeSlide + 1} of {slides.length}</span>
                </div>
              </div>
            </div>

            {/* Deck Themes & Export Options */}
            <div className="lg:col-span-4 bg-slate-950/55 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2 mb-2">
                  <Download size={18} className="text-emerald-400" />
                  Presentation Export Hub
                </h2>
                <p className="text-xs text-slate-400">
                  Compile and export pre-vetted presentation decks mapped directly to your active sovereign trust configurations.
                </p>

                <div className="space-y-3 mt-4">
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                    <span className="block text-xs font-semibold text-white">Visual Branding Presets</span>
                    <select
                      value={deckTheme}
                      onChange={(e) => setDeckTheme(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="Cosmic Slate">Cosmic Slate (Dark Theme)</option>
                      <option value="Swiss Minimal">Swiss Minimal (Light Accents)</option>
                      <option value="Fiduciary Prestige">Fiduciary Prestige (Corporate Green)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => alert('Sovereign compilation: Packaging investor pitch deck PDF enclaves...')}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Download size={14} /> Export Institutional PDF
                </button>
                <button
                  onClick={() => alert('Exporting structured spreadsheet projection files...')}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <FileText size={14} /> Compile Excel Financial Models
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: DATA ROOM */}
        {activeSubTab === 'dataroom' && (
          <motion.div
            key="dataroom"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Document Index */}
            <div className="lg:col-span-2 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <FolderLock size={18} className="text-emerald-400" />
                Vetted SEC Data Room Index
              </h2>
              <p className="text-xs text-slate-400">
                Authorized documents synchronized with Sovereign Vault OIDC authentication logs. Access is governed via client mTLS enclaves.
              </p>

              <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                {dataRoomDocs.map((docItem) => (
                  <div
                    key={docItem.id}
                    className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 flex justify-between items-center hover:bg-slate-900 transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <FileText size={15} className="text-emerald-400" />
                        <span className="text-xs font-semibold text-white">{docItem.name}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                        <span>Type: {docItem.type}</span>
                        <span>•</span>
                        <span>Size: {docItem.size}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                          docItem.classification === 'PROPRIETARY'
                            ? 'border-indigo-500/20 bg-indigo-500/10 text-indigo-400'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {docItem.classification}
                      </span>
                      <button
                        onClick={() => alert(`Downloading highly encrypted file container for: ${docItem.name}`)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title="Download Container"
                      >
                        <Download size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit & Sync Status */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                  <Key size={18} className="text-emerald-400" />
                  OIDC Access Audit Log
                </h2>
                <p className="text-xs text-slate-400 mb-4">
                  Real-time visibility into credential access audits targeting your confidential filing data enclaves.
                </p>

                <div className="border border-slate-850 bg-slate-950 rounded-lg p-3.5 space-y-2.5 font-mono text-[10px] text-slate-400 min-h-[180px]">
                  <div>
                    <span className="text-indigo-400">[23:14:02]</span> Blue Ocean Ventures accessed standard S-Corp Trust file.
                  </div>
                  <div>
                    <span className="text-indigo-400">[23:09:12]</span> OIDC token validated successfully for partner: Tanaka, Horizon Sovereign Fund.
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-400">
                <span className="font-bold text-white block mb-1">Syncing to Sovereign Trust OS Vault</span>
                <p className="text-[11px] leading-relaxed">
                  Data Room archives are synchronized instantly to the Centurion Vault platform cluster utilizing AES-256 GCM envelope keys.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
