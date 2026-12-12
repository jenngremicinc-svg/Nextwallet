import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Network, 
  Database, 
  Lock, 
  ShieldAlert, 
  FileCheck, 
  Send, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Activity, 
  ExternalLink, 
  ChevronRight, 
  Copy, 
  Eye, 
  EyeOff, 
  Code2, 
  Sliders, 
  Check, 
  Zap, 
  Terminal, 
  Radio, 
  FileText,
  Mail,
  Smartphone,
  Server,
  DollarSign
} from 'lucide-react';

interface Connector {
  id: string;
  name: string;
  category: string;
  status: 'CONNECTED' | 'PENDING' | 'DISCONNECTED';
  description: string;
  logo: string;
  lastSync: string | null;
  credentials?: any;
}

interface WebhookLog {
  id: string;
  event: string;
  source: string;
  status: string;
  timestamp: string;
  payload: any;
}

export default function EnterpriseIntegrationHub() {
  const [activeSubTab, setActiveSubTab] = useState<'OVERVIEW' | 'PAYMENTS' | 'DIGITAL_ASSETS' | 'COMPLIANCE' | 'DOCUMENTS' | 'COMMUNICATIONS' | 'WEBHOOKS'>('OVERVIEW');
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Simulation States
  const [paymentAmount, setPaymentAmount] = useState('250000');
  const [paymentAccount, setPaymentAccount] = useState('High-Yield Trust Reserves Checking');
  const [paymentMethod, setPaymentMethod] = useState('FedNow');

  const [assetAmount, setAssetAmount] = useState('50000');
  const [assetWallet, setAssetWallet] = useState('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  const [assetType, setAssetType] = useState('USDC_BASE');

  const [kycName, setKycName] = useState('Jennifer Marie Garcia');
  const [kycCountry, setKycCountry] = useState('United States');

  const [docSignatory, setDocSignatory] = useState('trustee.quorum@sovereigntrust.net');
  const [docType, setDocType] = useState('Deed of Trust of Amendment');

  const [commChannel, setCommChannel] = useState('SMS');
  const [commRecipient, setCommRecipient] = useState('+1 (307) 555-0192');
  const [commMessage, setCommMessage] = useState('Sovereign Trust Alert: High-value $250k Treasury Transfer approved.');

  // Output/Response State
  const [simulationResponse, setSimulationResponse] = useState<any | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [simulationLog, setSimulationLog] = useState('');
  
  // Expanded Logs
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedTextId, setCopiedTextId] = useState<string | null>(null);
  
  // Custom Webhook Injector State
  const [customWebhookEvent, setCustomWebhookEvent] = useState('fednow.payment.settled');
  const [customWebhookSource, setCustomWebhookSource] = useState('Federal Reserve FedNow');
  const [customWebhookPayload, setCustomWebhookPayload] = useState('{\n  "transactionId": "TXN-FEDNOW-MOCK",\n  "amount": 75000,\n  "status": "SETTLED"\n}');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [connRes, logRes] = await Promise.all([
        fetch('/api/v1/integrations/connectors').then(r => r.json()),
        fetch('/api/v1/integrations/webhook-logs').then(r => r.json())
      ]);
      setConnectors(connRes.connectors || []);
      setWebhookLogs(logRes.logs || []);
    } catch (err) {
      console.error('Failed to load integration hub data:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleConnector = async (id: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === 'CONNECTED' ? 'DISCONNECTED' : 'CONNECTED';
      const res = await fetch(`/api/v1/integrations/connectors/${id}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setConnectors(prev => prev.map(c => c.id === id ? { ...c, status: nextStatus, lastSync: new Date().toISOString() } : c));
      }
    } catch (err) {
      console.error('Error toggling connector:', err);
    }
  };

  const triggerSimulation = async (type: string, payload: any) => {
    try {
      setSimulating(true);
      setSimulationResponse(null);
      setSimulationLog('Initializing connection protocol...');
      
      // Delay slightly for dramatic UI effect
      await new Promise(r => setTimeout(r, 800));
      setSimulationLog('Handshaking and authenticating TLS connection...');
      
      await new Promise(r => setTimeout(r, 600));
      setSimulationLog('Sending signed payload to sandbox endpoint...');

      const res = await fetch('/api/v1/integrations/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, payload })
      });
      const data = await res.json();
      
      await new Promise(r => setTimeout(r, 400));
      setSimulationLog('Receiving cryptographic event receipt...');

      if (res.ok) {
        setSimulationResponse(data);
        setSimulationLog(`Execution Completed: ${data.message}`);
        // Fetch fresh logs
        const logRes = await fetch('/api/v1/integrations/webhook-logs').then(r => r.json());
        setWebhookLogs(logRes.logs || []);
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (err: any) {
      setSimulationLog(`Connection Failure: ${err.message}`);
      setSimulationResponse({ error: true, message: err.message });
    } finally {
      setSimulating(false);
    }
  };

  const injectCustomWebhook = async () => {
    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(customWebhookPayload);
      } catch (e) {
        alert('Invalid JSON payload!');
        return;
      }

      const res = await fetch('/api/v1/integrations/webhook-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: customWebhookEvent,
          source: customWebhookSource,
          payload: parsedPayload
        })
      });

      if (res.ok) {
        alert('Custom webhook dispatched successfully into Sovereign System!');
        setCustomWebhookPayload('{\n  "transactionId": "TXN-FEDNOW-MOCK",\n  "amount": 75000,\n  "status": "SETTLED"\n}');
        const logRes = await fetch('/api/v1/integrations/webhook-logs').then(r => r.json());
        setWebhookLogs(logRes.logs || []);
      }
    } catch (err) {
      console.error('Failed to inject custom webhook:', err);
    }
  };

  const triggerCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTextId(id);
    setTimeout(() => setCopiedTextId(null), 2000);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'PAYMENTS_BANKING': return <DollarSign className="text-emerald-400" size={18} />;
      case 'DIGITAL_ASSETS': return <Radio className="text-indigo-400" size={18} />;
      case 'IDENTITY_COMPLIANCE': return <ShieldAlert className="text-amber-400" size={18} />;
      case 'DOCUMENTS_CONTRACTS': return <FileText className="text-purple-400" size={18} />;
      case 'COMMUNICATIONS': return <Smartphone className="text-cyan-400" size={18} />;
      default: return <Server className="text-slate-400" size={18} />;
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.replace(/_/g, ' ');
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200">
      
      {/* Top Banner / Navigation */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/30 animate-pulse">
              <Network className="text-indigo-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Enterprise Integration Hub
                <span className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  Sprint 8 Milestone
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Unifying Banking Core, Digital Custody, KYC Enclaves, and Legal Contracts.</p>
            </div>
          </div>
        </div>

        {/* Categories Tab selector */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'OVERVIEW', label: 'Ecosystem Status' },
            { id: 'PAYMENTS', label: 'Banking & RTP' },
            { id: 'DIGITAL_ASSETS', label: 'Digital Assets' },
            { id: 'COMPLIANCE', label: 'KYC & AML' },
            { id: 'DOCUMENTS', label: 'E-Signatures' },
            { id: 'COMMUNICATIONS', label: 'Comms & SMS' },
            { id: 'WEBHOOKS', label: 'Webhook Logs' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveSubTab(tab.id as any);
                setSimulationResponse(null);
                setSimulationLog('');
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeSubTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 space-y-3">
            <RefreshCw className="animate-spin text-indigo-400" size={32} />
            <span className="font-mono text-xs text-slate-500">Retrieving secure connector certificates...</span>
          </div>
        )}

        {!loading && (
          <AnimatePresence mode="wait">
            
            {/* SUBTAB 1: OVERVIEW */}
            {activeSubTab === 'OVERVIEW' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Integration Health Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { label: 'ACTIVE CONNECTORS', value: `${connectors.filter(c => c.status === 'CONNECTED').length}/${connectors.length}`, desc: 'Secure production bridges' },
                    { label: 'WEBHOOKS PROCESSED', value: `${webhookLogs.length}`, desc: 'Logs captured in current turn' },
                    { label: 'AVERAGE LATENCY', value: '42ms', desc: 'Sovereign API mesh round-trip' },
                    { label: 'LEDGER SYNC', value: 'BALANCED', desc: 'BITAS GL auto-post healthy' }
                  ].map((kpi, idx) => (
                    <div key={idx} className="bg-slate-900/40 border border-slate-900/80 p-5 rounded-2xl space-y-1">
                      <div className="text-[9px] font-mono uppercase tracking-widest text-slate-500">{kpi.label}</div>
                      <div className="text-xl font-black text-white">{kpi.value}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-1">{kpi.desc}</div>
                    </div>
                  ))}
                </div>

                {/* Connector Directory */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">Enterprise Connectors Directory</h3>
                      <p className="text-xs text-slate-500 font-mono">Bilateral secure API connections serving sovereign trusts.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {connectors.map(conn => (
                      <div key={conn.id} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition-all flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-900/80 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
                              {getCategoryIcon(conn.category)}
                              {getCategoryLabel(conn.category)}
                            </span>
                            <span className={`flex items-center gap-1 text-[10px] font-mono font-bold ${
                              conn.status === 'CONNECTED' ? 'text-emerald-400' : 'text-slate-500'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${conn.status === 'CONNECTED' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                              {conn.status}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-100">{conn.name}</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">{conn.description}</p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-900 text-[10px] text-slate-500 font-mono">
                          <span>Sync: {conn.lastSync ? new Date(conn.lastSync).toLocaleTimeString() : 'Never'}</span>
                          <button 
                            onClick={() => toggleConnector(conn.id, conn.status)}
                            className={`px-2.5 py-1 rounded text-[9px] uppercase font-bold transition-colors ${
                              conn.status === 'CONNECTED' 
                                ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' 
                                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                            }`}
                          >
                            {conn.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUBTAB 2: PAYMENTS & BANKING */}
            {activeSubTab === 'PAYMENTS' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Form & Simulator */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-5">
                  <div className="border-b border-slate-900 pb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <DollarSign className="text-emerald-400" size={16} /> Banking, FedNow & RTP Simulator
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">Simulate real-time payment settlement & auto-ledger entries.</p>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-slate-300">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Payment Rail</label>
                      <select 
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="FedNow">FedNow Real-Time Payment</option>
                        <option value="ACH">ACH Direct Disbursement</option>
                        <option value="Wire">International Wire (SWIFT/Fedwire)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Recipient Trust Ledger</label>
                      <input 
                        type="text" 
                        value={paymentAccount}
                        onChange={(e) => setPaymentAccount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Transfer Amount (USD)</label>
                      <input 
                        type="number" 
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 font-bold focus:outline-none focus:border-indigo-500 text-emerald-400"
                      />
                    </div>

                    <button 
                      onClick={() => triggerSimulation('PAYMENTS_BANKING', { amount: paymentAmount, account: paymentAccount, method: paymentMethod })}
                      disabled={simulating}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {simulating ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                      Clear Payout via {paymentMethod}
                    </button>
                  </div>
                </div>

                {/* Output Terminal */}
                <div className="flex flex-col">
                  <TerminalOutput log={simulationLog} response={simulationResponse} simulating={simulating} />
                </div>
              </motion.div>
            )}

            {/* SUBTAB 3: DIGITAL ASSETS */}
            {activeSubTab === 'DIGITAL_ASSETS' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Form & Simulator */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-5">
                  <div className="border-b border-slate-900 pb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Radio className="text-indigo-400" size={16} /> Fireblocks & MPC Stablecoin Vault
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">Disburse multi-party custody digital assets and check network status.</p>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-slate-300">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Token Asset</label>
                      <select 
                        value={assetType}
                        onChange={(e) => setAssetType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="USDC_BASE">USDC (Base Mainnet)</option>
                        <option value="USDT_ETH">USDT (Ethereum Mainnet)</option>
                        <option value="USDC_SOL">USDC (Solana)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">MPC Custody Destination Wallet</label>
                      <input 
                        type="text" 
                        value={assetWallet}
                        onChange={(e) => setAssetWallet(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Amount to Disburse</label>
                      <input 
                        type="number" 
                        value={assetAmount}
                        onChange={(e) => setAssetAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 font-bold focus:outline-none focus:border-indigo-500 text-indigo-400"
                      />
                    </div>

                    <button 
                      onClick={() => triggerSimulation('DIGITAL_ASSETS', { amount: assetAmount, wallet: assetWallet, asset: assetType })}
                      disabled={simulating}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {simulating ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                      Sign & Execute On-chain Transfer
                    </button>
                  </div>
                </div>

                {/* Output Terminal */}
                <div className="flex flex-col">
                  <TerminalOutput log={simulationLog} response={simulationResponse} simulating={simulating} />
                </div>
              </motion.div>
            )}

            {/* SUBTAB 4: COMPLIANCE & KYC */}
            {activeSubTab === 'COMPLIANCE' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Form & Simulator */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-5">
                  <div className="border-b border-slate-900 pb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <ShieldAlert className="text-amber-400" size={16} /> Persona KYC & OFAC Screening
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">Conduct high-grade trustee, grantor, or beneficiary identity verification checks.</p>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-slate-300">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Signatory Legal Name</label>
                      <input 
                        type="text" 
                        value={kycName}
                        onChange={(e) => setKycName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Country of Residence</label>
                      <input 
                        type="text" 
                        value={kycCountry}
                        onChange={(e) => setKycCountry(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button 
                      onClick={() => triggerSimulation('IDENTITY_COMPLIANCE', { name: kycName, country: kycCountry })}
                      disabled={simulating}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {simulating ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                      Verify & Screen OFAC Ledger
                    </button>
                  </div>
                </div>

                {/* Output Terminal */}
                <div className="flex flex-col">
                  <TerminalOutput log={simulationLog} response={simulationResponse} simulating={simulating} />
                </div>
              </motion.div>
            )}

            {/* SUBTAB 5: DOCUMENTS & SIGNATURES */}
            {activeSubTab === 'DOCUMENTS' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Form & Simulator */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-5">
                  <div className="border-b border-slate-900 pb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <FileCheck className="text-purple-400" size={16} /> DocuSign Quorum & Pinata IPFS Storage
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">Initiate multi-fiduciary e-signatures and store cryptographic proof on IPFS.</p>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-slate-300">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Fiduciary Legal Document Type</label>
                      <select 
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Deed of Trust of Amendment">Deed of Trust of Amendment</option>
                        <option value="Beneficiary Milestone Authorization">Beneficiary Milestone Authorization</option>
                        <option value="Corporate Fiduciary Delegation Resolution">Corporate Fiduciary Delegation Resolution</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Designated Signatory Quorum</label>
                      <input 
                        type="text" 
                        value={docSignatory}
                        onChange={(e) => setDocSignatory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button 
                      onClick={() => triggerSimulation('DOCUMENTS_CONTRACTS', { documentType: docType, signatory: docSignatory })}
                      disabled={simulating}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {simulating ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                      Emit Legal Envelope
                    </button>
                  </div>
                </div>

                {/* Output Terminal */}
                <div className="flex flex-col">
                  <TerminalOutput log={simulationLog} response={simulationResponse} simulating={simulating} />
                </div>
              </motion.div>
            )}

            {/* SUBTAB 6: COMMUNICATIONS */}
            {activeSubTab === 'COMMUNICATIONS' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Form & Simulator */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-5">
                  <div className="border-b border-slate-900 pb-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Smartphone className="text-cyan-400" size={16} /> Twilio & SendGrid Outbound Alerts
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">Test secure Multi-Factor verification notifications or transactional emails.</p>
                  </div>

                  <div className="space-y-4 font-mono text-xs text-slate-300">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Channel</label>
                      <select 
                        value={commChannel}
                        onChange={(e) => setCommChannel(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="SMS">Twilio SMS Push</option>
                        <option value="Email">SendGrid Fiduciary Transactional Email</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Recipient (Phone or Email)</label>
                      <input 
                        type="text" 
                        value={commRecipient}
                        onChange={(e) => setCommRecipient(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Message Body</label>
                      <textarea 
                        value={commMessage}
                        rows={3}
                        onChange={(e) => setCommMessage(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500 font-sans"
                      />
                    </div>

                    <button 
                      onClick={() => triggerSimulation('COMMUNICATIONS', { channel: commChannel, recipient: commRecipient, message: commMessage })}
                      disabled={simulating}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {simulating ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                      Broadcast Outbound Notification
                    </button>
                  </div>
                </div>

                {/* Output Terminal */}
                <div className="flex flex-col">
                  <TerminalOutput log={simulationLog} response={simulationResponse} simulating={simulating} />
                </div>
              </motion.div>
            )}

            {/* SUBTAB 7: WEBHOOKS & API LOGS */}
            {activeSubTab === 'WEBHOOKS' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Custom Webhook Injector */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4 h-fit">
                  <div className="border-b border-slate-900 pb-2.5">
                    <h4 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-1.5 font-mono">
                      <Code2 className="text-indigo-400" size={14} /> External Webhook Custom Emitter
                    </h4>
                  </div>

                  <div className="space-y-4 font-mono text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Event Name</label>
                      <select 
                        value={customWebhookEvent}
                        onChange={(e) => {
                          setCustomWebhookEvent(e.target.value);
                          if (e.target.value === 'fednow.payment.settled') {
                            setCustomWebhookSource('Federal Reserve FedNow');
                            setCustomWebhookPayload('{\n  "transactionId": "TXN-FEDNOW-MOCK",\n  "amount": 75000,\n  "status": "SETTLED"\n}');
                          } else if (e.target.value === 'docusign.envelope.completed') {
                            setCustomWebhookSource('DocuSign API');
                            setCustomWebhookPayload('{\n  "envelopeId": "ds-mock-998a",\n  "status": "COMPLETED"\n}');
                          } else {
                            setCustomWebhookSource('Persona KYC');
                            setCustomWebhookPayload('{\n  "inquiryId": "inq_mock_03a",\n  "status": "approved"\n}');
                          }
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="fednow.payment.settled">fednow.payment.settled</option>
                        <option value="docusign.envelope.completed">docusign.envelope.completed</option>
                        <option value="persona.kyc.approved">persona.kyc.approved</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Source Partner</label>
                      <input 
                        type="text" 
                        readOnly
                        value={customWebhookSource}
                        className="w-full bg-slate-950/60 border border-slate-900 rounded-xl px-4 py-2 text-slate-500 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Custom JSON Payload</label>
                      <textarea 
                        value={customWebhookPayload}
                        rows={6}
                        onChange={(e) => setCustomWebhookPayload(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-indigo-400 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button 
                      onClick={injectCustomWebhook}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase rounded-xl transition-all"
                    >
                      Emit Payload Callback
                    </button>
                  </div>
                </div>

                {/* Webhook History Feed */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">Incoming Event Logs & Payloads</h4>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 font-mono">
                      ● LIVE EMITTER ACTIVE
                    </span>
                  </div>

                  <div className="space-y-3">
                    {webhookLogs.length === 0 ? (
                      <div className="text-center py-16 text-slate-500 border border-dashed border-slate-900 rounded-2xl text-xs font-mono">
                        No webhooks registered yet. Use a simulator to create some events!
                      </div>
                    ) : (
                      webhookLogs.map((log) => {
                        const isExpanded = expandedLogId === log.id;
                        return (
                          <div 
                            key={log.id} 
                            className="bg-slate-900/10 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition-all space-y-3"
                          >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                                    {log.event}
                                  </span>
                                  <span className="text-xs text-slate-400 font-mono">From: {log.source}</span>
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString()}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                                  {log.status}
                                </span>
                                <button 
                                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                  className="p-1.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded text-slate-400 hover:text-slate-200 transition-colors"
                                >
                                  {isExpanded ? <EyeOff size={12} /> : <Eye size={12} />}
                                </button>
                              </div>
                            </div>

                            {isExpanded && (
                              <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-2 pt-3 border-t border-slate-900"
                              >
                                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                                  <span>RAW EVENT JSON RECEIVED:</span>
                                  <button 
                                    onClick={() => triggerCopy(JSON.stringify(log.payload, null, 2), log.id)}
                                    className="flex items-center gap-1 hover:text-white transition-colors"
                                  >
                                    {copiedTextId === log.id ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                    {copiedTextId === log.id ? 'Copied' : 'Copy'}
                                  </button>
                                </div>
                                <pre className="bg-black/40 p-4 rounded-xl border border-slate-900/80 font-mono text-[11px] text-indigo-300 overflow-x-auto max-h-[220px] custom-scrollbar">
                                  {JSON.stringify(log.payload, null, 2)}
                                </pre>
                              </motion.div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

// Custom sub-component for consistent terminal outputs
function TerminalOutput({ log, response, simulating }: { log: string, response: any | null, simulating: boolean }) {
  return (
    <div className="flex-1 bg-slate-950 border border-slate-900 rounded-2xl flex flex-col overflow-hidden min-h-[380px]">
      <div className="bg-slate-900/60 px-5 py-3 border-b border-slate-900 flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest">
        <span>SOVEREIGN API RESPONSE TERMINAL</span>
        <span className="flex items-center gap-1 text-indigo-400 font-bold">
          <Activity size={10} className="animate-pulse" /> ONLINE
        </span>
      </div>

      <div className="flex-1 p-5 font-mono text-xs space-y-4 overflow-y-auto custom-scrollbar">
        {simulating && (
          <div className="space-y-2">
            <div className="text-indigo-400 animate-pulse">⚙️ {log}</div>
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full w-2/3 rounded-full animate-pulse" />
            </div>
          </div>
        )}

        {!simulating && !response && (
          <div className="text-slate-600 italic">
            Waiting for simulation trigger on left panel...
          </div>
        )}

        {!simulating && response && (
          <div className="space-y-4">
            {response.error ? (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 flex items-center gap-2">
                <XCircle size={16} />
                <span>CONNECTION ERROR: {response.message}</span>
              </div>
            ) : (
              <>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>TRANSACTION SUCCESS: {response.message}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-500 text-[10px] uppercase font-bold">PAYLOAD RESPONSE:</span>
                  <pre className="bg-black/30 p-4 rounded-xl border border-slate-900 text-indigo-300 text-[11px] overflow-x-auto max-h-[220px] custom-scrollbar">
                    {JSON.stringify(response.payload, null, 2)}
                  </pre>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
