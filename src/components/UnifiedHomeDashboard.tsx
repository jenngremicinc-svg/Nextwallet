import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, FilePlus, Shield, Wallet, Lock, Users, FileText, CheckSquare, 
  FileCheck2, TrendingUp, Bot, Sparkles, Clock, ArrowRight, ChevronRight, 
  Check, AlertCircle, Trash2, Upload, PenTool, Database, Activity, 
  Building, Coins, Key, HelpCircle, Briefcase, Layers, Scale, Globe, 
  Heart, Info, FileCode2, ShieldAlert, CheckCircle2, ChevronLeft, Download, 
  User, CheckSquare as CheckSquareIcon, ShieldCheck, DollarSign, ArrowUpRight, 
  ArrowDownLeft, Eye, RefreshCw, MessageSquare
} from 'lucide-react';

// --- Types for guided workflows ---
interface TrustForm {
  name: string;
  type: string;
  grantorName: string;
  grantorTaxId: string;
  grantorAddress: string;
  trustees: Array<{ name: string; email: string; power: number }>;
  beneficiaries: Array<{ name: string; allocation: number; relationship: string }>;
  uploadedDocs: string[];
  signatureName: string;
  signatureStyle: string;
}

interface AssetForm {
  type: 'Cash' | 'Real Estate' | 'Stocks' | 'Business' | 'Crypto' | 'Precious Metals' | 'Digital Vault';
  name: string;
  location: string;
  description: string;
  valueUsd: number;
  custodian: string;
  uploadedDocs: string[];
}

interface TreasuryTransfer {
  source: string;
  destination: string;
  amount: number;
  rail: 'Fedwire' | 'FedNow' | 'On-Chain';
  description: string;
}

interface StablecoinForm {
  direction: 'SEND' | 'RECEIVE';
  clientId: string;
  stablecoin: 'USDC' | 'EURC' | 'PYUSD';
  amount: number;
  address: string;
  verified: boolean;
  complianceChecked: boolean;
  riskScore: number;
}

interface VaultDeposit {
  assetClass: string;
  itemDescription: string;
  serialNumber: string;
  condition: string;
  location: 'Nevada' | 'Switzerland' | 'Singapore';
  insuranceProvider: string;
  liabilityLimit: number;
}

interface PolicyDraft {
  title: string;
  category: string;
  description: string;
  clauses: string;
}

const getLocalStorage = <T,>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn('Error reading localStorage key:', key, error);
    return defaultValue;
  }
};

