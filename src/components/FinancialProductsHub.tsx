import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CreditCard, 
  Wallet, 
  BrainCircuit, 
  FileText,
  ArrowRightLeft,
  ChevronRight,
  Plus,
  ShieldCheck,
  Zap
} from 'lucide-react';

export default function FinancialProductsHub({ addToast, setActiveMainTab }: { addToast?: any, setActiveMainTab?: any }) {
  const [activeSubTab, setActiveSubTab] = useState<'CATALOG' | 'PAYMENTS' | 'CARDS' | 'BILLING' | 'WALLET' | 'INTELLIGENCE'>('CATALOG');

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-indigo-500/30">
      <div className="max-w-[1600px] mx-auto px-6 py-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-bold tracking-widest uppercase">
              <Zap size={14} className="text-indigo-400" />
              <span>Sprint 16</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white uppercase italic">
              Financial Products & Payments
            </h1>
            <p className="text-slate-400 font-mono text-sm max-w-2xl">
              Foundation for scalable trust product issuance, universal payment routing, and autonomous intelligence.
            </p>
          </div>
          <div className="flex gap-4">
            <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold uppercase tracking-widest text-xs transition-colors flex items-center gap-2">
              <Plus size={16} /> New Product
            </button>
          </div>
        </div>

        {/* Sub-Navigation */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 p-1 bg-slate-900/50 rounded-2xl border border-slate-800 w-fit">
          <button 
            onClick={() => setActiveSubTab('CATALOG')}
            className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'CATALOG' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <Building2 size={14} /> Product Catalog
          </button>
          <button 
            onClick={() => setActiveSubTab('PAYMENTS')}
            className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'PAYMENTS' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <ArrowRightLeft size={14} /> Payment Hub
          </button>
          <button 
            onClick={() => setActiveSubTab('CARDS')}
            className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'CARDS' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <CreditCard size={14} /> Card Mgmt
          </button>
          <button 
            onClick={() => setActiveSubTab('BILLING')}
            className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'BILLING' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <FileText size={14} /> Billing & Colls
          </button>
          <button 
            onClick={() => setActiveSubTab('WALLET')}
            className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'WALLET' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <Wallet size={14} /> Client Wallet
          </button>
          <button 
            onClick={() => setActiveSubTab('INTELLIGENCE')}
            className={`px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'INTELLIGENCE' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <BrainCircuit size={14} /> Payment AI
          </button>
        </div>

        {/* Content Area */}
        <div className="space-y-6">
          {activeSubTab === 'CATALOG' && <ProductCatalogView />}
          {activeSubTab === 'PAYMENTS' && <PaymentHubView />}
          {activeSubTab === 'CARDS' && <CardManagementView />}
          {activeSubTab === 'BILLING' && <BillingView />}
          {activeSubTab === 'WALLET' && <ClientWalletView />}
          {activeSubTab === 'INTELLIGENCE' && <PaymentIntelligenceView />}
        </div>
      </div>
    </div>
  );
}

// Sub-components
function ProductCatalogView() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch('/api/v1/products')
      .then(res => res.json())
      .then(data => setProducts(data.products))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Financial Products Catalog</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((p: any) => (
            <div key={p.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition-colors cursor-pointer group">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">{p.code}</span>
                <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${p.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>{p.status}</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1">{p.name}</h3>
              <p className="text-xs text-slate-500 font-mono mb-6">{p.type}</p>
              
              <div className="flex justify-between items-end border-t border-slate-800/50 pt-4 mt-auto">
                <div>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Risk Rating</p>
                  <p className="text-lg font-mono text-white">{p.riskRating}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Currency</p>
                  <p className="text-sm font-mono text-slate-300">{p.currency}</p>
                </div>
              </div>
            </div>
          ))}
          <div className="bg-slate-950 border border-slate-800 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-slate-500 hover:text-indigo-400 hover:border-indigo-500/50 transition-all cursor-pointer">
            <Plus size={32} className="mb-2" />
            <p className="text-xs font-bold uppercase tracking-widest">Define New Product</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentHubView() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Unified Payment Hub</h2>
      <div className="text-center py-20 border border-slate-800 border-dashed rounded-2xl">
        <ArrowRightLeft size={48} className="mx-auto text-slate-600 mb-4" />
        <h3 className="text-lg font-bold text-slate-300 mb-2">Payment Orchestration Engine</h3>
        <p className="text-sm text-slate-500 font-mono max-w-md mx-auto">
          Centralized routing for ACH, Wire, Internal Ledger, and Digital Asset settlement. Requires workflow integration.
        </p>
      </div>
    </div>
  );
}

function CardManagementView() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Card Management</h2>
      <div className="text-center py-20 border border-slate-800 border-dashed rounded-2xl">
        <CreditCard size={48} className="mx-auto text-slate-600 mb-4" />
        <h3 className="text-lg font-bold text-slate-300 mb-2">Virtual & Physical Issuance</h3>
        <p className="text-sm text-slate-500 font-mono max-w-md mx-auto">
          Manage spending limits, freeze states, and real-time authorizations via Gateway Profiles.
        </p>
      </div>
    </div>
  );
}

function BillingView() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Billing & Collections</h2>
      <div className="text-center py-20 border border-slate-800 border-dashed rounded-2xl">
        <FileText size={48} className="mx-auto text-slate-600 mb-4" />
        <h3 className="text-lg font-bold text-slate-300 mb-2">Automated Receivables</h3>
        <p className="text-sm text-slate-500 font-mono max-w-md mx-auto">
          Invoice generation, recurring billing, and aging reports integrated with the ledger.
        </p>
      </div>
    </div>
  );
}

function ClientWalletView() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Client Wallet Experience</h2>
      <div className="text-center py-20 border border-slate-800 border-dashed rounded-2xl">
        <Wallet size={48} className="mx-auto text-slate-600 mb-4" />
        <h3 className="text-lg font-bold text-slate-300 mb-2">Unified Client Dashboard</h3>
        <p className="text-sm text-slate-500 font-mono max-w-md mx-auto">
          Consolidated view of trust balances, card activity, and digital assets.
        </p>
      </div>
    </div>
  );
}

function PaymentIntelligenceView() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
      <h2 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">Payment Intelligence</h2>
      <div className="text-center py-20 border border-slate-800 border-dashed rounded-2xl">
        <BrainCircuit size={48} className="mx-auto text-slate-600 mb-4" />
        <h3 className="text-lg font-bold text-slate-300 mb-2">AI-Driven Liquidity & Routing</h3>
        <p className="text-sm text-slate-500 font-mono max-w-md mx-auto">
          Predictive funding source recommendation, anomaly detection, and auto-reconciliation.
        </p>
      </div>
    </div>
  );
}
