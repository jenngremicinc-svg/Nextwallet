import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  DollarSign, Shield, Cpu, RefreshCw, Layers, FileText, CheckCircle2,
  AlertTriangle, ArrowRight, Lock, Server, TrendingUp, Building2, Send, Plus
} from 'lucide-react';

interface ChartOfAccount {
  code: string;
  name: string;
  type: string;
  currency: string;
  balance: number;
}

interface JournalEntry {
  id: string;
  date: string;
  description: string;
  reference: string;
  lines: { accountCode: string; debit: number; credit: number }[];
  status: string;
  auditHash: string;
}

interface TreasuryAccount {
  id: string;
  name: string;
  bank: string;
  accountNumber: string;
  currency: string;
  balance: number;
  availableLiquidity: number;
  status: string;
}

interface ExceptionItem {
  id: string;
  entityType: string;
  referenceId: string;
  discrepancyAmount: number;
  currency: string;
  reason: string;
  status: string;
  timestamp: string;
}

export default function FinancialCoreDashboard() {
  const [activeTab, setActiveTab] = useState<'treasury' | 'ledger' | 'reconciliation' | 'orchestrator' | 'risk'>('treasury');
  
  const [accounts, setAccounts] = useState<ChartOfAccount[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [treasuryAccounts, setTreasuryAccounts] = useState<TreasuryAccount[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [availableLiquidity, setAvailableLiquidity] = useState(0);
  const [exceptions, setExceptions] = useState<ExceptionItem[]>([]);
  const [loading, setLoading] = useState(false);

  // New Journal Entry state
  const [newDesc, setNewDesc] = useState('');
  const [newRef, setNewRef] = useState('JE-REF-01');
  const [debitAccount, setDebitAccount] = useState('1010');
  const [creditAccount, setCreditAccount] = useState('3010');
  const [entryAmount, setEntryAmount] = useState('50000');

  // New Transfer state
  const [sourceAcc, setSourceAcc] = useState('');
  const [destAcc, setDestAcc] = useState('');
  const [transferAmount, setTransferAmount] = useState('100000');

  // Risk test state
  const [riskAmount, setRiskAmount] = useState('250000');
  const [riskCountry, setRiskCountry] = useState('US');
  const [riskResult, setRiskResult] = useState<any>(null);

  // Orchestrator test state
  const [orchAmount, setOrchAmount] = useState('15000');
  const [orchCurrency, setOrchCurrency] = useState('USD');
  const [orchRegion, setOrchRegion] = useState('US');
  const [orchResult, setOrchResult] = useState<any>(null);

  const fetchData = async () => {
    try {
      const [accRes, jeRes, trRes, exRes] = await Promise.all([
        fetch('/api/v1/ledger/accounts').then(r => r.json()),
        fetch('/api/v1/ledger/journal').then(r => r.json()),
        fetch('/api/v1/treasury/positions').then(r => r.json()),
        fetch('/api/v1/reconciliation/exceptions').then(r => r.json())
      ]);

      if (accRes.success) setAccounts(accRes.accounts);
      if (jeRes.success) setJournalEntries(jeRes.journalEntries);
      if (trRes.success) {
        setTreasuryAccounts(trRes.accounts);
        setTotalBalance(trRes.totalBalance);
        setAvailableLiquidity(trRes.availableLiquidity);
      }
      if (exRes.success) setExceptions(exRes.exceptions);
    } catch (err) {
      console.error('Failed to load Financial Core data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePostJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(entryAmount);
    if (!newDesc || isNaN(amt) || amt <= 0) return;

    setLoading(true);
    try {
      const res = await fetch('/api/v1/ledger/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: newDesc,
          reference: newRef,
          lines: [
            { accountCode: debitAccount, debit: amt, credit: 0 },
            { accountCode: creditAccount, debit: 0, credit: amt }
          ]
        })
      });
      const data = await res.json();
      if (data.success) {
        setNewDesc('');
        setEntryAmount('50000');
        await fetchData();
        alert('Journal entry posted successfully with balanced debit & credit.');
      } else {
        alert(data.error || 'Failed to post journal entry');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(transferAmount);
    if (!sourceAcc || !destAcc || sourceAcc === destAcc || isNaN(amt)) {
      alert('Please select valid distinct source and destination accounts and amount.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/treasury/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAccountId: sourceAcc,
          destinationAccountId: destAcc,
          amount: amt
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchData();
        alert('Internal treasury transfer executed successfully!');
      } else {
        alert(data.error || 'Transfer failed');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRunRiskCheck = async () => {
    try {
      const res = await fetch('/api/v1/risk/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gatewayId: 'stripe',
          amount: Number(riskAmount),
          currency: 'USD',
          originCountry: riskCountry,
          customerEmail: 'executive@sovereigntrust.org'
        })
      });
      const data = await res.json();
      if (data.success) {
        setRiskResult(data.evaluation);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunOrchestrator = async () => {
    try {
      const res = await fetch('/api/v1/orchestrator/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(orchAmount),
          currency: orchCurrency,
          region: orchRegion
        })
      });
      const data = await res.json();
      if (data.success) {
        setOrchResult(data.routing);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Building2 size={24} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Sprint 2 – Financial Core (Production)</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Enterprise Accounting & Treasury Engine: Double-entry General Ledger, Treasury Accounts, Reconciliation, Risk Engine & Posting Orchestration.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
          <button
            onClick={() => setActiveTab('treasury')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'treasury' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Treasury Executive
          </button>
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'ledger' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            General Ledger & COA
          </button>
          <button
            onClick={() => setActiveTab('reconciliation')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'reconciliation' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Reconciliation Engine
          </button>
          <button
            onClick={() => setActiveTab('orchestrator')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'orchestrator' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Payment Orchestrator
          </button>
          <button
            onClick={() => setActiveTab('risk')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'risk' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Enterprise Risk Engine
          </button>
        </div>
      </div>

      {/* TAB 1: TREASURY EXECUTIVE */}
      {activeTab === 'treasury' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Total Treasury Reserves</p>
              <p className="text-3xl font-bold text-white font-mono">${totalBalance.toLocaleString()}</p>
              <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                <TrendingUp size={14} /> Fully backed by Fed & JPM master accounts
              </p>
            </div>
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Available Instant Liquidity</p>
              <p className="text-3xl font-bold text-emerald-400 font-mono">${availableLiquidity.toLocaleString()}</p>
              <p className="text-xs text-slate-400 mt-2">Ready for same-day settlement & wire transfers</p>
            </div>
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase font-mono text-slate-400 mb-1">Ledger Status</p>
              <p className="text-xl font-bold text-white mt-1">Balanced (Debits = Credits)</p>
              <p className="text-xs text-emerald-400 mt-2">Posting Engine active & verified</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Treasury Accounts List */}
            <div className="lg:col-span-7 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200">Treasury Accounts & Master Vaults</h2>
              <div className="space-y-3">
                {treasuryAccounts.map(t => (
                  <div key={t.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{t.name}</span>
                        <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                          {t.bank}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono mt-1">A/C: {t.accountNumber} • Currency: {t.currency}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold font-mono text-white">${t.balance.toLocaleString()}</p>
                      <p className="text-xs text-slate-400 font-mono">Available: ${t.availableLiquidity.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Internal Fund Transfers */}
            <div className="lg:col-span-5 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200">Internal Fund Transfer</h2>
              <p className="text-xs text-slate-400">Move liquidity between master treasury accounts with automated ledger posting.</p>

              <form onSubmit={handleTransfer} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Source Account</label>
                  <select
                    value={sourceAcc}
                    onChange={e => setSourceAcc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                  >
                    <option value="">Select Source Account...</option>
                    {treasuryAccounts.map(t => (
                      <option key={t.id} value={t.id}>{t.name} (${t.balance.toLocaleString()})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Destination Account</label>
                  <select
                    value={destAcc}
                    onChange={e => setDestAcc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                  >
                    <option value="">Select Destination Account...</option>
                    {treasuryAccounts.map(t => (
                      <option key={t.id} value={t.id}>{t.name} (${t.balance.toLocaleString()})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Transfer Amount (USD)</label>
                  <input
                    type="number"
                    value={transferAmount}
                    onChange={e => setTransferAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                  />
                </div>

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Send size={16} />
                  Execute Treasury Transfer
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GENERAL LEDGER & COA */}
      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart of Accounts & Journal Entries */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200">Chart of Accounts</h2>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {accounts.map(acc => (
                  <div key={acc.code} className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center text-xs">
                    <div>
                      <span className="font-mono text-emerald-400 font-bold mr-2">{acc.code}</span>
                      <span className="text-white font-medium">{acc.name}</span>
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">{acc.type}</span>
                    </div>
                    <span className="font-mono font-bold text-white">${acc.balance.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200">Recent Journal Entries (Double-Entry Log)</h2>
              <div className="space-y-3 max-h-[320px] overflow-y-auto">
                {journalEntries.map(je => (
                  <div key={je.id} className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-mono text-xs font-bold text-emerald-400">{je.id}</span>
                        <span className="text-xs text-slate-400 ml-2">Ref: {je.reference}</span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                        {je.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">{je.description}</p>
                    <div className="space-y-1 pt-1 border-t border-slate-800/80">
                      {je.lines.map((l, idx) => (
                        <div key={idx} className="flex justify-between text-xs font-mono text-slate-400">
                          <span>Account: {l.accountCode}</span>
                          <div>
                            {l.debit > 0 && <span className="text-emerald-400 mr-3">Debit: ${l.debit.toLocaleString()}</span>}
                            {l.credit > 0 && <span className="text-amber-400">Credit: ${l.credit.toLocaleString()}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Posting Engine Form */}
          <div className="lg:col-span-5 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Posting Engine (Balanced Ledger Entry)</h2>
            <p className="text-xs text-slate-400">
              Manual journal entry generator enforcing balanced debits and credits before writing to the General Ledger.
            </p>

            <form onSubmit={handlePostJournal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Description</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="e.g. Q3 Sovereign Trust Revenue Allocation"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Reference Code</label>
                <input
                  type="text"
                  value={newRef}
                  onChange={e => setNewRef(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Debit Account Code</label>
                <select
                  value={debitAccount}
                  onChange={e => setDebitAccount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  {accounts.map(a => (
                    <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Credit Account Code</label>
                <select
                  value={creditAccount}
                  onChange={e => setCreditAccount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  {accounts.map(a => (
                    <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Amount (USD)</label>
                <input
                  type="number"
                  value={entryAmount}
                  onChange={e => setEntryAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Plus size={16} />
                Post Balanced Journal Entry
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: RECONCILIATION ENGINE */}
      {activeTab === 'reconciliation' && (
        <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-200">Automated Reconciliation & Exception Management</h2>
          <p className="text-xs text-slate-400">
            Matching gateway settlements, bank statements, and internal ledger entries. Unmatched items generate exception cases for operators.
          </p>

          <div className="space-y-3">
            {exceptions.map(ex => (
              <div key={ex.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="text-amber-400" size={20} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{ex.id}</span>
                      <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">
                        {ex.entityType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{ex.reason}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">Ref: {ex.referenceId} • Timestamp: {new Date(ex.timestamp).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold font-mono text-amber-400">${ex.discrepancyAmount.toFixed(2)} {ex.currency}</p>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded font-bold uppercase">
                    {ex.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PAYMENT ORCHESTRATOR */}
      {activeTab === 'orchestrator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Intelligent Payment Orchestrator</h2>
            <p className="text-xs text-slate-400">
              Dynamically routes payment transactions across adapters based on currency, region, cost, and availability.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Transaction Amount</label>
                <input
                  type="number"
                  value={orchAmount}
                  onChange={e => setOrchAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Currency</label>
                  <select
                    value={orchCurrency}
                    onChange={e => setOrchCurrency(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="INR">INR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Region</label>
                  <select
                    value={orchRegion}
                    onChange={e => setOrchRegion(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                  >
                    <option value="US">United States (US)</option>
                    <option value="EU">European Union (EU)</option>
                    <option value="IN">India (IN)</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleRunOrchestrator}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Cpu size={16} />
                Evaluate Optimal Routing
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Routing Decision Output</h2>
            {orchResult ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 font-mono">
                <div>
                  <p className="text-xs text-slate-500 uppercase">Selected Gateway / Rail</p>
                  <p className="text-lg font-bold text-emerald-400 uppercase">{orchResult.selectedGateway}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Routing Reason</p>
                  <p className="text-sm text-slate-200">{orchResult.routingReason}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Estimated Processing Fee</p>
                  <p className="text-sm font-bold text-amber-400">${orchResult.estimatedFee.toFixed(2)}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm border border-dashed border-slate-800 rounded-xl">
                Run routing evaluation to view intelligent orchestrator decisions.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ENTERPRISE RISK ENGINE */}
      {activeTab === 'risk' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Enterprise Risk & Fraud Evaluation</h2>
            <p className="text-xs text-slate-400">
              Evaluates transactions for velocity limits, amount thresholds, geographic anomalies, and watchlist checks.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Transaction Amount ($)</label>
                <input
                  type="number"
                  value={riskAmount}
                  onChange={e => setRiskAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Origin Country Code</label>
                <select
                  value={riskCountry}
                  onChange={e => setRiskCountry(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono"
                >
                  <option value="US">United States (US)</option>
                  <option value="GB">United Kingdom (GB)</option>
                  <option value="IR">Iran (IR - Sanctioned)</option>
                  <option value="SY">Syria (SY - Sanctioned)</option>
                </select>
              </div>

              <button
                onClick={handleRunRiskCheck}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Shield size={16} />
                Run Risk & Compliance Check
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200">Risk Evaluation Verdict</h2>
            {riskResult ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 uppercase">Action Required</span>
                  <span className={`text-xs px-2.5 py-1 rounded font-bold uppercase ${
                    riskResult.actionRequired === 'APPROVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    riskResult.actionRequired === 'HOLD_FOR_REVIEW' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}>
                    {riskResult.actionRequired}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Risk Score</p>
                  <p className="text-xl font-bold text-white">{(riskResult.riskScore * 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Evaluation Reason</p>
                  <p className="text-sm text-slate-300">{riskResult.reason}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm border border-dashed border-slate-800 rounded-xl">
                Run risk evaluation to inspect scoring and automated compliance enforcement.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
