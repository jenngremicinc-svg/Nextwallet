import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Landmark, Send, CheckCircle2, AlertTriangle, ArrowRight, Layers, DollarSign,
  Plus, Shield, RefreshCw, Lock, FileText, Check, X, Activity, Server
} from 'lucide-react';

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  routingNumber: string;
  accountType: string;
  currency: string;
  balance: number;
  status: string;
}

interface PaymentTransaction {
  id: string;
  sourceBankId: string;
  destinationAccount: string;
  beneficiaryName: string;
  amount: number;
  currency: string;
  rail: 'FEDWIRE' | 'FEDNOW' | 'SWIFT' | 'ACH' | 'RTP';
  status: 'PENDING_APPROVAL' | 'PROCESSING' | 'SETTLED' | 'FAILED' | 'FLAGGED_FOR_REVIEW';
  requiresDualControl: boolean;
  approvedBy?: string;
  timestamp: string;
  auditHash: string;
}

interface SettlementBatch {
  id: string;
  batchReference: string;
  rail: string;
  totalTransactions: number;
  totalAmount: number;
  currency: string;
  status: string;
  timestamp: string;
}

export default function BankingPaymentsDashboard() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [settlements, setSettlements] = useState<SettlementBatch[]>([]);
  const [activeTab, setActiveTab] = useState<'banking' | 'galaxy' | 'settlement' | 'connectors' | 'liquidity'>('banking');
  const [loading, setLoading] = useState(false);

  // New Payment Form state
  const [sourceBankId, setSourceBankId] = useState('BNK-01');
  const [destinationAccount, setDestinationAccount] = useState('****8831 (JPMorgan Account)');
  const [beneficiaryName, setBeneficiaryName] = useState('Centurion Fiduciary Holding');
  const [amount, setAmount] = useState('250000');
  const [rail, setRail] = useState<'FEDWIRE' | 'FEDNOW' | 'SWIFT' | 'ACH' | 'RTP'>('FEDWIRE');

  const fetchData = async () => {
    try {
      const [accRes, payRes, stlRes] = await Promise.all([
        fetch('/api/v1/accounts'),
        fetch('/api/v1/payments'),
        fetch('/api/v1/settlements')
      ]);
      const accData = await accRes.json();
      const payData = await payRes.json();
      const stlData = await stlRes.json();

      if (accData.success) setAccounts(accData.accounts);
      if (payData.success) setPayments(payData.payments);
      if (stlData.success) setSettlements(stlData.settlements);
    } catch (err) {
      console.error('Failed to fetch banking & payment data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!destinationAccount || !beneficiaryName || isNaN(val)) {
      alert('Please fill in valid payment details.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceBankId,
          destinationAccount,
          beneficiaryName,
          amount: val,
          currency: 'USD',
          rail
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Payment initiated successfully via ${rail}. Status: ${data.payment.status}.`);
        await fetchData();
        setAmount('100000');
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePayment = async (paymentId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/payments/${paymentId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approverName: 'Senior Risk Officer (J. Sterling)' })
      });
      const data = await res.json();
      if (data.success) {
        alert('Payment dual-control approval executed. Funds transferred and posted to General Ledger.');
        await fetchData();
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const totalBankBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Landmark size={24} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Sprint 4 – Banking & Payments Platform (Production)</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Banking Hub, Payment Galaxy Hub, Settlement Engine, Bank Connectors & Dual-Control Liquidity Management.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-3">
          <div className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 font-mono text-sm">
            <span className="text-slate-400 text-xs uppercase block">Total Liquidity</span>
            <span className="text-emerald-400 font-bold">${totalBankBalance.toLocaleString()}</span>
          </div>
          <button
            onClick={fetchData}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-2.5 rounded-lg transition-all"
            title="Refresh Data"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-4 mb-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('banking')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'banking' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Banking Hub ({accounts.length})
        </button>
        <button
          onClick={() => setActiveTab('galaxy')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'galaxy' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Payment Galaxy ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('settlement')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'settlement' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Settlement Engine ({settlements.length})
        </button>
        <button
          onClick={() => setActiveTab('connectors')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'connectors' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Bank Connectors
        </button>
        <button
          onClick={() => setActiveTab('liquidity')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'liquidity' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Liquidity & Treasury
        </button>
      </div>

      {activeTab === 'banking' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {accounts.map(acc => (
              <div key={acc.id} className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">
                      {acc.accountType}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">{acc.bankName}</h3>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded">
                    {acc.status}
                  </span>
                </div>
                <div className="font-mono text-xs text-slate-400 space-y-1">
                  <p>Account: {acc.accountNumber}</p>
                  <p>Routing: {acc.routingNumber}</p>
                </div>
                <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-xs text-slate-400 uppercase font-mono">Available Balance</span>
                  <span className="text-lg font-bold font-mono text-white">${acc.balance.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Bank Account Registry & Multi-Institution Verification</h2>
            <p className="text-xs text-slate-400">All registered institutional accounts are continuously monitored via real-time balance sync and multi-bank API connectors.</p>
          </div>
        </div>
      )}

      {activeTab === 'galaxy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Payment Transaction Queue</h2>
            <div className="space-y-3">
              {payments.map(p => (
                <div key={p.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{p.beneficiaryName}</span>
                      <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">
                        {p.rail}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        p.status === 'SETTLED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-1">To: {p.destinationAccount} • Ref: {p.id}</p>
                    {p.approvedBy && <p className="text-[11px] text-emerald-400 font-mono mt-0.5">Approved by: {p.approvedBy}</p>}
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <p className="text-base font-bold font-mono text-white">${p.amount.toLocaleString()}</p>
                    {p.status === 'PENDING_APPROVAL' && (
                      <button
                        onClick={() => handleApprovePayment(p.id)}
                        disabled={loading}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded text-xs font-medium flex items-center gap-1 transition-all"
                      >
                        <Check size={14} /> Dual-Control Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Initiate Payment (Payment Galaxy)</h2>
            <form onSubmit={handleInitiatePayment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Source Account</label>
                <select
                  value={sourceBankId}
                  onChange={e => setSourceBankId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.bankName} (${acc.balance.toLocaleString()})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Payment Rail</label>
                <select
                  value={rail}
                  onChange={e => setRail(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  <option value="FEDWIRE">Fedwire (High Value / RTGS)</option>
                  <option value="FEDNOW">FedNow Instant Settlement</option>
                  <option value="SWIFT">SWIFT Cross-Border Wire</option>
                  <option value="ACH">ACH Network</option>
                  <option value="RTP">RTP Real-Time Payments</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Beneficiary Name</label>
                <input
                  type="text"
                  value={beneficiaryName}
                  onChange={e => setBeneficiaryName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Destination Account</label>
                <input
                  type="text"
                  value={destinationAccount}
                  onChange={e => setDestinationAccount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Amount (USD)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
                {Number(amount) > 500000 && (
                  <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                    <Shield size={12} /> Amounts over $500k trigger mandatory Dual-Control & Digital Signatures.
                  </p>
                )}
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Send size={16} /> Initiate Payment Instruction
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'settlement' && (
        <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-200">Settlement Engine & Reconciliation Batches</h2>
          <div className="space-y-3">
            {settlements.map(stl => (
              <div key={stl.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{stl.batchReference}</span>
                    <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">
                      {stl.rail}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-1">Transactions in batch: {stl.totalTransactions} • ID: {stl.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold font-mono text-emerald-400">${stl.totalAmount.toLocaleString()}</p>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold">
                    {stl.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'connectors' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <Server size={20} /> Fedwire / FedNow Connector
            </div>
            <p className="text-xs text-slate-400">Direct integration via Federal Reserve Bank gateway with hardware security module (HSM) signing.</p>
            <span className="inline-block text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">CONNECTED & ACTIVE</span>
          </div>

          <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <Server size={20} /> SWIFT Cross-Border Connector
            </div>
            <p className="text-xs text-slate-400">FIN message formatting (MT103 / ISO 20022) with automated Sanctions Screening.</p>
            <span className="inline-block text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">CONNECTED & ACTIVE</span>
          </div>

          <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <Server size={20} /> Open Banking / RTP Connector
            </div>
            <p className="text-xs text-slate-400">Secure OAuth2 token exchange with institutional banking partners for real-time liquidity pulling.</p>
            <span className="inline-block text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">CONNECTED & ACTIVE</span>
          </div>
        </div>
      )}

      {activeTab === 'liquidity' && (
        <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-lg font-semibold text-slate-200">Liquidity Management & Treasury Exposure</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase font-mono">Total Liquid Reserves</p>
              <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">${totalBankBalance.toLocaleString()}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase font-mono">Intraday Settlement Buffer</p>
              <p className="text-2xl font-bold font-mono text-white mt-1">$45,000,000</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase font-mono">Counterparty Risk Limit</p>
              <p className="text-2xl font-bold font-mono text-indigo-400 mt-1">$150,000,000</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