export default function UnifiedHomeDashboard({ onTabChange }: { onTabChange: (tab: any) => void }) {
  // State to track current running guided workflow (null if none)
  const [activeWorkflow, setActiveWorkflow] = useState<number | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [workflowState, setWorkflowState] = useState<any>({});

  // Local static lists for workflow state
  const [activeTrusts, setActiveTrusts] = useState<any[]>(() => {
    const stored = getLocalStorage<any[]>('home_active_trusts_v1', []);
    if (stored.some((t: any) => t.name?.includes('Sovereign') || t.name?.includes('Aurelius') || t.name?.includes('Garcia') || t.name?.includes('Jennifer Marie Garcia'))) {
      return [];
    }
    return stored;
  });

  const [recentMovements, setRecentMovements] = useState<any[]>(() => {
    const stored = getLocalStorage<any[]>('home_recent_movements_v1', []);
    if (stored.some((m: any) => m.desc?.includes('Sovereign') || m.desc?.includes('Aurelius') || m.desc?.includes('Garcia') || m.desc?.includes('Jennifer Marie Garcia'))) {
      return [];
    }
    return stored;
  });

  const [activeAssets, setActiveAssets] = useState<any[]>(() => {
    const stored = getLocalStorage<any[]>('home_active_assets_v1', []);
    if (stored.some((a: any) => a.name?.includes('Sovereign') || a.name?.includes('Aurelius') || a.name?.includes('Garcia') || a.name?.includes('Jennifer Marie Garcia'))) {
      return [];
    }
    return stored;
  });

  // Toast / System updates helper
  const [notifications, setNotifications] = useState<string[]>([]);
  const addNotification = (msg: string) => {
    setNotifications(prev => [msg, ...prev].slice(0, 5));
  };

  // Drag and drop simulator helper
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Digital Signature Canvas / Pad Simulator State
  const [drawnSignature, setDrawnSignature] = useState(false);

  // AI Copilot state
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Active Client selector for Portal
  const [selectedClientProfile, setSelectedClientProfile] = useState<string>('My Trust Profile');

  // Multi-Sig approvals
  const [pendingApprovals, setPendingApprovals] = useState<any[]>(() => {
    const stored = getLocalStorage<any[]>('home_pending_approvals_v1', []);
    if (stored.some((p: any) => p.title?.includes('Sovereign') || p.title?.includes('Aurelius') || p.title?.includes('Garcia') || p.title?.includes('Jennifer Marie Garcia'))) {
      return [];
    }
    return stored;
  });

  // Keep state lists in sync with LocalStorage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('home_active_trusts_v1', JSON.stringify(activeTrusts));
    }
  }, [activeTrusts]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('home_recent_movements_v1', JSON.stringify(recentMovements));
    }
  }, [recentMovements]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('home_active_assets_v1', JSON.stringify(activeAssets));
    }
  }, [activeAssets]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('home_pending_approvals_v1', JSON.stringify(pendingApprovals));
    }
  }, [pendingApprovals]);

  const workflows = [
    { id: 1, title: 'Create a New Trust', desc: 'Select trust type, register grantor, successor trustees, add beneficiaries, upload deed, & apply HSM multisig.', icon: FilePlus, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 2, title: 'Add Assets', desc: 'Register cash, estate, equities, business shares, digital wallets, precious metals, or vault items into the asset ledger.', icon: Database, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { id: 3, title: 'Treasury Workflow', desc: 'Secure escrow and reserve accounts transfer, multi-sig verification, bank rails, and dual-entry ledger reconciliation.', icon: Activity, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
    { id: 4, title: 'Stablecoin Workflow', desc: 'Process institutional-grade USDC/PYUSD settlement, check AML/KYC travel rules, verify, and broadcast on-chain.', icon: Coins, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { id: 5, title: 'Vault Workflow', desc: 'Physical custody ledger management. Register inspected assets, generate GS1 receipts, apply insurance, and assign bays.', icon: Lock, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { id: 6, title: 'AI Trust Copilot Workflow', desc: 'Ask questions, review state policy constraints, auto-audit limits, and instantly draft complex multi-sig transactions.', icon: Sparkles, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
    { id: 7, title: 'Client Portal Workflow', desc: 'Switch views as a trust grantor or beneficiary. View balance allocations, download reports, and access secure statements.', icon: Users, color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
    { id: 8, title: 'Trustee Approval Workflow', desc: 'Review, sign, and authorize pending escrow transfers or regulatory disclosures. Interactive dual trustee multisig.', icon: CheckSquare, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
    { id: 9, title: 'Estate Distribution Workflow', desc: 'Verify grantor certificates, transition successor trustees, calculate estate tax, draft notices, and distribute assets.', icon: Scale, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    { id: 10, title: 'Governance Workflow', desc: 'Draft policy revisions, execute compliance and legal reviews, publish version hash, and feed rules to AI Copilot.', icon: Shield, color: 'text-teal-400 bg-teal-500/10 border-teal-500/20' }
  ];

  // Initialize a workflow's default state
  const startWorkflow = (id: number) => {
    setActiveWorkflow(id);
    setCurrentStep(0);
    setDrawnSignature(false);

    if (id === 1) {
      setWorkflowState({
        name: 'The Aurelius Multi-Generational Trust',
        type: 'Revocable Living Trust',
        grantorName: 'Margaret Aurelius',
        grantorTaxId: 'XX-XXX-9182',
        grantorAddress: '104 Fiduciary Way, Reno, NV 89501',
        trustees: [
          { name: 'Jennifer Marie Garcia', email: 'jenn38163@gmail.com', power: 100 },
          { name: 'Sovereign Wealth Partners LLC', email: 'officer@sovereignwp.com', power: 50 }
        ],
        beneficiaries: [
          { name: 'Eleanor Aurelius', allocation: 60, relationship: 'Daughter' },
          { name: 'Charles Aurelius', allocation: 40, relationship: 'Son' }
        ],
        uploadedDocs: ['trust_deed_draft_v4.pdf'],
        signatureName: 'Jennifer Marie Garcia',
        signatureStyle: 'Script'
      } as TrustForm);
    } else if (id === 2) {
      setWorkflowState({
        type: 'Real Estate',
        name: 'Aurelius Lake Tahoe Estate',
        location: 'Incline Village, NV',
        description: 'Single-family high-end residential trust asset',
        valueUsd: 14500000,
        custodian: 'Sovereign Fiduciary Services',
        uploadedDocs: ['deed_registration_signed.pdf']
      } as AssetForm);
    } else if (id === 3) {
      setWorkflowState({
        source: 'Escrow Reserve Pool (Main)',
        destination: 'Aurelius Family Living Trust (#TRST-204)',
        amount: 25000,
        rail: 'Fedwire',
        description: 'Monthly mandatory beneficiary distribution'
      } as TreasuryTransfer);
    } else if (id === 4) {
      setWorkflowState({
        direction: 'RECEIVE',
        clientId: 'Aurelius Family',
        stablecoin: 'USDC',
        amount: 500000,
        address: '0x71C3D...88b209',
        verified: true,
        complianceChecked: true,
        riskScore: 92
      } as StablecoinForm);
    } else if (id === 5) {
      setWorkflowState({
        assetClass: 'Precious Metals',
        itemDescription: '500 oz Fine Silver Bar (COMEX certified)',
        serialNumber: 'CMX-SLV-994102',
        condition: 'UNOPENED_MINT_BOX',
        location: 'Nevada',
        insuranceProvider: 'Lloyds of London Fiduciary Pool',
        liabilityLimit: 500000
      } as VaultDeposit);
    } else if (id === 6) {
      setAiQuery('Transfer $25,000 from Treasury to Trust #204.');
      setAiResponse(null);
    } else if (id === 7) {
      setSelectedClientProfile('Aurelius Family');
    } else if (id === 8) {
      // default setup in pendingApprovals state
    } else if (id === 9) {
      setWorkflowState({
        grantorName: 'Margaret Aurelius',
        certificateId: 'NV-DEATH-2026-90231',
        successorTrustee: 'Jennifer Marie Garcia',
        splitVerified: true,
        beneficiariesNotified: false
      });
    } else if (id === 10) {
      setWorkflowState({
        title: 'Bylaw Amendment on Multi-Sig Thresholds',
        category: 'Compliance & Governance',
        description: 'Update the minimum trustee signature requirement for payouts exceeding $100,000 from 1 to 2.',
        clauses: 'Section 4.2: For any cash, coin, digital, or physical asset distribution exceeding $100k USD equivalent, at least two certified trustees must physically or cryptographically register sign-off before transmission.'
      } as PolicyDraft);
    }
  };

  // Close wizard helper
  const closeWorkflow = () => {
    setActiveWorkflow(null);
    setCurrentStep(0);
  };

  // Drag over handler
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Drop handler
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const fileName = e.dataTransfer.files[0].name;
      setWorkflowState((prev: any) => ({
        ...prev,
        uploadedDocs: [...(prev.uploadedDocs || []), fileName]
      }));
      addNotification(`Uploaded file: ${fileName}`);
    }
  };

  // Manual file upload select
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      setWorkflowState((prev: any) => ({
        ...prev,
        uploadedDocs: [...(prev.uploadedDocs || []), fileName]
      }));
      addNotification(`Uploaded file: ${fileName}`);
    }
  };

  // Digital Signature Canvas draw simulator
  const handleDrawSignature = () => {
    setDrawnSignature(true);
    addNotification("Cryptographic signature registered.");
  };

  // Handle AI execution request
  const handleAiExecute = () => {
    const amount = 25000;
    const dest = 'Trust #204';
    addNotification(`AI Executed: Transferred $${amount.toLocaleString()} to ${dest}`);
    setRecentMovements(prev => [
      { id: `TXN-${Math.floor(Math.random() * 900) + 100}`, desc: `AI Copilot: Transfer to ${dest}`, type: 'DEBIT', amount: amount, date: '2026-07-19', status: 'SETTLED' },
      ...prev
    ]);
    addNotification("Ledger reconciled automatically.");
    closeWorkflow();
  };

  // AI query submission trigger
  const triggerAiQuery = () => {
    setIsAiThinking(true);
    setTimeout(() => {
      setIsAiThinking(false);
      setAiResponse({
        command: "Transfer $25,000 from Treasury Reserve Pool (Main) to Aurelius Family Living Trust (#TRST-204)",
        permissions: "AUTHORIZED (Jennifer Marie Garcia holds 100% Voting Power)",
        liquidity: "HEALTHY (Operating reserves hold $4.50M. Transfer satisfies policy limits)",
        compliance: "APPROVED (OFAC checks green. Beneficiary Eleanor Aurelius registered, Nevada jurisdiction compliant)",
        approvalChain: "Dual-Trustee authorization satisfied. Standard dispatch approved."
      });
    }, 1500);
  };

  return (
    <div className="space-y-8" id="unified-dashboard-container">
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest">Fiduciary Sandbox Online</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight font-sans">
            Sovereign Trust OS Dashboard
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl font-mono leading-relaxed">
            Welcome, Primary Trustee. Choose a guided role-based wizard below to execute transactions, register trusts, or update governance policies with active HSM sign-offs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-300">
            SEC # F-8994512
          </div>
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-300">
            Jurisdiction: Nevada, US
          </div>
        </div>
      </div>

      {/* Main Grid: Guided Workflows */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-500" /> Choose a Guided Workflow Wizard
          </h3>
          <span className="text-[10px] font-mono text-slate-500">10 Workflows Active</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="workflow-cards-grid">
          {workflows.map((wf) => {
            const IconComponent = wf.icon;
            return (
              <motion.div
                key={wf.id}
                onClick={() => startWorkflow(wf.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl cursor-pointer transition-all duration-300 flex flex-col justify-between group relative overflow-hidden shadow-md hover:shadow-emerald-500/5"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:scale-125 transition-transform" />

                <div className="space-y-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${wf.color}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors uppercase font-mono tracking-tight flex items-center justify-between">
                    {wf.title}
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans font-medium line-clamp-3">
                    {wf.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Interactive Step-by-Step</span>
                  <span className="text-emerald-500 font-bold">Launch →</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Mini Ledgers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Dynamic Trusts Ledger */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-mono font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-400" /> Active Trust Series
            </h4>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">LIVE</span>
          </div>

          <div className="space-y-3">
            {activeTrusts.length === 0 ? (
              <div className="text-center py-8 px-4 bg-slate-950 rounded-xl border border-dashed border-slate-800">
                <p className="text-xs text-slate-500 font-mono">No active trust series registered.</p>
                <button 
                  onClick={() => startWorkflow(1)}
                  className="mt-3 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 border border-indigo-500/30 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all"
                >
                  + Register First Trust
                </button>
              </div>
            ) : (
              activeTrusts.map((t, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800/80 p-3.5 rounded-xl flex justify-between items-center hover:border-slate-700 transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">{t.id}</span>
                      <span className="text-xs font-bold text-white uppercase font-mono">{t.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-sans">Grantor: {t.grantor} • <span className="font-mono text-slate-500">{t.type}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-emerald-400 font-mono">${(t.netWorth / 1000000).toFixed(1)}M</p>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">Est. Value</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dynamic Activity Logs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-mono font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" /> Double-Entry Treasury Movements
            </h4>
            <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">SECURE SYNC</span>
          </div>

          <div className="space-y-3">
            {recentMovements.length === 0 ? (
              <div className="text-center py-8 px-4 bg-slate-950 rounded-xl border border-dashed border-slate-800">
                <p className="text-xs text-slate-500 font-mono">No recent treasury movements logged.</p>
              </div>
            ) : (
              recentMovements.map((m, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800/80 p-3.5 rounded-xl flex justify-between items-center hover:border-slate-700 transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">{m.id}</span>
                      <span className="text-xs font-bold text-slate-200 uppercase font-mono">{m.desc}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono">{m.date} • <span className="text-slate-500 uppercase">{m.status}</span></p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-black font-mono ${m.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {m.type === 'CREDIT' ? '+' : '-'}${m.amount.toLocaleString()}
                    </p>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">{m.type}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* WORKFLOW WIZARD MODAL COMPONENT */}
      <AnimatePresence>
        {activeWorkflow !== null && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    {React.createElement(workflows.find(w => w.id === activeWorkflow)?.icon || Layers, { className: "w-4 h-4" })}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase font-mono">
                      {workflows.find(w => w.id === activeWorkflow)?.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono uppercase">Role-Guided Wizard Pipeline</p>
                  </div>
                </div>
                <button 
                  onClick={closeWorkflow}
                  className="w-8 h-8 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Step indicator tracker */}
              <div className="bg-slate-900 border-b border-slate-800/80 px-6 py-3 flex items-center gap-1.5 overflow-x-auto select-none">
                {activeWorkflow === 1 && ['Type', 'Grantor', 'Trustees', 'Beneficiaries', 'Deed Upload', 'Review', 'Signature', 'Complete'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 7 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 2 && ['Type', 'Documents', 'Valuation', 'Custodian', 'Finalize'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 4 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 3 && ['Accounts', 'Transfer', 'Sign-Off', 'Settlement', 'Ledger'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 4 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 4 && ['Type', 'Identity Check', 'AML Check', 'Settle Pool'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 3 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 5 && ['Asset Class', 'Inspection', 'Vault Node', 'Receipt', 'Save'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 4 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 6 && ['AI Prompt', 'Verify Context', 'Settle Order'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 2 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 7 && ['Profile Select', 'Holdings', 'Documents & Statements'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 2 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 8 && ['Pending List', 'Trustee Approval', 'Broadcast Ledger'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 2 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 9 && ['Verify Death', 'Transition Trustees', 'Asset Splits', 'Tax Return', 'Success'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 4 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}

                {activeWorkflow === 10 && ['Draft Policy', 'Legal Verification', 'Board Decision', 'Immature Hash', 'AI Matrix Sync'].map((stepName, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        currentStep > sIdx ? 'bg-emerald-500 text-slate-950' : currentStep === sIdx ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {currentStep > sIdx ? <Check className="w-3 h-3" /> : sIdx + 1}
                      </div>
                      <span className={`text-[10px] font-mono uppercase ${currentStep === sIdx ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>{stepName}</span>
                    </div>
                    {sIdx < 4 && <ChevronRight className="w-3 h-3 text-slate-700 shrink-0" />}
                  </React.Fragment>
                ))}
              </div>

              {/* Wizard Content Panel */}
              <div className="p-6 overflow-y-auto max-h-[500px]">
                {/* 1. Create a New Trust Wizard */}
                {activeWorkflow === 1 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Select Trust Jurisdictional Type</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { name: 'Revocable Living Trust', desc: 'Avoids probate, preserves maximum grantor control during lifetime.' },
                            { name: 'Irrevocable Asset Protection', desc: 'Sovereign asset isolation. Full protection against legal liabilities.' },
                            { name: 'Charitable Remainder (CRT)', desc: 'Optimized for philanthropic grants and severe tax shield offsets.' },
                            { name: 'Grantor Retained Annuity (GRAT)', desc: 'Zero-gift-tax transfer of high growth assets to descendants.' }
                          ].map((t) => (
                            <div 
                              key={t.name}
                              onClick={() => setWorkflowState((prev: any) => ({ ...prev, type: t.name }))}
                              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                workflowState.type === t.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <p className="text-xs font-bold font-mono">{t.name}</p>
                              <p className="text-[10px] mt-1 leading-relaxed">{t.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Enter Grantor Identity Details</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Grantor Name</label>
                            <input 
                              type="text" 
                              value={workflowState.grantorName || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, grantorName: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500 mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Tax ID / SSN</label>
                            <input 
                              type="text" 
                              value={workflowState.grantorTaxId || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, grantorTaxId: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500 mt-1"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Legal Physical Address</label>
                            <input 
                              type="text" 
                              value={workflowState.grantorAddress || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, grantorAddress: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500 mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Assign Successor Trustees</h4>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">Define the physical or institutional trustees carrying multi-sig voting power.</p>
                        <div className="space-y-2">
                          {workflowState.trustees?.map((tr: any, index: number) => (
                            <div key={index} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                              <div>
                                <p className="text-xs font-bold text-white font-mono">{tr.name}</p>
                                <p className="text-[10px] text-slate-400">{tr.email}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-mono text-emerald-400 font-bold">{tr.power}% Power</p>
                              </div>
                            </div>
                          ))}
                          <button 
                            onClick={() => addNotification('Add Trustee panel expanded')}
                            className="w-full py-2 bg-slate-950 hover:bg-slate-850 border border-dashed border-slate-850 hover:border-slate-700 text-slate-400 text-[10px] font-mono uppercase rounded-xl transition-all"
                          >
                            + Register Additional Co-Trustee
                          </button>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Register Trust Beneficiaries</h4>
                        <div className="space-y-2">
                          {workflowState.beneficiaries?.map((be: any, index: number) => (
                            <div key={index} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                              <div>
                                <p className="text-xs font-bold text-white font-mono">{be.name}</p>
                                <p className="text-[10px] text-slate-400">Relationship: {be.relationship}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-mono text-emerald-400 font-bold">{be.allocation}% Allocation</p>
                              </div>
                            </div>
                          ))}
                          <button 
                            onClick={() => addNotification('Beneficiary allocation dialog expanded')}
                            className="w-full py-2 bg-slate-950 hover:bg-slate-850 border border-dashed border-slate-850 hover:border-slate-700 text-slate-400 text-[10px] font-mono uppercase rounded-xl transition-all"
                          >
                            + Register Successor Beneficiary
                          </button>
                        </div>
                      </div>
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Upload Formal Trust Deed / Agreement</h4>
                        
                        {/* Drag and drop zone */}
                        <div 
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                            dragActive ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <input 
                            ref={fileInputRef}
                            type="file" 
                            className="hidden" 
                            onChange={handleFileSelect}
                            multiple 
                          />
                          <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                          <p className="text-xs font-bold text-slate-200 font-mono uppercase">Drag and drop trust deeds here</p>
                          <p className="text-[10px] text-slate-400 mt-1 font-sans">or click to browse local files (PDF, DOCX)</p>
                        </div>

                        {workflowState.uploadedDocs?.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-mono text-slate-500 uppercase">Uploaded Attachments:</p>
                            {workflowState.uploadedDocs.map((docName: string, idx: number) => (
                              <div key={idx} className="bg-slate-950 p-2.5 border border-slate-800 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-emerald-400" />
                                  <span className="text-xs font-mono text-white">{docName}</span>
                                </div>
                                <span className="text-[9px] font-mono text-slate-500 uppercase">ST_VERIFIED</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {currentStep === 5 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Review Trust Registration Details</h4>
                        <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
                          <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2">
                            <span className="text-slate-500">Trust Series Name</span>
                            <span className="text-slate-200 text-right font-bold">{workflowState.name}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2">
                            <span className="text-slate-500">Jurisdiction Type</span>
                            <span className="text-slate-200 text-right">{workflowState.type}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2">
                            <span className="text-slate-500">Grantor Entity</span>
                            <span className="text-slate-200 text-right">{workflowState.grantorName}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2">
                            <span className="text-slate-500">Active Trustees</span>
                            <span className="text-slate-200 text-right">{workflowState.trustees?.map((t: any) => t.name).join(', ')}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pb-1">
                            <span className="text-slate-500">Successor Beneficiaries</span>
                            <span className="text-slate-200 text-right">{workflowState.beneficiaries?.map((b: any) => `${b.name} (${b.allocation}%)`).join(', ')}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 6 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Execute Cryptographic Signature</h4>
                        <p className="text-[10px] text-slate-400 font-mono">Sign the formal registry record to authorize Nevada state filing and HSM keys provisioning.</p>
                        
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
                          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Draw Signature / Cryptographic Pad</p>
                          <div 
                            onClick={handleDrawSignature}
                            className={`h-24 bg-slate-900 border border-dashed rounded-xl flex items-center justify-center cursor-crosshair hover:border-slate-700 transition-all ${
                              drawnSignature ? 'border-emerald-500' : 'border-slate-850'
                            }`}
                          >
                            {drawnSignature ? (
                              <p className="text-xl font-serif italic text-emerald-400 font-bold">Jennifer Marie Garcia</p>
                            ) : (
                              <p className="text-[10px] text-slate-500 font-mono uppercase">Click inside this box to execute signature</p>
                            )}
                          </div>
                          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                            <span>Hash: SH-256-HSM-DEED</span>
                            <span>Signatory: Primary Trustee (Owner)</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 7 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Trust Successfully Formed!</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          The Aurelius Multi-Generational Trust was registered on Nevada State registry. HSM key escrow was provisioned successfully.
                        </p>
                        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl max-w-sm mx-auto font-mono text-[10px] text-left space-y-1.5">
                          <div><span className="text-slate-500">TRUST_ID:</span> <span className="text-slate-200">TRST-{Math.floor(Math.random() * 800) + 200}</span></div>
                          <div><span className="text-slate-500">REGISTRY_HASH:</span> <span className="text-slate-200">0x8ef41cd889b9101ffaa</span></div>
                          <div><span className="text-slate-500">COMPLIANCE_STATUS:</span> <span className="text-emerald-400 font-bold">SEC_CLEARED_ACTIVE</span></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Add Assets Wizard */}
                {activeWorkflow === 2 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Choose Asset Classification</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {[
                            { name: 'Cash', icon: DollarSign, desc: 'Fiat bank reserves' },
                            { name: 'Real Estate', icon: Building, desc: 'Property & land deeds' },
                            { name: 'Stocks', icon: TrendingUp, desc: 'Corporate shares' },
                            { name: 'Business', icon: Briefcase, desc: 'Private partnership LLC' },
                            { name: 'Crypto', icon: Coins, desc: 'Digital wallets/keys' },
                            { name: 'Precious Metals', icon: Scale, desc: 'Vaulted gold/silver' },
                            { name: 'Digital Vault', icon: Lock, desc: 'Passwords / Patents' }
                          ].map((a) => (
                            <div 
                              key={a.name}
                              onClick={() => setWorkflowState((prev: any) => ({ ...prev, type: a.name }))}
                              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                workflowState.type === a.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-850">
                                  {React.createElement(a.icon, { className: "w-4 h-4 text-emerald-400" })}
                                </div>
                                <span className="text-xs font-bold font-mono uppercase">{a.name}</span>
                              </div>
                              <p className="text-[10px] leading-normal">{a.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Upload Ownership & Deeds Verification</h4>
                        
                        <div 
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                            dragActive ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <input 
                            ref={fileInputRef}
                            type="file" 
                            className="hidden" 
                            onChange={handleFileSelect}
                          />
                          <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                          <p className="text-xs font-bold text-slate-200 font-mono uppercase">Upload Deed / Proof of ownership</p>
                          <p className="text-[10px] text-slate-400 mt-1">Accepts PDF, JPG, PNG up to 15MB</p>
                        </div>

                        {workflowState.uploadedDocs?.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-mono text-slate-500 uppercase">Documents Attached:</p>
                            {workflowState.uploadedDocs.map((docName: string, idx: number) => (
                              <div key={idx} className="bg-slate-950 p-2 border border-slate-800 rounded-xl flex items-center justify-between">
                                <span className="text-xs font-mono text-white">{docName}</span>
                                <span className="text-[9px] font-mono text-emerald-400">READY</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Assign Fair Market Valuation</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2">
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Asset Custom Label</label>
                            <input 
                              type="text" 
                              value={workflowState.name || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, name: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Fair Value (USD)</label>
                            <input 
                              type="number" 
                              value={workflowState.valueUsd || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, valueUsd: Number(e.target.value) }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Valuation Basis / Source</label>
                            <select className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1">
                              <option>Qualified Third-Party Appraisal</option>
                              <option>On-Chain Live Oracle Price Feed</option>
                              <option>Purchase Agreement / Cost Basis</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Assign Escrow Custodian</h4>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">Select the institutional counterparty responsible for custody validation.</p>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { name: 'Sovereign Fiduciary Services', loc: 'Nevada Trust Vault' },
                            { name: 'Anchor Custodial Bank', loc: 'Institutional Trust Account' },
                            { name: 'Securitas Cold Enclave', loc: 'FIPS 140-2 Level 4 HSM' },
                            { name: 'Swiss Alp Vaulting Depot', loc: 'Zurich Physical Deep Vault' }
                          ].map((c) => (
                            <div 
                              key={c.name}
                              onClick={() => setWorkflowState((prev: any) => ({ ...prev, custodian: c.name }))}
                              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                workflowState.custodian === c.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <p className="text-xs font-bold font-mono">{c.name}</p>
                              <p className="text-[9px] text-slate-500 mt-1 uppercase">{c.loc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Asset Formally Registered</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Asset <span className="font-bold text-white uppercase">{workflowState.name}</span> valued at <span className="text-emerald-400 font-bold">${(workflowState.valueUsd || 0).toLocaleString()}</span> has been safely mapped to the ledger database under custody of {workflowState.custodian}.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Treasury Workflow Wizard */}
                {activeWorkflow === 3 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Select Source Bank / Ledger Account</h4>
                        <div className="space-y-2">
                          {[
                            { name: 'Escrow Reserve Pool (Main)', balance: 4500000, accNum: 'ACT-99023' },
                            { name: 'Operating Cash Flow account', balance: 125000, accNum: 'ACT-99201' },
                            { name: 'Fidelity Budget Pool A', balance: 18500000, accNum: 'ACT-88123' }
                          ].map((acc) => (
                            <div 
                              key={acc.name}
                              onClick={() => setWorkflowState((prev: any) => ({ ...prev, source: acc.name }))}
                              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex justify-between items-center ${
                                workflowState.source === acc.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <div>
                                <p className="text-xs font-bold font-mono">{acc.name}</p>
                                <p className="text-[10px] text-slate-500">ID: {acc.accNum}</p>
                              </div>
                              <p className="text-xs font-black font-mono text-emerald-400">${acc.balance.toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Define Transfer Terms</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Destination Trust / Account</label>
                            <select 
                              value={workflowState.destination || ''}
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, destination: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            >
                              <option>Aurelius Family Living Trust (#TRST-204)</option>
                              <option>Sovereign Dynastic Trust (#TRST-305)</option>
                              <option>Nevada Corporate Operating Reserve</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Transfer Amount (USD)</label>
                            <input 
                              type="number" 
                              value={workflowState.amount || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, amount: Number(e.target.value) }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Settlement Rail</label>
                            <div className="grid grid-cols-3 gap-2 mt-1">
                              {['Fedwire', 'FedNow', 'On-Chain'].map((r) => (
                                <button 
                                  key={r}
                                  onClick={() => setWorkflowState((prev: any) => ({ ...prev, rail: r }))}
                                  className={`py-2 text-xs font-mono rounded-lg border uppercase ${
                                    workflowState.rail === r ? 'border-emerald-500 bg-emerald-500/10 text-white' : 'border-slate-800 bg-slate-950 text-slate-400'
                                  }`}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Multi-Signatures Verification</h4>
                        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Required Signature Quorums:</p>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <span>Trustee 1: Jennifer Marie Garcia (Owner)</span>
                              <span className="text-emerald-400 font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Signed (HSM_KEY_01)</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span>Trustee 2: Sovereign Fiduciary Officer</span>
                              <span className="text-emerald-400 font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Auto-Approved by System Policy</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] border-t border-slate-900 pt-2 text-slate-400">
                              <span>Quorum Verdict:</span>
                              <span className="text-emerald-400 font-bold">2/2 Signatures - VALID</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Active settlement rail dispatch</h4>
                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-center space-y-3">
                          <div className="w-10 h-10 rounded-full border border-dashed border-emerald-500 animate-spin mx-auto flex items-center justify-center">
                            <RefreshCw className="w-4 h-4 text-emerald-400" />
                          </div>
                          <p className="text-xs font-mono text-slate-300 uppercase">Broadcasting to Fedwire clearing networks...</p>
                          <div className="font-mono text-[9px] text-slate-500 text-left space-y-1 bg-slate-900/50 p-3 rounded-lg max-w-sm mx-auto">
                            <div>&gt; ESTABLISHING FEED_WIRE HANDSHAKE...</div>
                            <div>&gt; SIGNING FED_RTGS FRAME WITH CERTIFICATE...</div>
                            <div>&gt; ISO 20022 PAYLOAD VALIDATED (NFI: ACTIVE)...</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Settlement Concluded</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Transfer of <span className="text-emerald-400 font-bold">${(workflowState.amount || 0).toLocaleString()}</span> successfully cleared and settled on the double-entry general ledger.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. Stablecoin Workflow Wizard */}
                {activeWorkflow === 4 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Choose Transaction Direction</h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div 
                            onClick={() => setWorkflowState((prev: any) => ({ ...prev, direction: 'RECEIVE' }))}
                            className={`p-4 rounded-xl border cursor-pointer transition-all text-center space-y-2 ${
                              workflowState.direction === 'RECEIVE' 
                                ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                            }`}
                          >
                            <ArrowDownLeft className="w-6 h-6 text-emerald-400 mx-auto" />
                            <p className="text-xs font-bold font-mono">RECEIVE WALLET FUNDS</p>
                            <p className="text-[10px] leading-relaxed">Deposit stablecoins into secure fiduciary vault pool.</p>
                          </div>
                          <div 
                            onClick={() => setWorkflowState((prev: any) => ({ ...prev, direction: 'SEND' }))}
                            className={`p-4 rounded-xl border cursor-pointer transition-all text-center space-y-2 ${
                              workflowState.direction === 'SEND' 
                                ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                            }`}
                          >
                            <ArrowUpRight className="w-6 h-6 text-rose-400 mx-auto" />
                            <p className="text-xs font-bold font-mono">SEND WALLET FUNDS</p>
                            <p className="text-[10px] leading-relaxed">Broadcast on-chain stablecoin transfer to certified beneficiary.</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">On-Chain Identity & Address Verification</h4>
                        <div className="space-y-3 font-mono text-xs">
                          <div>
                            <label className="text-[10px] text-slate-400">Stablecoin Assets</label>
                            <select 
                              value={workflowState.stablecoin || 'USDC'}
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, stablecoin: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white mt-1"
                            >
                              <option>USDC (Circle USD stablecoin)</option>
                              <option>EURC (Circle Euro stablecoin)</option>
                              <option>PYUSD (PayPal stablecoin)</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400">Blockchain Destination / Source Address</label>
                            <input 
                              type="text" 
                              value={workflowState.address || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, address: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400">Transfer Amount</label>
                            <input 
                              type="number" 
                              value={workflowState.amount || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, amount: Number(e.target.value) }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">KYC & Compliance Sanction Screen</h4>
                        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase">Travel Rule and OFAC Verification Status:</p>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>OFAC Specially Designated Nationals List:</span>
                              <span className="text-emerald-400 font-bold">CLEARED (0 matches)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>TRISA Travel Rule Protocol Handshake:</span>
                              <span className="text-emerald-400 font-bold">EXCHANGED_COMPLIANT</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Address Risk Score (TRM Labs API):</span>
                              <span className="text-emerald-400 font-bold">LOW RISK ({workflowState.riskScore || 92}/100)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">On-Chain Transaction Concluded</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Your stablecoin transfer of <span className="font-bold text-white">{workflowState.amount?.toLocaleString()} {workflowState.stablecoin}</span> has been dispatched to the blockchain.
                        </p>
                        <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg max-w-sm mx-auto font-mono text-[9px] text-left space-y-1">
                          <div><span className="text-slate-500">TX_HASH:</span> <span className="text-emerald-400">0x7c9d921ae10098f9cda2562b...</span></div>
                          <div><span className="text-slate-500">GAS_FEE:</span> <span className="text-slate-200">0.0028 ETH ($6.25)</span></div>
                          <div><span className="text-slate-500">LEDGER_STATE:</span> <span className="text-emerald-400 font-bold">COMMITTED</span></div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Vault Workflow Wizard */}
                {activeWorkflow === 5 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Define Vault Storage Asset Class</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { name: 'Precious Metals', desc: 'COMEX, LBMA Certified Gold/Silver bullion bars' },
                            { name: 'Fine Art & Collectibles', desc: 'Physical masterpieces, high value certified collection pieces' },
                            { name: 'Secured Hardware Devices', desc: 'Secure Ledger HSM devices containing cold seed cryptos' },
                            { name: 'Legal Corporate Shares', desc: 'Physical original share certificate folders and deeds' }
                          ].map((vc) => (
                            <div 
                              key={vc.name}
                              onClick={() => setWorkflowState((prev: any) => ({ ...prev, assetClass: vc.name }))}
                              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                workflowState.assetClass === vc.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <p className="text-xs font-bold font-mono">{vc.name}</p>
                              <p className="text-[10px] mt-1 leading-relaxed">{vc.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Asset Inspection & Registration Details</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2">
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Item Accurate Description</label>
                            <input 
                              type="text" 
                              value={workflowState.itemDescription || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, itemDescription: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Serial Number / Seal ID</label>
                            <input 
                              type="text" 
                              value={workflowState.serialNumber || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, serialNumber: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Physical Condition</label>
                            <select 
                              value={workflowState.condition || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, condition: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            >
                              <option value="UNOPENED_MINT_BOX">Mint Unopened Sealed Box</option>
                              <option value="EXCELLENT_GRADED">Excellent Graded Condition</option>
                              <option value="SCRATCHED_VERIFIED">Slightly Scratched (Metal Content Verified)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Assign Secured Vault Location</h4>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { name: 'Nevada', loc: 'Reno Secure Facility' },
                            { name: 'Switzerland', loc: 'Alps Subterranean Vault' },
                            { name: 'Singapore', loc: 'Freeport High-Security Hub' }
                          ].map((vNode) => (
                            <div 
                              key={vNode.name}
                              onClick={() => setWorkflowState((prev: any) => ({ ...prev, location: vNode.name }))}
                              className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                                workflowState.location === vNode.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <p className="text-xs font-bold font-mono">{vNode.name}</p>
                              <p className="text-[9px] text-slate-500 uppercase mt-1">{vNode.loc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Physical Custody Insurance & GS1 Receipt</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Insurance Underwriter Pool</label>
                            <input 
                              type="text" 
                              value={workflowState.insuranceProvider || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, insuranceProvider: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-400 uppercase">Asset Value Coverage Limit (USD)</label>
                            <input 
                              type="number" 
                              value={workflowState.liabilityLimit || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, liabilityLimit: Number(e.target.value) }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Vault Storage Confirmed</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Your physical asset <span className="font-bold text-white uppercase">{workflowState.itemDescription}</span> is officially registered into vault bay <span className="text-emerald-400 font-mono">NEVADA-BAY-23A</span> under Lloyd's underwritten policy.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 6. AI Trust Copilot Wizard */}
                {activeWorkflow === 6 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Ask AI Copilot Command</h4>
                        <div className="space-y-3 font-mono">
                          <textarea 
                            value={aiQuery}
                            onChange={(e) => setAiQuery(e.target.value)}
                            placeholder="Enter natural language command..."
                            className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] text-slate-500">Example: "Transfer $25,000 from Treasury to Trust #204."</span>
                            <button 
                              onClick={triggerAiQuery}
                              disabled={isAiThinking}
                              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-lg text-xs uppercase flex items-center gap-1 transition-all"
                            >
                              {isAiThinking ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                              {isAiThinking ? 'Analyzing...' : 'Analyze Policy'}
                            </button>
                          </div>
                        </div>

                        {aiResponse && (
                          <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3 font-mono text-xs">
                            <div className="flex items-center gap-2 text-emerald-400 font-bold pb-2 border-b border-slate-900">
                              <CheckCircle2 className="w-4 h-4" /> AI Policy Verdict: AUTHORIZED
                            </div>
                            <div className="space-y-1.5 text-[11px] leading-relaxed">
                              <div><span className="text-slate-500">Proposed command:</span> <span className="text-slate-200">{aiResponse.command}</span></div>
                              <div><span className="text-slate-500">Permissions Check:</span> <span className="text-emerald-400">{aiResponse.permissions}</span></div>
                              <div><span className="text-slate-500">Liquidity reserves:</span> <span className="text-emerald-400">{aiResponse.liquidity}</span></div>
                              <div><span className="text-slate-500">Compliance & KYC:</span> <span className="text-emerald-400">{aiResponse.compliance}</span></div>
                              <div><span className="text-slate-500">Approval requirements:</span> <span className="text-slate-300">{aiResponse.approvalChain}</span></div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Verify Context against bylaws</h4>
                        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase">Policy Rules Database Checks:</p>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Bylaw Rule 2.1: Transaction amount below maximum daily officer limit ($100k) - PASS</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Bylaw Rule 4.5: Receiver identity matched against certified beneficiary registry - PASS</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Bylaw Rule 7.1: Double-entry balanced asset valuation constraint satisfied - PASS</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <Sparkles className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Execute AI Authorized Order</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          AI Copilot has validated all bylaws, tax policies, and identity registers. Select dispatch to execute general ledger settlement immediately.
                        </p>
                        <button 
                          onClick={handleAiExecute}
                          className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs uppercase inline-flex items-center gap-1.5 transition-all"
                        >
                          <Check className="w-4 h-4" /> Dispatch Escrow Ledger Settle
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* 7. Client Portal Wizard */}
                {activeWorkflow === 7 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Select Client Profile View</h4>
                        <div className="space-y-2">
                          {[
                            { name: 'Aurelius Family', type: 'Grantor / Beneficiary', trusts: 2, assetsValue: 63500000 },
                            { name: 'Sovereign Capital', type: 'Corporate Fiduciary Client', trusts: 1, assetsValue: 125000000 },
                            { name: 'Sovereign SWF Pool', type: 'Government Sovereign Fund', trusts: 1, assetsValue: 500000000 }
                          ].map((cp) => (
                            <div 
                              key={cp.name}
                              onClick={() => setSelectedClientProfile(cp.name)}
                              className={`p-4 rounded-xl border cursor-pointer transition-all flex justify-between items-center ${
                                selectedClientProfile === cp.name 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <div>
                                <p className="text-xs font-bold font-mono">{cp.name}</p>
                                <p className="text-[10px] text-slate-500">{cp.type} • {cp.trusts} Active Trusts</p>
                              </div>
                              <p className="text-xs font-black font-mono text-emerald-400">${(cp.assetsValue / 1000000).toFixed(1)}M Assets</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Client Asset Portfolio Holdings</h4>
                        <div className="space-y-2">
                          {activeAssets.map((asset, index) => (
                            <div key={index} className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl flex justify-between items-center font-mono text-xs">
                              <div>
                                <p className="text-slate-200 font-bold uppercase">{asset.name}</p>
                                <p className="text-[10px] text-slate-500">Type: {asset.type} • Custodian: {asset.custodian}</p>
                              </div>
                              <p className="text-emerald-400 font-bold">${(asset.value / 1000000).toFixed(2)}M</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Statements & Document Vault</h4>
                        <div className="space-y-2 font-mono text-xs">
                          {[
                            { name: 'NV_TRUST_AGREEMENT_AURELIUS.pdf', date: '2026-06-15', size: '2.4 MB' },
                            { name: '2026_Q2_RECONCILIATION_REPORT.pdf', date: '2026-07-01', size: '1.1 MB' },
                            { name: 'K1_TAX_STATEMENT_PREPARED.pdf', date: '2026-07-10', size: '890 KB' }
                          ].map((doc, idx) => (
                            <div key={idx} className="bg-slate-950 p-3 border border-slate-850 rounded-xl flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-emerald-400" />
                                <div>
                                  <p className="text-slate-200 text-xs">{doc.name}</p>
                                  <p className="text-[9px] text-slate-500">Date: {doc.date} • Size: {doc.size}</p>
                                </div>
                              </div>
                              <button 
                                onClick={() => addNotification(`Downloading document: ${doc.name}`)}
                                className="p-1.5 bg-slate-900 border border-slate-800 hover:border-slate-750 text-slate-300 hover:text-white rounded-lg transition-all"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 8. Trustee Approval Workflow Wizard */}
                {activeWorkflow === 8 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Pending Multi-Sig Trustee Approvals</h4>
                        <div className="space-y-2">
                          {pendingApprovals.map((ap) => (
                            <div 
                              key={ap.id}
                              onClick={() => setWorkflowState(ap)}
                              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                workflowState.id === ap.id 
                                  ? 'border-emerald-500 bg-emerald-500/5 text-white' 
                                  : 'border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] text-slate-500 font-mono uppercase">{ap.id} • Created by {ap.creator}</span>
                                <span className="text-xs font-mono font-black text-emerald-400">${ap.amount.toLocaleString()}</span>
                              </div>
                              <p className="text-xs font-bold text-slate-200 leading-relaxed uppercase font-mono">{ap.title}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Co-Trustee Dual Signature Sign-off</h4>
                        <p className="text-[10px] text-slate-400 font-mono">You are signing as the Primary Trustee using HSM-backed Private Key escrow.</p>
                        <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 space-y-3 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase">Dual-Trustee Signatures Checklist:</p>
                          <div className="space-y-2 text-[11px]">
                            <div className="flex justify-between items-center">
                              <span>Trustee 1: Jennifer Marie Garcia (You)</span>
                              <button 
                                onClick={() => {
                                  setWorkflowState((prev: any) => ({
                                    ...prev,
                                    signers: { ...prev.signers, t1: true }
                                  }));
                                  addNotification("Primary Trustee signed.");
                                }}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded uppercase ${
                                  workflowState.signers?.t1 ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500 text-slate-950 hover:bg-rose-600'
                                }`}
                              >
                                {workflowState.signers?.t1 ? 'SIGNED (HSM_ROOT_A)' : 'SIGN RECORD'}
                              </button>
                            </div>
                            <div className="flex justify-between items-center">
                              <span>Trustee 2: SW Partners Co-Trustee</span>
                              <button 
                                onClick={() => {
                                  setWorkflowState((prev: any) => ({
                                    ...prev,
                                    signers: { ...prev.signers, t2: true }
                                  }));
                                  addNotification("Co-Trustee signed.");
                                }}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded uppercase ${
                                  workflowState.signers?.t2 ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500 text-slate-950 hover:bg-rose-600'
                                }`}
                              >
                                {workflowState.signers?.t2 ? 'SIGNED (HSM_CO_B)' : 'SIGN RECORD'}
                              </button>
                            </div>
                            <div className="flex justify-between items-center">
                              <span>Regulatory Compliance Officer</span>
                              <button 
                                onClick={() => {
                                  setWorkflowState((prev: any) => ({
                                    ...prev,
                                    signers: { ...prev.signers, compliance: true }
                                  }));
                                  addNotification("Compliance cleared.");
                                }}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded uppercase ${
                                  workflowState.signers?.compliance ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500 text-slate-950 hover:bg-rose-600'
                                }`}
                              >
                                {workflowState.signers?.compliance ? 'CLEARED_COMPLIANCE' : 'APPROVE COMPLIANCE'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Multi-Sig Approval Finalized</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          All co-signers and compliance audits have concluded successfully. The transaction has been dispatched and logged.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 9. Estate Distribution Wizard */}
                {activeWorkflow === 9 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Verify Certificate & Passing</h4>
                        <div className="grid grid-cols-2 gap-4 font-mono text-xs">
                          <div>
                            <label className="text-[10px] text-slate-400 uppercase">Grantor Name</label>
                            <input 
                              type="text" 
                              value={workflowState.grantorName || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, grantorName: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400 uppercase">State Death Certificate Registrar ID</label>
                            <input 
                              type="text" 
                              value={workflowState.certificateId || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, certificateId: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Transition Successor Trustees</h4>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">Bylaws auto-activate the transition of primary voting powers to Successor Trustees.</p>
                        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase">Successor Activation Checklist:</p>
                          <div className="space-y-1.5 text-[11px]">
                            <div className="flex justify-between text-emerald-400 font-bold">
                              <span>Successor Trustee Status:</span>
                              <span>Jennifer Marie Garcia (Activated - 100% power)</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                              <span>Decedents Signing Key Status:</span>
                              <span className="text-rose-400 font-bold">REVOKED (Locked automatically)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Calculate & Split Asset Portions</h4>
                        <p className="text-[10px] text-slate-400 font-mono">Splits the assets of the Aurelius Family Trust exactly as per the deed clauses.</p>
                        <div className="space-y-2 font-mono text-xs bg-slate-950 border border-slate-800 p-4 rounded-xl">
                          <div className="flex justify-between pb-2 border-b border-slate-900">
                            <span>Total Pool Value:</span>
                            <span className="text-emerald-400 font-bold">$45,000,000</span>
                          </div>
                          <div className="flex justify-between pt-1 text-[11px]">
                            <span>Eleanor Aurelius (Daughter) - 60% Split:</span>
                            <span className="text-white font-bold">$27,000,000</span>
                          </div>
                          <div className="flex justify-between pt-1 text-[11px]">
                            <span>Charles Aurelius (Son) - 40% Split:</span>
                            <span className="text-white font-bold">$18,000,000</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Draft Form 1041 & K-1 Tax Return</h4>
                        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center space-y-3">
                          <FileCode2 className="w-10 h-10 text-emerald-400 mx-auto" />
                          <p className="text-xs font-mono text-slate-200 uppercase">IRS Schedule K-1 Document Package Drafted</p>
                          <p className="text-[10px] text-slate-400">IRS tax shield equations satisfied. Estate transfer tax calculated at 0% due to GRAT shield rules.</p>
                        </div>
                      </div>
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">Estate Handover Concluded</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          The Aurelius Living Trust estate was successfully transitioned to successors. All asset holdings and files have been archived.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 10. Governance Workflow Wizard */}
                {activeWorkflow === 10 && (
                  <div className="space-y-4">
                    {currentStep === 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Draft Policy Bylaw Revision</h4>
                        <div className="space-y-3 font-mono text-xs">
                          <div>
                            <label className="text-[10px] text-slate-400">Policy Custom Title</label>
                            <input 
                              type="text" 
                              value={workflowState.title || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, title: e.target.value }))}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400">Revision Clauses Text</label>
                            <textarea 
                              value={workflowState.clauses || ''} 
                              onChange={(e) => setWorkflowState((prev: any) => ({ ...prev, clauses: e.target.value }))}
                              className="w-full h-24 bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white mt-1 focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">State Legal compliance check</h4>
                        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase">Nevada Revised Statutes (NRS) Compatibility Check:</p>
                          <div className="space-y-2 text-[11px]">
                            <div className="flex justify-between">
                              <span>NRS Chapter 163 (Trust Legislation):</span>
                              <span className="text-emerald-400 font-bold">COMPATIBLE (No conflicts)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Officer multi-sig limit threshold compatibility:</span>
                              <span className="text-emerald-400 font-bold">VALID (Approved by compliance rule 2)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Board Sign-off Votes Decision</h4>
                        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 font-mono text-xs">
                          <p className="text-[10px] text-slate-500 uppercase">Board Vote Results:</p>
                          <div className="space-y-2 text-[11px]">
                            <div className="flex justify-between">
                              <span>Jennifer Marie Garcia (Primary Trustee) Vote:</span>
                              <span className="text-emerald-400 font-bold">YES (APPROVED)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Sovereign Partners Officer Vote:</span>
                              <span className="text-emerald-400 font-bold">YES (APPROVED)</span>
                            </div>
                            <div className="flex justify-between border-t border-slate-900 pt-2 text-slate-400 font-bold">
                              <span>Quorum Resolution Outcome:</span>
                              <span className="text-emerald-400 font-bold">CARRIED (100% APPROVAL)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-200 font-mono uppercase">Publish policy block to immutable hash log</h4>
                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-center space-y-3">
                          <div className="w-10 h-10 rounded-full border border-dashed border-emerald-500 animate-spin mx-auto flex items-center justify-center">
                            <Lock className="w-4 h-4 text-emerald-400" />
                          </div>
                          <p className="text-xs font-mono text-slate-300 uppercase">Publishing version hash to decentralized registry...</p>
                        </div>
                      </div>
                    )}

                    {currentStep === 4 && (
                      <div className="space-y-4 text-center py-6">
                        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-base font-black text-white font-mono uppercase">AI Copilot Knowledge Base Synced</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Bylaw revision was published successfully under hash <span className="text-emerald-400 font-mono font-bold">0x92af83b1c8e100ae</span>. The AI Copilot model context window has been dynamically synced with these updated rules.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer Controls */}
              <div className="bg-slate-950 border-t border-slate-800 px-6 py-4 flex justify-between items-center">
                <button
                  onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                  disabled={currentStep === 0}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-200 text-xs font-bold uppercase rounded-xl transition-colors font-mono"
                >
                  Back
                </button>

                {/* Determine Next vs Finish */}
                {((activeWorkflow === 1 && currentStep < 7) ||
                  (activeWorkflow === 2 && currentStep < 4) ||
                  (activeWorkflow === 3 && currentStep < 4) ||
                  (activeWorkflow === 4 && currentStep < 3) ||
                  (activeWorkflow === 5 && currentStep < 4) ||
                  (activeWorkflow === 6 && currentStep < 2) ||
                  (activeWorkflow === 7 && currentStep < 2) ||
                  (activeWorkflow === 8 && currentStep < 2) ||
                  (activeWorkflow === 9 && currentStep < 4) ||
                  (activeWorkflow === 10 && currentStep < 4)) ? (
                  <button
                    onClick={() => {
                      if (activeWorkflow === 1 && currentStep === 6 && !drawnSignature) {
                        addNotification("Please draw/execute your signature before proceeding.");
                        return;
                      }
                      setCurrentStep(prev => prev + 1);
                    }}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs uppercase rounded-xl transition-all font-mono"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      // Final complete save handler per workflow
                      if (activeWorkflow === 1) {
                        setActiveTrusts(prev => [
                          ...prev,
                          { id: `TRST-${Math.floor(Math.random() * 800) + 200}`, name: workflowState.name, grantor: workflowState.grantorName, type: workflowState.type, netWorth: 0 }
                        ]);
                        addNotification(`Formed new trust: ${workflowState.name}`);
                      } else if (activeWorkflow === 2) {
                        setActiveAssets(prev => [
                          ...prev,
                          { name: workflowState.name, type: workflowState.type, value: workflowState.valueUsd, custodian: workflowState.custodian }
                        ]);
                        addNotification(`Registered new asset: ${workflowState.name}`);
                      } else if (activeWorkflow === 3) {
                        setRecentMovements(prev => [
                          { id: `TXN-${Math.floor(Math.random() * 900) + 100}`, desc: `Reserve Transfer to ${workflowState.destination}`, type: 'DEBIT', amount: workflowState.amount, date: '2026-07-19', status: 'SETTLED' },
                          ...prev
                        ]);
                        addNotification(`Dispatched bank rail transfer of $${workflowState.amount}`);
                      } else if (activeWorkflow === 4) {
                        setRecentMovements(prev => [
                          { id: `TXN-${Math.floor(Math.random() * 900) + 100}`, desc: `${workflowState.direction === 'SEND' ? 'On-Chain Outflow' : 'On-Chain Inflow'} (${workflowState.stablecoin})`, type: workflowState.direction === 'SEND' ? 'DEBIT' : 'CREDIT', amount: workflowState.amount, date: '2026-07-19', status: 'SETTLED' },
                          ...prev
                        ]);
                        addNotification(`Stablecoin flow logged: ${workflowState.amount} ${workflowState.stablecoin}`);
                      } else if (activeWorkflow === 5) {
                        addNotification(`Vaulted item secured: ${workflowState.itemDescription}`);
                      }
                      closeWorkflow();
                    }}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs uppercase rounded-xl transition-all font-mono"
                  >
                    Close & Finish
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Local System Notifications overlay corner */}
      {notifications.length > 0 && (
        <div className="fixed bottom-6 right-6 space-y-2 z-50 max-w-sm pointer-events-none select-none">
          <AnimatePresence>
            {notifications.map((n, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 50 }}
                className="bg-slate-900 border border-slate-800 px-4 py-3 rounded-xl flex items-center gap-2.5 shadow-xl font-mono text-[10px]"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-slate-300">{n}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
