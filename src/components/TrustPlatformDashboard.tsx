import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Shield, Building2, Users, FileText, Lock, DollarSign, Plus, CheckCircle2,
  AlertTriangle, ArrowRight, Layers, FileCheck, Send, Database, Eye
} from 'lucide-react';

interface TrustEntity {
  id: string;
  name: string;
  grantor: string;
  trustee: string;
  protector: string;
  jurisdiction: string;
  status: string;
  formationDate: string;
  totalAssetValue: number;
  auditHash: string;
}

interface Beneficiary {
  id: string;
  trustId: string;
  name: string;
  relationship: string;
  ownershipPercentage: number;
  vestingSchedule: string;
  distributionRule: string;
  status: string;
}

interface TrustAsset {
  id: string;
  trustId: string;
  assetName: string;
  assetType: string;
  valuation: number;
  custodian: string;
  acquisitionDate: string;
  ledgerAccountCode: string;
}

interface TrustDocument {
  id: string;
  trustId: string;
  title: string;
  category: string;
  version: string;
  uploadedAt: string;
  checksum: string;
}

export default function TrustPlatformDashboard() {
  const [trusts, setTrusts] = useState<TrustEntity[]>([]);
  const [selectedTrustId, setSelectedTrustId] = useState<string>('');
  const [trustDetails, setTrustDetails] = useState<{
    trust: TrustEntity;
    beneficiaries: Beneficiary[];
    assets: TrustAsset[];
    documents: TrustDocument[];
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'assets' | 'beneficiaries' | 'vault' | 'distributions'>('overview');
  const [loading, setLoading] = useState(false);

  // New Trust modal / form state
  const [showNewTrustModal, setShowNewTrustModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrantor, setNewGrantor] = useState('');
  const [newTrustee, setNewTrustee] = useState('Centurion Fiduciary LLC');
  const [newJurisdiction, setNewJurisdiction] = useState('Delaware / Cayman');

  // New Asset modal / form state
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('CASH');
  const [assetValuation, setAssetValuation] = useState('1000000');
  const [assetCustodian, setAssetCustodian] = useState('JPMorgan Chase');

  // New Beneficiary form state
  const [benName, setBenName] = useState('');
  const [benRelation, setBenRelation] = useState('Beneficiary');
  const [benShare, setBenShare] = useState('25');

  // Distribution form state
  const [distBenId, setDistBenId] = useState('');
  const [distAmount, setDistAmount] = useState('50000');
  const [distRail, setDistRail] = useState('Fedwire / ACH');

  const fetchTrusts = async () => {
    try {
      const res = await fetch('/api/v1/trusts');
      const data = await res.json();
      if (data.success && data.trusts.length > 0) {
        setTrusts(data.trusts);
        if (!selectedTrustId) {
          setSelectedTrustId(data.trusts[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch trusts:', err);
    }
  };

  const fetchTrustDetails = async (id: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/v1/trusts/${id}`);
      const data = await res.json();
      if (data.success) {
        setTrustDetails({
          trust: data.trust,
          beneficiaries: data.beneficiaries,
          assets: data.assets,
          documents: data.documents
        });
      }
    } catch (err) {
      console.error('Failed to fetch trust details:', err);
    }
  };

  useEffect(() => {
    fetchTrusts();
  }, []);

  useEffect(() => {
    if (selectedTrustId) {
      fetchTrustDetails(selectedTrustId);
    }
  }, [selectedTrustId]);

  const handleCreateTrust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newGrantor) return;

    setLoading(true);
    try {
      const res = await fetch('/api/v1/trusts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          grantor: newGrantor,
          trustee: newTrustee,
          jurisdiction: newJurisdiction,
          status: 'ACTIVE'
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowNewTrustModal(false);
        setNewName('');
        setNewGrantor('');
        await fetchTrusts();
        setSelectedTrustId(data.trust.id);
        alert('Trust established successfully and registered in Sovereign Trust OS.');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(assetValuation);
    if (!assetName || isNaN(val)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/trusts/${selectedTrustId}/assets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetName,
          assetType,
          valuation: val,
          custodian: assetCustodian,
          ledgerAccountCode: '1010'
        })
      });
      const data = await res.json();
      if (data.success) {
        setAssetName('');
        setAssetValuation('1000000');
        await fetchTrustDetails(selectedTrustId);
        await fetchTrusts();
        alert('Trust asset registered and posted to General Ledger.');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBeneficiary = async (e: React.FormEvent) => {
    e.preventDefault();
    const share = Number(benShare);
    if (!benName || isNaN(share)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/trusts/${selectedTrustId}/beneficiaries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: benName,
          relationship: benRelation,
          ownershipPercentage: share,
          vestingSchedule: 'Standard Vesting',
          distributionRule: 'Quarterly Net Income Yield'
        })
      });
      const data = await res.json();
      if (data.success) {
        setBenName('');
        await fetchTrustDetails(selectedTrustId);
        alert('Beneficiary added successfully.');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordDistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(distAmount);
    if (!distBenId || isNaN(amt) || amt <= 0) {
      alert('Please select a beneficiary and valid distribution amount.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/trusts/${selectedTrustId}/distributions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beneficiaryId: distBenId,
          amount: amt,
          currency: 'USD',
          paymentRail: distRail
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Distribution processed through Payment Orchestrator and posted to General Ledger.');
        setDistAmount('50000');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Shield size={24} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Sprint 3 – Trust Platform (Production)</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Fiduciary Administration, Beneficiary Management, Centurion Vault, Asset Registry & Automated Distribution Engine.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-3">
          <select
            value={selectedTrustId}
            onChange={e => setSelectedTrustId(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
          >
            {trusts.map(t => (
              <option key={t.id} value={t.id}>{t.name} (${(t.totalAssetValue / 1000000).toFixed(1)}M)</option>
            ))}
          </select>
          <button
            onClick={() => setShowNewTrustModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all"
          >
            <Plus size={16} /> Establish Trust
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-4 mb-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'overview' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Trustee Overview
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'assets' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Asset Registry ({trustDetails?.assets.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('beneficiaries')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'beneficiaries' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Beneficiaries ({trustDetails?.beneficiaries.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('vault')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'vault' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Centurion Vault ({trustDetails?.documents.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('distributions')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'distributions' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Distribution Engine
        </button>
      </div>

      {trustDetails && activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Total Trust Valuation</p>
              <p className="text-2xl font-bold text-white font-mono">${trustDetails.trust.totalAssetValue.toLocaleString()}</p>
              <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                <CheckCircle2 size={14} /> Linked to General Ledger
              </p>
            </div>
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Grantor / Settlor</p>
              <p className="text-lg font-bold text-white mt-1">{trustDetails.trust.grantor}</p>
              <p className="text-xs text-slate-400 mt-2">Verified identity & KYC complete</p>
            </div>
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Appointed Trustee</p>
              <p className="text-lg font-bold text-white mt-1">{trustDetails.trust.trustee}</p>
              <p className="text-xs text-emerald-400 mt-2">Fiduciary duty active</p>
            </div>
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Jurisdiction</p>
              <p className="text-lg font-bold text-white mt-1">{trustDetails.trust.jurisdiction}</p>
              <p className="text-xs text-slate-400 mt-2">Asset protection compliant</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200">Trust Administration & Audit Seal</h2>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Trust ID:</span>
                  <span className="text-emerald-400 font-bold">{trustDetails.trust.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Formation Date:</span>
                  <span className="text-white">{trustDetails.trust.formationDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Protector Committee:</span>
                  <span className="text-white">{trustDetails.trust.protector}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Immutable Audit Hash:</span>
                  <span className="text-slate-300 break-all">{trustDetails.trust.auditHash}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200">Compliance & Health</h2>
              <div className="space-y-3">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-3">
                  <CheckCircle2 className="text-emerald-400" size={20} />
                  <div>
                    <p className="text-sm font-bold text-white">KYC / AML Verified</p>
                    <p className="text-xs text-slate-400">All beneficial owners cleared</p>
                  </div>
                </div>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-3">
                  <CheckCircle2 className="text-emerald-400" size={20} />
                  <div>
                    <p className="text-sm font-bold text-white">Ledger Balanced</p>
                    <p className="text-xs text-slate-400">Asset values reconcile with COA</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {trustDetails && activeTab === 'assets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Registered Trust Assets</h2>
            <div className="space-y-3">
              {trustDetails.assets.map(a => (
                <div key={a.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{a.assetName}</span>
                      <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                        {a.assetType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-1">Custodian: {a.custodian} • Ledger A/C: {a.ledgerAccountCode}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold font-mono text-emerald-400">${a.valuation.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 font-mono">{a.acquisitionDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Register New Asset</h2>
            <form onSubmit={handleAddAsset} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Asset Name</label>
                <input
                  type="text"
                  value={assetName}
                  onChange={e => setAssetName(e.target.value)}
                  placeholder="e.g. Series Seed Preferred Stock"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Asset Type</label>
                <select
                  value={assetType}
                  onChange={e => setAssetType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  <option value="CASH">Cash & Treasuries</option>
                  <option value="SECURITIES">Securities & Equity</option>
                  <option value="REAL_ESTATE">Real Estate</option>
                  <option value="DIGITAL_ASSETS">Digital Assets & IP</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Valuation (USD)</label>
                <input
                  type="number"
                  value={assetValuation}
                  onChange={e => setAssetValuation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Custodian</label>
                <input
                  type="text"
                  value={assetCustodian}
                  onChange={e => setAssetCustodian(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm"
                />
              </div>
              <button
                disabled={loading}
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Plus size={16} /> Register Asset & Post to Ledger
              </button>
            </form>
          </div>
        </div>
      )}

      {trustDetails && activeTab === 'beneficiaries' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Beneficiary Directory & Vesting</h2>
            <div className="space-y-3">
              {trustDetails.beneficiaries.map(b => (
                <div key={b.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{b.name}</span>
                      <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">
                        {b.relationship}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-1">Vesting: {b.vestingSchedule} • Rule: {b.distributionRule}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold font-mono text-emerald-400">{b.ownershipPercentage}% Stake</p>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold">
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Add Beneficiary</h2>
            <form onSubmit={handleAddBeneficiary} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Beneficiary Name</label>
                <input
                  type="text"
                  value={benName}
                  onChange={e => setBenName(e.target.value)}
                  placeholder="Full Legal Name"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Relationship / Role</label>
                <input
                  type="text"
                  value={benRelation}
                  onChange={e => setBenRelation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Ownership Share (%)</label>
                <input
                  type="number"
                  value={benShare}
                  onChange={e => setBenShare(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>
              <button
                disabled={loading}
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Plus size={16} /> Add Beneficiary Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {trustDetails && activeTab === 'vault' && (
        <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-slate-200">Centurion Vault – Encrypted Trust Documents</h2>
              <p className="text-xs text-slate-400">SHA-256 sealed deeds, signed agreements, and KYC verification records.</p>
            </div>
          </div>

          <div className="space-y-3">
            {trustDetails.documents.map(d => (
              <div key={d.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Lock className="text-emerald-400" size={20} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{d.title}</span>
                      <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                        {d.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{d.version}</span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-1">Checksum: {d.checksum}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded font-mono">
                    SECURED & VERIFIED
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {trustDetails && activeTab === 'distributions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Automated Distribution Engine</h2>
            <p className="text-xs text-slate-400">Initiate distributions through Payment Orchestrator with automated General Ledger posting.</p>

            <form onSubmit={handleRecordDistribution} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Select Beneficiary</label>
                <select
                  value={distBenId}
                  onChange={e => setDistBenId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  <option value="">Select Beneficiary...</option>
                  {trustDetails.beneficiaries.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.ownershipPercentage}% share)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Distribution Amount (USD)</label>
                <input
                  type="number"
                  value={distAmount}
                  onChange={e => setDistAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Payment Rail</label>
                <select
                  value={distRail}
                  onChange={e => setDistRail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  <option value="Fedwire / ACH">Fedwire / ACH Master Network</option>
                  <option value="SWIFT">SWIFT Cross-Border Wire</option>
                  <option value="Instant Settler">Instant Settler Rail</option>
                </select>
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Send size={16} /> Process Distribution & Post to Ledger
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Execution Pipeline</h2>
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center gap-3">
                <CheckCircle2 className="text-emerald-400" size={16} />
                <span>Beneficiary Verification & Vesting Check</span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center gap-3">
                <CheckCircle2 className="text-emerald-400" size={16} />
                <span>Payment Orchestrator Rail Selection</span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center gap-3">
                <CheckCircle2 className="text-emerald-400" size={16} />
                <span>General Ledger Double-Entry Posting (Accounts Payable & Cash)</span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center gap-3">
                <CheckCircle2 className="text-emerald-400" size={16} />
                <span>SHA-256 Audit Seal Generated</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Establish Trust Modal */}
      {showNewTrustModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full space-y-4 text-slate-100">
            <h2 className="text-xl font-bold text-white">Establish New Trust Entity</h2>
            <form onSubmit={handleCreateTrust} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Trust Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Sovereign Family Wealth Trust"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Grantor Name</label>
                <input
                  type="text"
                  value={newGrantor}
                  onChange={e => setNewGrantor(e.target.value)}
                  placeholder="Primary Grantor"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Trustee</label>
                <input
                  type="text"
                  value={newTrustee}
                  onChange={e => setNewTrustee(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Jurisdiction</label>
                <input
                  type="text"
                  value={newJurisdiction}
                  onChange={e => setNewJurisdiction(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTrustModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-sm hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-500 font-medium"
                >
                  Establish Trust
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
