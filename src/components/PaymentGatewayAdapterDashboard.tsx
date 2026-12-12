import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Layers, Shield, Cpu, Zap, DollarSign, ArrowRight, CheckCircle2,
  AlertTriangle, RefreshCw, Server, Send, Globe, Key, FileText, Lock, Check
} from 'lucide-react';

interface GatewayInfo {
  id: string;
  name: string;
  type: 'GATEWAY' | 'RAIL';
  currencies: string[];
}

interface TransactionResult {
  transactionId: string;
  gateway: string;
  status: string;
  amount: number;
  currency: string;
  timestamp: string;
  fee: number;
  settlementRef?: string;
  auditHash: string;
  complianceCheck: {
    passed: boolean;
    fraudScore: number;
    watchlistCleared: boolean;
  };
  errorMessage?: string;
}

export default function PaymentGatewayAdapterDashboard() {
  const [activeTab, setActiveTab] = useState<'adapter' | 'gateways' | 'webhooks' | 'rails'>('adapter');
  const [gateways, setGateways] = useState<GatewayInfo[]>([]);
  const [selectedGateway, setSelectedGateway] = useState('stripe');
  const [actionType, setActionType] = useState<'AUTHORIZE' | 'CAPTURE' | 'REFUND' | 'VOID' | 'TOKENIZE' | 'RECURRING'>('CAPTURE');
  const [amount, setAmount] = useState('25000');
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [transactionLog, setTransactionLog] = useState<TransactionResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<TransactionResult | null>(null);

  // Fetch registered gateways
  useEffect(() => {
    fetch('/api/v1/gateway-adapter/gateways')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.gateways) {
          setGateways(data.gateways);
        }
      })
      .catch(err => console.error('Failed to fetch gateways:', err));
  }, []);

  const handleExecuteTransaction = async () => {
    if (!amount || isNaN(Number(amount))) return;
    setLoading(true);
    try {
      const res = await fetch('/api/v1/gateway-adapter/transact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gatewayId: selectedGateway,
          action: actionType,
          amount: Number(amount),
          currency,
          metadata: { source: 'Sovereign Trust OS Unified Dashboard' }
        })
      });
      const data = await res.json();
      if (data.success && data.transaction) {
        setTransactionLog(prev => [data.transaction, ...prev]);
        setSelectedResult(data.transaction);
      } else {
        alert(data.error || 'Transaction failed');
      }
    } catch (error: any) {
      alert(`Transaction error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const gatewayPluginsList = gateways.filter(g => g.type === 'GATEWAY');
  const railConnectorsList = gateways.filter(g => g.type === 'RAIL');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Layers size={24} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Payment Gateway Adapter</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Universal plugin orchestration layer decoupling Treasury and Payment Galaxy from individual gateway APIs.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
          <button
            onClick={() => setActiveTab('adapter')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'adapter' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Adapter Sandbox
          </button>
          <button
            onClick={() => setActiveTab('gateways')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'gateways' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Gateway Plugins ({gatewayPluginsList.length})
          </button>
          <button
            onClick={() => setActiveTab('rails')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'rails' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Bank Rails ({railConnectorsList.length})
          </button>
          <button
            onClick={() => setActiveTab('webhooks')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'webhooks' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Webhook Stream
          </button>
        </div>
      </div>

      {/* TAB CONTENT: ADAPTER SANDBOX */}
      {activeTab === 'adapter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Control */}
          <div className="lg:col-span-5 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
              <Cpu size={18} className="text-indigo-400" />
              Unified Transaction Request
            </h2>
            <p className="text-xs text-slate-400">
              Submit a standardized payload to the adapter. The plugin translates instructions natively for the selected provider.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Select Gateway / Rail Plugin
              </label>
              <select
                value={selectedGateway}
                onChange={e => setSelectedGateway(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
              >
                <optgroup label="Payment Gateways & POS">
                  {gatewayPluginsList.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.currencies.join(', ')})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Bank Payment Rails">
                  {railConnectorsList.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.currencies.join(', ')})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Adapter Operation Action
              </label>
              <select
                value={actionType}
                onChange={(e: any) => setActionType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
              >
                <option value="AUTHORIZE">Authorize Payment</option>
                <option value="CAPTURE">Capture Payment</option>
                <option value="REFUND">Refund Transaction</option>
                <option value="VOID">Void Transaction</option>
                <option value="TOKENIZE">Tokenize Payment Method</option>
                <option value="RECURRING">Create Recurring Billing</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-sm">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={e => setCurrency(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                  <option value="CAD">CAD</option>
                </select>
              </div>
            </div>

            <button
              disabled={loading}
              onClick={handleExecuteTransaction}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium py-3 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-indigo-600/20"
            >
              {loading ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  Routing via Adapter...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Execute Adapter Request
                </>
              )}
            </button>
          </div>

          {/* Results and Inspector */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <FileText size={18} className="text-indigo-400" />
                Transaction Execution Log & Response
              </h2>

              {selectedResult ? (
                <div className="space-y-4">
                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-bold">
                          {selectedResult.gateway}
                        </span>
                        <h3 className="text-lg font-bold text-white mt-1 font-mono">{selectedResult.transactionId}</h3>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {selectedResult.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs pt-1">
                      <div>
                        <p className="text-slate-500 font-mono uppercase text-[10px]">Amount</p>
                        <p className="text-white font-bold font-mono text-sm">${selectedResult.amount.toLocaleString()} {selectedResult.currency}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 font-mono uppercase text-[10px]">Gateway Fee</p>
                        <p className="text-amber-400 font-bold font-mono text-sm">${selectedResult.fee.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 font-mono uppercase text-[10px]">Settlement Ref</p>
                        <p className="text-indigo-300 font-mono truncate">{selectedResult.settlementRef || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 font-mono uppercase text-[10px]">Fraud Score</p>
                        <p className="text-emerald-400 font-mono font-bold">{(selectedResult.complianceCheck.fraudScore * 100).toFixed(1)}% (PASS)</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800">
                      <p className="text-[10px] text-slate-500 font-mono uppercase mb-1">Cryptographic Audit Seal (SHA-256)</p>
                      <p className="text-xs font-mono text-slate-300 bg-slate-950 p-2 rounded border border-slate-800/80 truncate">
                        {selectedResult.auditHash}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
                  Execute a payment request in the sandbox to inspect standardized gateway responses and audit logs.
                </div>
              )}
            </div>

            {/* Recent Log Stream */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Session Audit Stream</h2>
              <div className="space-y-2 max-h-[220px] overflow-y-auto">
                {transactionLog.map(tx => (
                  <div
                    key={tx.transactionId}
                    onClick={() => setSelectedResult(tx)}
                    className="p-3 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg flex justify-between items-center cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 size={16} className="text-emerald-400" />
                      <div>
                        <p className="text-xs font-bold text-white">{tx.gateway} • <span className="font-mono">{tx.transactionId}</span></p>
                        <p className="text-[10px] text-slate-400">{new Date(tx.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-white">${tx.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: GATEWAYS */}
      {activeTab === 'gateways' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gatewayPluginsList.map(g => (
            <div key={g.id} className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-white">{g.name}</h3>
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    PLUGIN ID: {g.id}
                  </span>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              <div className="space-y-1 text-xs text-slate-400">
                <p className="uppercase text-[10px] font-mono text-slate-500">Supported Currencies</p>
                <div className="flex flex-wrap gap-1">
                  {g.currencies.map(c => (
                    <span key={c} className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-slate-200">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                <span>Adapter Interface: <strong className="text-emerald-400">Standardized</strong></span>
                <span>Plugin Status: <strong className="text-white">Active</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB CONTENT: RAILS */}
      {activeTab === 'rails' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {railConnectorsList.map(r => (
            <div key={r.id} className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-white">{r.name}</h3>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    BANK RAIL CONNECTOR
                  </span>
                </div>
                <Globe size={18} className="text-indigo-400" />
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Modeled as a dedicated banking settlement rail connector with dedicated cryptographic wire verification and SWIFT/Fedwire message mapping.
              </p>

              <div className="pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                <span>Currencies: <strong className="text-white font-mono">{r.currencies.join(', ')}</strong></span>
                <span>Settlement Speed: <strong className="text-emerald-400">Real-Time / T+0</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB CONTENT: WEBHOOKS */}
      {activeTab === 'webhooks' && (
        <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-200">Webhook Activity & Event Processing Stream</h2>
          <p className="text-xs text-slate-400">
            Real-time webhook ingestion router normalizing incoming gateway event payloads (Stripe, Square, Adyen, Authorize.net) into unified platform ledger entries.
          </p>

          <div className="space-y-3">
            {[
              { id: 'wh-9021', gateway: 'Stripe', event: 'payment_intent.succeeded', time: '2 mins ago', status: 'VERIFIED & PROCESSED' },
              { id: 'wh-9020', gateway: 'Adyen', event: 'AUTHORISATION', time: '14 mins ago', status: 'VERIFIED & PROCESSED' },
              { id: 'wh-9019', gateway: 'Square', event: 'payment.updated', time: '1 hour ago', status: 'VERIFIED & PROCESSED' },
              { id: 'wh-9018', gateway: 'Authorize.net', event: 'net.authorize.payment.authcapture', time: '3 hours ago', status: 'VERIFIED & PROCESSED' }
            ].map(wh => (
              <div key={wh.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Server size={18} className="text-indigo-400" />
                  <div>
                    <p className="text-sm font-bold text-white">{wh.gateway} — <span className="font-mono text-indigo-300">{wh.event}</span></p>
                    <p className="text-[10px] text-slate-400">ID: {wh.id} • Received {wh.time}</p>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded font-bold uppercase">
                  {wh.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
