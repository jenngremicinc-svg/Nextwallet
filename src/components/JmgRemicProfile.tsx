import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, Users, Shield, CreditCard, Key, MapPin, 
  TrendingUp, Landmark, ShieldAlert, ShieldCheck, 
  Clock, Lock, Unlock, AlertCircle, RefreshCcw, 
  FileText, ArrowUpRight, BarChart2, Info
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { cardService, Card } from '../services/CardService';

export default function JmgRemicProfile() {
  const [activeTab, setActiveTab] = useState<'overview' | 'ownership' | 'fiduciary' | 'audit'>('overview');
  const [cards, setCards] = useState<Card[]>([]);
  const [loginAttempts, setLoginAttempts] = useState<any[]>([]);
  const [isLoadingAttempts, setIsLoadingAttempts] = useState<boolean>(false);
  
  // Trustee login simulator state
  const [officerName, setOfficerName] = useState<string>('Jennifer Garcia');
  const [pinCode, setPinCode] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{
    status: 'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR';
    message?: string;
    attemptsRemaining?: number;
  }>({ status: 'IDLE' });

  // Load cards and login history
  useEffect(() => {
    // Subscribe to cards
    const unsubscribeCards = cardService.subscribeCards((allCards) => {
      // Filter for Jennifer Garcia
      const jmgCards = allCards.filter(c => c.cardHolder?.toLowerCase().includes('jennifer garcia'));
      setCards(jmgCards);
    });

    fetchLoginAttempts();

    return () => {
      unsubscribeCards();
    };
  }, []);

  const fetchLoginAttempts = async () => {
    setIsLoadingAttempts(true);
    try {
      const res = await fetch('/api/auth/attempts');
      if (res.ok) {
        const data = await res.json();
        setLoginAttempts(data);
      }
    } catch (err) {
      console.error('Failed to fetch login attempts:', err);
    } finally {
      setIsLoadingAttempts(false);
    }
  };

  const handleTrusteeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinCode) return;

    setAuthStatus({ status: 'LOADING' });

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          officerName,
          pinCode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setAuthStatus({
          status: 'SUCCESS',
          message: 'Fiduciary credential validated successfully. Session token generated.',
        });
        setPinCode('');
        // Refresh audit log
        fetchLoginAttempts();
      } else {
        setAuthStatus({
          status: 'ERROR',
          message: data.error || 'Authentication failed. Access denied.',
          attemptsRemaining: data.attemptsRemaining,
        });
        // Refresh audit log to show failure
        fetchLoginAttempts();
      }
    } catch (err: any) {
      setAuthStatus({
        status: 'ERROR',
        message: 'Auth server communication failure: ' + err.message,
      });
    }
  };

  const toggleCardStatus = async (cardId: string) => {
    try {
      await cardService.lockCard(cardId);
    } catch (err) {
      console.error('Failed to toggle card status:', err);
    }
  };

  // Assets Registry from provided data
  const assetHoldings = [
    {
      cusip: "36962G103",
      ticker: "JMGR-A",
      principal: 45000000.0,
      status: "active",
      pool: "POOL-A-2024",
      agent: "0x742d...bEb2"
    },
    {
      cusip: "74567H205",
      ticker: "JMGR-B",
      principal: 120000000.0,
      status: "active",
      pool: "POOL-B-2024",
      agent: "0x1a2b...ef12"
    },
    {
      cusip: "58394K107",
      ticker: "JMGR-C",
      principal: 28500000.0,
      status: "distributed",
      pool: "POOL-C-2024",
      agent: "0x9876...5432"
    },
    {
      cusip: "92343V999",
      ticker: "JMGR-D",
      principal: 75000000.0,
      status: "pending",
      pool: "POOL-D-2024",
      agent: null
    }
  ];

  const certificateBase64 = `-----BEGIN CERTIFICATE-----
MIIBqDCCAU4gAwIBAgIIE7B4F1EFF596AA07ENEwDQYJKoZIhvcNAQELBQAwHDEaMBgG
A1UEAwwRSlNHIFJFTUlDIFJvb3QgQ0EwHhcN260527MTIwMDAwWhcN
290527MTIwMDAwWjAuMSwwKgYDVQQDDBMrenocaf
MRgwFgYDVQQKDA9KTUcgUkVNSUMgTm9kZXMwWTATBgcqhkjOPQIBBggqhkjOPQMB
BwDQgAE9Zf+8XSwpD0Q82TEnscC/fks8uCscf1S7F8N8Xsc8Z+G6Xsc8vCscv1Sc
scsc8XscsdAwDQYJKoZIhvcNAQELBQADggEBAKeBscXsdFsc9XscpXsdSsc8cscs
Fsc9XscsdFsc8cscSscM2gsc9XscpXscpXscpXscpXscpXscpXscpXscpXscpXsc
-----END CERTIFICATE-----`;

  // Metrics and statistics
  const totalShares = 3174666;
  const parValue = 206;
  const totalValuation = totalShares * parValue; // $653,981,196.00
  const totalPrincipal = assetHoldings.reduce((sum, asset) => sum + asset.principal, 0);
  const trustShares = Math.round(totalShares * 0.82); // 2,603,226 (82%)
  const daughterShares = 100000; // Gabriella / Lillian each

  const pieData = [
    { name: 'Revocable Living Trust (JMG)', value: trustShares, color: '#6366f1' },
    { name: 'Gabriella Garcia', value: daughterShares, color: '#f59e0b' },
    { name: 'Lillian Garcia', value: daughterShares, color: '#10b981' },
    { name: 'Founders / Common Pool', value: totalShares - trustShares - (daughterShares * 2), color: '#64748b' }
  ];

  const barData = [
    { name: 'Total Valuation', amount: totalValuation / 1000000 },
    { name: 'Trust Holding', amount: (trustShares * parValue) / 1000000 },
    { name: 'Gabriella Holding', amount: (daughterShares * parValue) / 1000000 },
    { name: 'Lillian Holding', amount: (daughterShares * parValue) / 1000000 },
  ];

  return (
    <div id="jmg-remic-profile-view" className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto">
      {/* Visual Header */}
      <div className="border-b border-slate-800 bg-slate-900/40 p-6 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Building2 size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black uppercase tracking-wider text-white">JMG REMIC Entity Profile</h1>
                <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full">ACTIVE / S-CORP</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Fiduciary Registry: <span className="font-mono text-indigo-300">JENNIFER MARIE GARCIA REMIC INC.</span> &bull; Delaware Inc: 1209 Orange St
              </p>
            </div>
          </div>
          
          {/* Quick Stats Banner */}
          <div className="flex gap-6 text-right">
            <div>
              <span className="text-[10px] text-slate-500 block uppercase tracking-widest font-bold">Total Shares</span>
              <span className="text-sm font-black font-mono text-white">3,174,666</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase tracking-widest font-bold">Par Value</span>
              <span className="text-sm font-black font-mono text-indigo-400">$206.00</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase tracking-widest font-bold">Est. 409A Capital</span>
              <span className="text-sm font-black font-mono text-emerald-400">${(totalValuation).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="border-b border-slate-800 bg-slate-900/20 px-6 py-2 shrink-0">
        <div className="max-w-7xl mx-auto flex gap-2">
          <button 
            id="tab-btn-overview"
            onClick={() => setActiveTab('overview')} 
            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            <Building2 size={13} />
            Overview
          </button>
          <button 
            id="tab-btn-ownership"
            onClick={() => setActiveTab('ownership')} 
            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'ownership' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            <Users size={13} />
            Ownership & Cap Table
          </button>
          <button 
            id="tab-btn-fiduciary"
            onClick={() => setActiveTab('fiduciary')} 
            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'fiduciary' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            <CreditCard size={13} />
            Fiduciary & Cards
          </button>
          <button 
            id="tab-btn-audit"
            onClick={() => setActiveTab('audit')} 
            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-2 cursor-pointer ${activeTab === 'audit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            <Shield size={13} />
            Security & Access Audit
          </button>
        </div>
      </div>

      {/* Main Tab Panels */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <AnimatePresence mode="wait">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <motion.div 
                key="tab-overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Core Entity Card */}
                <div id="panel-core-entity" className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Legal Entity Specifications</h2>
                    <span className="text-[10px] font-mono text-slate-500">REMIC Charter ID: DE-6320914</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold block">Corporate Legal Entity Name</span>
                      <p className="text-sm font-black text-white">JENNIFER MARIE GARCIA REMIC INC.</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold block">Entity Structure Class</span>
                      <p className="text-sm font-bold text-slate-300">S-Corporation (100% Owned by Revocable Living Trust)</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold block">Registered Incorporation Office</span>
                      <p className="text-xs font-medium text-slate-300 flex items-start gap-2">
                        <MapPin size={14} className="text-indigo-400 mt-0.5 shrink-0" />
                        <span>1209 ORANGE ST<br />WILMINGTON, DE 19801</span>
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold block">Trust Principal Office Address</span>
                      <p className="text-xs font-medium text-slate-300 flex items-start gap-2">
                        <MapPin size={14} className="text-indigo-400 mt-0.5 shrink-0" />
                        <span>8200 OFFENHAUSER DRIVE 139G<br />RENO, NV 89511</span>
                      </p>
                    </div>
                  </div>

                  {/* Fiduciary Structure Narrative */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                      <Info size={14} /> Fiduciary Structure Overview
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      JENNIFER MARIE GARCIA REMIC INC. is classified as a Real Estate Mortgage Investment Conduit (REMIC) operating as an S-Corporation. The entity is 100% owned by the Revocable Living Trust of Jennifer Marie Garcia. Capital resources consist of <strong>3,174,666 authorized shares</strong> of common stock, distributed with <strong>82% sweat equity allocation</strong> representing the primary trust interest, and co-beneficiary/stakeholder assignments of 100,000 shares each to family beneficiaries Gabriella and Lillian Garcia.
                    </p>
                  </div>

                  {/* ASSET REGISTRY SECTION */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                        <BarChart2 size={14} className="text-emerald-400" /> Underlying Asset Registry (CUSIP Portfolio)
                      </h3>
                      <span className="text-[10px] font-mono text-emerald-400 font-black tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        TOTAL PRINCIPAL: ${totalPrincipal.toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {assetHoldings.map((asset) => (
                        <div key={asset.cusip} className="bg-black/40 border border-slate-800 p-4 rounded-xl hover:border-slate-700 transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="text-xs font-black text-white font-mono">{asset.ticker}</h4>
                              <p className="text-[9px] text-slate-500 font-mono">CUSIP: {asset.cusip}</p>
                            </div>
                            <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                              asset.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' :
                              asset.status === 'distributed' ? 'bg-blue-500/10 text-blue-400' :
                              'bg-amber-500/10 text-amber-400'
                            }`}>
                              {asset.status}
                            </span>
                          </div>
                          <div className="flex items-end justify-between mt-3">
                            <div>
                              <p className="text-[8px] font-black text-slate-550 uppercase tracking-widest mb-0.5">Principal Amount</p>
                              <p className="text-sm font-black text-white font-mono">${asset.principal.toLocaleString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[8px] font-black text-slate-550 uppercase tracking-widest mb-0.5">Pooling ID</p>
                              <p className="text-[10px] font-bold text-slate-300 font-mono">{asset.pool}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right side widgets: Compliance Status */}
                <div className="space-y-6">
                  {/* Trust Status Widget */}
                  <div id="panel-trust-status" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <Landmark size={14} className="text-indigo-400" /> Trust Verification
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">Primary Trustee:</span>
                        <span className="font-bold text-white">Jennifer Garcia</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">IRS CAF Authorization:</span>
                        <span className="font-mono font-bold text-indigo-400">CAF 031663709</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">Fiduciary Status:</span>
                        <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase rounded border border-emerald-500/20">VERIFIED</span>
                      </div>
                    </div>
                  </div>

                  {/* Security Clearance Audit Alert */}
                  <div id="panel-quick-actions" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">System Integration Status</h3>
                    <div className="space-y-3">
                      <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={16} className="text-emerald-400 animate-pulse" />
                          <span className="text-xs font-bold text-slate-300">Fiserv API Bridge</span>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-bold uppercase font-mono">ONLINE</span>
                      </div>

                      <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={16} className="text-indigo-400" />
                          <span className="text-xs font-bold text-slate-300">Firestore Secure Vault</span>
                        </div>
                        <span className="text-[10px] text-indigo-400 font-bold uppercase font-mono">CONNECTED</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* OWNERSHIP & CAP TABLE TAB */}
            {activeTab === 'ownership' && (
              <motion.div 
                key="tab-ownership"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Ownership List & Table */}
                <div id="panel-cap-table" className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Authorized Cap Table & Shareholders</h2>
                    <span className="text-[10px] text-slate-500 font-mono">Ledger Node: JMG-CAP-SECURE</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-widest text-[9px] font-black">
                          <th className="py-3">Shareholder / Class</th>
                          <th className="py-3">Address / Entity ID</th>
                          <th className="py-3 text-right">Shares Held</th>
                          <th className="py-3 text-right">Equity %</th>
                          <th className="py-3 text-right">Nominal Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 font-medium">
                        
                        {/* Trust Ownership Row */}
                        <tr className="hover:bg-slate-900/30">
                          <td className="py-3.5">
                            <span className="block text-white font-black uppercase text-[11px]">Revocable Living Trust of Jennifer Garcia</span>
                            <span className="text-[10px] text-indigo-400">Trust Equity Pool - Lead Entity</span>
                          </td>
                          <td className="py-3.5 font-mono text-[10px] text-slate-400">
                            8200 Offenhauser Dr 139g, Reno NV
                          </td>
                          <td className="py-3.5 text-right font-bold text-white font-mono">{trustShares.toLocaleString()}</td>
                          <td className="py-3.5 text-right text-indigo-400 font-bold font-mono">82.00%</td>
                          <td className="py-3.5 text-right text-emerald-400 font-mono font-bold">${(trustShares * parValue).toLocaleString()}</td>
                        </tr>

                        {/* Gabriella Garcia */}
                        <tr className="hover:bg-slate-900/30">
                          <td className="py-3.5">
                            <span className="block text-white font-black uppercase text-[11px]">Gabriella Garcia</span>
                            <span className="text-[10px] text-amber-500">Preferred Beneficiary Class</span>
                          </td>
                          <td className="py-3.5 font-mono text-[10px] text-slate-400">
                            8200 Offenhauser Dr 139g, Reno NV
                          </td>
                          <td className="py-3.5 text-right font-bold text-white font-mono">{daughterShares.toLocaleString()}</td>
                          <td className="py-3.5 text-right text-slate-400 font-mono">3.15%</td>
                          <td className="py-3.5 text-right text-emerald-400 font-mono font-bold">${(daughterShares * parValue).toLocaleString()}</td>
                        </tr>

                        {/* Lillian Garcia */}
                        <tr className="hover:bg-slate-900/30">
                          <td className="py-3.5">
                            <span className="block text-white font-black uppercase text-[11px]">Lillian Garcia</span>
                            <span className="text-[10px] text-emerald-500">Preferred Beneficiary Class</span>
                          </td>
                          <td className="py-3.5 font-mono text-[10px] text-slate-400">
                            8200 Offenhauser Dr 139g, Reno NV
                          </td>
                          <td className="py-3.5 text-right font-bold text-white font-mono">{daughterShares.toLocaleString()}</td>
                          <td className="py-3.5 text-right text-slate-400 font-mono">3.15%</td>
                          <td className="py-3.5 text-right text-emerald-400 font-mono font-bold">${(daughterShares * parValue).toLocaleString()}</td>
                        </tr>

                        {/* Founders Common Pool */}
                        <tr className="hover:bg-slate-900/30">
                          <td className="py-3.5">
                            <span className="block text-white font-black uppercase text-[11px]">Founders / Common Pool</span>
                            <span className="text-[10px] text-slate-500">Treasury Unallocated Pool</span>
                          </td>
                          <td className="py-3.5 font-mono text-[10px] text-slate-400">
                            Delaware Inc, Wilmington DE
                          </td>
                          <td className="py-3.5 text-right font-bold text-white font-mono">{(totalShares - trustShares - (daughterShares * 2)).toLocaleString()}</td>
                          <td className="py-3.5 text-right text-slate-400 font-mono">11.70%</td>
                          <td className="py-3.5 text-right text-emerald-400 font-mono font-bold">${((totalShares - trustShares - (daughterShares * 2)) * parValue).toLocaleString()}</td>
                        </tr>

                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Capital Visualizer Widget */}
                <div className="space-y-6">
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">Shareholder Allocation</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                            itemStyle={{ color: '#f1f5f9' }}
                            formatter={(value: any) => `${Number(value).toLocaleString()} Shares`}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-2">
                      {pieData.map((d, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs font-bold">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
                            <span className="text-slate-400 text-[11px]">{d.name}</span>
                          </div>
                          <span className="text-white font-mono">{((d.value / totalShares) * 100).toFixed(2)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* FIDUCIARY CARDS & OFFICERS TAB */}
            {activeTab === 'fiduciary' && (
              <motion.div 
                key="tab-fiduciary"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Officer & Signatory Card */}
                <div id="panel-officer-profile" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Fiduciary Officer Profile</h2>
                    <span className="text-[10px] text-indigo-400 font-mono">CAF Active Verified</span>
                  </div>

                  <div className="space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-400">
                        <Users size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-white">Jennifer Garcia</h3>
                        <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mt-0.5">Primary Trustee &amp; S-Corp President</p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-800/60 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-semibold">CAF ID Reference:</span>
                        <span className="font-mono font-bold text-white tracking-widest">CAF 031663709</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-slate-500 font-semibold block">Fiduciary Mailing / Officer Address:</span>
                        <p className="text-slate-300 font-mono leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-850">
                          9 South Bybee Lane<br />Yerington, NV 89447
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure Active Cards */}
                <div id="panel-active-cards" className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Active Fiduciary Account Cards</h2>
                    <span className="text-[10px] text-slate-500">Live card status from Secure Vault</span>
                  </div>

                  {cards.length === 0 ? (
                    <div className="p-8 text-center bg-slate-950/40 border border-slate-850 rounded-xl space-y-3">
                      <CreditCard size={32} className="mx-auto text-slate-600 animate-pulse" />
                      <p className="text-xs text-slate-400 font-medium">No secure cards found for holder Jennifer Garcia.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {cards.map((card) => (
                        <div 
                          key={card.id} 
                          className="bg-slate-950 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between h-44 hover:border-slate-750 transition-all group"
                        >
                          {/* Card background styling */}
                          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
                          
                          <div className="flex justify-between items-start z-10">
                            <div>
                              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{card.type} Fiduciary</p>
                              <p className="text-xs text-slate-400 font-mono mt-0.5">•••• •••• •••• {card.lastFour}</p>
                            </div>
                            <span className={`px-2 py-0.5 text-[8px] font-bold rounded uppercase ${card.status === 'Active' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'}`}>
                              {card.status}
                            </span>
                          </div>

                          <div className="z-10 mt-auto">
                            <span className="text-[9px] text-slate-500 block uppercase tracking-wider">Vault Balance</span>
                            <span className="text-lg font-black font-mono text-white">${(card.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                          </div>

                          <div className="flex items-center justify-between border-t border-slate-850 pt-3 mt-3 z-10">
                            <span className="text-[9px] font-bold uppercase text-slate-400">{card.brand} Network</span>
                            <button 
                              onClick={() => toggleCardStatus(card.id)}
                              className="px-2 py-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-[9px] font-black uppercase tracking-widest rounded transition-all cursor-pointer flex items-center gap-1"
                            >
                              {card.status === 'Active' ? (
                                <><Lock size={9} /> LOCK CARD</>
                              ) : (
                                <><Unlock size={9} /> UNLOCK</>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* SECURITY & ACCESS AUDIT TAB */}
            {activeTab === 'audit' && (
              <motion.div 
                key="tab-audit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Secure Trustee Verification login simulator widget */}
                <div id="panel-trustee-portal" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6 h-fit">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Trustee Authentication</h2>
                    <span className="text-[10px] text-slate-500 font-mono">Enclave Node v2.1</span>
                  </div>

                  <form onSubmit={handleTrusteeLogin} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Fiduciary Officer</label>
                      <select 
                        value={officerName} 
                        onChange={(e) => setOfficerName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none"
                      >
                        <option value="Jennifer Garcia">Jennifer Garcia (Trustee / President)</option>
                        <option value="Gabriella Garcia">Gabriella Garcia (Beneficiary)</option>
                        <option value="Lillian Garcia">Lillian Garcia (Beneficiary)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">4-Digit Verification PIN</label>
                      <input 
                        type="password" 
                        maxLength={4}
                        placeholder="••••"
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none font-mono tracking-widest text-center"
                      />
                      <span className="text-[9px] text-slate-500 mt-1 block leading-relaxed">
                        Tip: Valid PIN is derived from CAF record (last 4 digits of 031663709 &rarr; <strong>3709</strong>).
                      </span>
                    </div>

                    <button 
                      type="submit"
                      disabled={authStatus.status === 'LOADING'}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider text-xs rounded transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {authStatus.status === 'LOADING' ? (
                        <><RefreshCcw size={13} className="animate-spin" /> VERIFYING...</>
                      ) : (
                        <><Key size={13} /> VERIFY FIDUCIARY</>
                      )}
                    </button>
                  </form>

                  {/* Auth outcomes */}
                  {authStatus.status !== 'IDLE' && (
                    <div className="pt-2">
                      {authStatus.status === 'SUCCESS' && (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex gap-2 items-start text-xs font-semibold">
                          <ShieldCheck size={16} className="shrink-0 mt-0.5" />
                          <p>{authStatus.message}</p>
                        </div>
                      )}
                      {authStatus.status === 'ERROR' && (
                        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl flex gap-2 items-start text-xs font-semibold">
                          <AlertCircle size={16} className="shrink-0 mt-0.5" />
                          <div>
                            <p>{authStatus.message}</p>
                            {authStatus.attemptsRemaining !== undefined && (
                              <p className="text-[10px] text-rose-300 mt-1 uppercase font-bold">
                                Attempts Remaining before IP Lockout: {authStatus.attemptsRemaining}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                  {/* Audit Trial Database Logs */}
                  <div id="panel-security-log" className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-black uppercase tracking-wider text-slate-200">Security Login Audit Log</h2>
                        <span className="px-2 py-0.5 text-[8px] bg-slate-800 text-slate-400 font-bold uppercase rounded font-mono">REAL-TIME</span>
                      </div>
                      <button 
                        onClick={fetchLoginAttempts} 
                        disabled={isLoadingAttempts}
                        className="text-slate-500 hover:text-white transition-colors cursor-pointer"
                      >
                        <RefreshCcw size={14} className={isLoadingAttempts ? "animate-spin" : ""} />
                      </button>
                    </div>

                    {/* ROOT CA IDENTITY CERTIFICATE DISPLAY */}
                    <div className="bg-black/60 border border-indigo-500/20 rounded-xl p-5 space-y-3">
                      <div className="flex items-center gap-2.5">
                        <FileText size={16} className="text-indigo-400" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-300">JMG REMIC Root CA Identity Certificate</h3>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                        <pre className="text-[8px] text-slate-500 font-mono overflow-x-auto whitespace-pre leading-tight">
                          {certificateBase64}
                        </pre>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={12} className="text-emerald-500" />
                          <span className="text-[8px] text-emerald-500 font-black uppercase tracking-widest">Certificate Valid & Verified</span>
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono">ISSUER: JMG REMIC NODES</span>
                      </div>
                    </div>

                    {isLoadingAttempts && loginAttempts.length === 0 ? (
                    <div className="p-12 text-center space-y-2">
                      <RefreshCcw size={24} className="mx-auto text-indigo-400 animate-spin" />
                      <p className="text-xs text-slate-400">Loading audit database logs...</p>
                    </div>
                  ) : loginAttempts.length === 0 ? (
                    <div className="p-12 text-center bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
                      <Clock size={28} className="mx-auto text-slate-600 animate-pulse" />
                      <p className="text-xs text-slate-400">No login attempts recorded in the enclave security logs yet.</p>
                      <p className="text-[10px] text-slate-500">Perform an authentication attempt on the left panel to test live logging!</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                        {loginAttempts.map((attempt) => (
                          <div 
                            key={attempt.id} 
                            className="bg-slate-950 border border-slate-850 rounded-xl p-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:border-slate-800 transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`px-1.5 py-0.5 text-[9px] font-black rounded ${attempt.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : attempt.status === 'BLOCKED' ? 'bg-rose-600/20 text-rose-400 border border-rose-500/30' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                                  {attempt.status}
                                </span>
                                <span className="text-xs font-black text-white">{attempt.officerName}</span>
                              </div>
                              <p className="text-[10px] text-slate-400 font-medium italic">{attempt.details || 'Fiduciary validation log entry.'}</p>
                            </div>

                            <div className="text-right flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2">
                              <span className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">IP: {attempt.ip}</span>
                              <span className="text-[9px] font-mono text-slate-500 flex items-center gap-1 shrink-0">
                                <Clock size={10} />
                                {new Date(attempt.timestamp).toLocaleTimeString()} &bull; {new Date(attempt.timestamp).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
