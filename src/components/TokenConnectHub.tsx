import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Share2, 
  Smartphone, 
  Globe, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Search,
  CreditCard,
  Building2,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Zap,
  BookOpen,
  Info,
  Layers,
  Fingerprint,
  Mail,
  FileText,
  AlertCircle,
  Download,
  HelpCircle,
  Shuffle,
  ShieldAlert,
  Users,
  Eye,
  EyeOff,
  Copy,
  Check
} from 'lucide-react';

interface TokenRequestor {
  tokenRequestorId: string;
  name: string;
  consumerFacingEntityName: string;
  tokenRequestorType: 'MERCHANT' | 'WALLET';
  imageAssetId: string;
  supportedPushMethods: string[];
}

const MOCK_REQUESTORS: TokenRequestor[] = [
  {
    tokenRequestorId: '50123456789',
    name: 'Apple Inc.',
    consumerFacingEntityName: 'Apple Pay',
    tokenRequestorType: 'WALLET',
    imageAssetId: 'apple-pay-logo-id',
    supportedPushMethods: ['IOS', 'WEB']
  },
  {
    tokenRequestorId: '50987654321',
    name: 'Google LLC',
    consumerFacingEntityName: 'Google Pay',
    tokenRequestorType: 'WALLET',
    imageAssetId: 'google-pay-logo-id',
    supportedPushMethods: ['ANDROID', 'WEB']
  },
  {
    tokenRequestorId: '50555444333',
    name: 'Amazon.com',
    consumerFacingEntityName: 'Amazon Checkout',
    tokenRequestorType: 'MERCHANT',
    imageAssetId: 'amazon-logo-id',
    supportedPushMethods: ['WEB', 'ANDROID', 'IOS']
  }
];

// TCH DDA Mapped database interface
interface DdaTokenMapping {
  token: string;
  bankName: string;
  routingNumber: string;
  realAccount: string;
  aggregator: string;
  model: 'DIRECT' | 'TECHNICAL_AGENT';
  technicalAgent?: string;
  type: string;
  created: string;
}

const INITIAL_MAPPINGS: DdaTokenMapping[] = [
  {
    token: 'TKN-8932-CHAS-4901',
    bankName: 'JPMorgan Chase Bank, N.A.',
    routingNumber: '021000021',
    realAccount: '109827364501',
    aggregator: 'Plaid Inc.',
    model: 'DIRECT',
    type: 'Fintech Wallet (Venmo)',
    created: '2026-07-02'
  },
  {
    token: 'TKN-2204-WELL-8119',
    bankName: 'Wells Fargo Bank, N.A.',
    routingNumber: '121000248',
    realAccount: '994857261193',
    aggregator: 'Finicity Corporation',
    model: 'TECHNICAL_AGENT',
    technicalAgent: 'Envestnet | Yodlee',
    type: 'Robo-Advisor (Wealthfront)',
    created: '2026-07-10'
  },
  {
    token: 'TKN-5541-BOMA-0223',
    bankName: 'Bank of America, N.A.',
    routingNumber: '026009593',
    realAccount: '445920394857',
    aggregator: 'MX Technologies',
    model: 'DIRECT',
    type: 'Accounting Engine (Expensify)',
    created: '2026-07-12'
  }
];

export default function TokenConnectHub() {
  const [activeTab, setActiveTab] = useState<'mdes' | 'tch-dda'>('tch-dda');

  // MDES specific states
  const [mdesStep, setMdesStep] = useState<'DISCOVERY' | 'SELECTION' | 'PUSHING' | 'COMPLETE'>('DISCOVERY');
  const [selectedRequestor, setSelectedRequestor] = useState<TokenRequestor | null>(null);
  const [pushStatus, setPushStatus] = useState<string>('');
  const [receipt, setReceipt] = useState<string | null>(null);

  // TCH DDA states
  const [ddaBank, setDdaBank] = useState('JPMorgan Chase Bank, N.A.');
  const [ddaRouting, setDdaRouting] = useState('021000021');
  const [ddaAccount, setDdaAccount] = useState('110022334455');
  const [ddaModel, setDdaModel] = useState<'DIRECT' | 'TECHNICAL_AGENT'>('DIRECT');
  const [ddaTechnicalAgent, setDdaTechnicalAgent] = useState('Envestnet | Yodlee');
  const [ddaAggregator, setDdaAggregator] = useState('Plaid Inc.');
  const [ddaAppType, setDdaAppType] = useState('Personal Finance (Mint)');
  
  const [mappings, setMappings] = useState<DdaTokenMapping[]>(INITIAL_MAPPINGS);
  const [generatingDda, setGeneratingDda] = useState(false);
  const [generationSteps, setGenerationSteps] = useState<string[]>([]);
  const [newlyCreatedToken, setNewlyCreatedToken] = useState<DdaTokenMapping | null>(null);
  
  // Lookup states
  const [lookupToken, setLookupToken] = useState('');
  const [lookupResult, setLookupResult] = useState<DdaTokenMapping | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [showRealAccountInResult, setShowRealAccountInResult] = useState(false);

  // Email form generator for compliance research
  const [complianceSubject, setComplianceSubject] = useState('DDA Token Audit Translation Request');
  const [complianceTokenToQuery, setComplianceTokenToQuery] = useState('TKN-8932-CHAS-4901');
  const [complianceReason, setComplianceReason] = useState('AML Transaction Monitor Alert Flag #7739');
  const [emailCopied, setEmailCopied] = useState(false);

  const handleMdesPushProvision = async () => {
    if (!selectedRequestor) return;
    
    setMdesStep('PUSHING');
    setPushStatus('Generating JWE Encrypted Payload...');
    await new Promise(r => setTimeout(r, 1200));
    
    setPushStatus('Invoking MDES /pushMultipleAccounts...');
    await new Promise(r => setTimeout(r, 1000));
    
    setPushStatus('Validating Token Requestor Signature...');
    await new Promise(r => setTimeout(r, 800));
    
    const mockReceipt = `MCC-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    setReceipt(mockReceipt);
    setMdesStep('COMPLETE');
  };

  const handleGenerateDdaToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ddaAccount || !ddaRouting) return;

    setGeneratingDda(true);
    setNewlyCreatedToken(null);
    setGenerationSteps([]);

    const steps = [
      'Establishing secure TLS tunnel with The Clearing House DDA API...',
      'Validating source bank institution metadata and RTN routing status...',
      ddaModel === 'TECHNICAL_AGENT' 
        ? `Invoking Technical Agent middleware via ${ddaTechnicalAgent} interface...`
        : 'Connecting directly to aggregator data-sharing pipe...',
      'Submitting tokenization request to TCH DDA Secure Vault Service...',
      'Generating random token stand-in and registering mapping on secure HSMs...',
      'DDA Token generated successfully under TCH standards.'
    ];

    for (let i = 0; i < steps.length; i++) {
      setGenerationSteps(prev => [...prev, steps[i]]);
      await new Promise(r => setTimeout(r, 700));
    }

    // Generate clean token string
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bankCode = ddaBank.substring(0, 4).toUpperCase().replace(/[^A-Z]/g, 'BANK');
    const genToken = `TKN-${randomSuffix}-${bankCode}-${ddaAccount.substring(ddaAccount.length - 4)}`;

    const newMapping: DdaTokenMapping = {
      token: genToken,
      bankName: ddaBank,
      routingNumber: ddaRouting,
      realAccount: ddaAccount,
      aggregator: ddaAggregator,
      model: ddaModel,
      technicalAgent: ddaModel === 'TECHNICAL_AGENT' ? ddaTechnicalAgent : undefined,
      type: ddaAppType,
      created: new Date().toISOString().split('T')[0]
    };

    setMappings(prev => [newMapping, ...prev]);
    setNewlyCreatedToken(newMapping);
    setGeneratingDda(false);
  };

  const handleLookupToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupToken.trim()) return;

    setLookupLoading(true);
    setLookupResult(null);
    setLookupError(null);
    setShowRealAccountInResult(false);

    await new Promise(r => setTimeout(r, 1000));

    const found = mappings.find(
      m => m.token.trim().toUpperCase() === lookupToken.trim().toUpperCase()
    );

    if (found) {
      setLookupResult(found);
    } else {
      setLookupError('Token registration not found in TCH DDA Directory. Confirm the token ID or verify translation logs.');
    }
    setLookupLoading(false);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(id);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const generatedEmailBody = `TO: info@theclearinghouse.org
SUBJECT: ${complianceSubject}
--------------------------------------------------
Dear Clearing House Compliance Team,

Pursuant to standard AML / BSA monitoring procedures and in accordance with the TCH DDA Token Service guidelines, we request a secure translation of the following tokenized credentials back to real account numbers for research and reporting purposes.

QUERY DETAILS:
--------------------------------------------------
Target DDA Token: ${complianceTokenToQuery}
Research Purpose / Reason: ${complianceReason}
Requestor Institution: Centurion Luxury Asset Trust
Authorized Auditor ID: SEC-AUD-9981

Please respond via secure encrypted channel.

Sincerely,
Centurion Compliance & Watchdog Division
jenn38163@gmail.com`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title & Hub Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-6">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
            <Share2 className="w-6 h-6 text-indigo-500" /> Account Tokenization Gateways
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">
            Manage card provisioning and open banking Demand Deposit Account (DDA) token security
          </p>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1.5 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('tch-dda')}
            className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg tracking-wider transition-all flex items-center gap-1.5 ${activeTab === 'tch-dda' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Building2 size={13} /> TCH DDA Token Service
          </button>
          <button
            onClick={() => setActiveTab('mdes')}
            className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg tracking-wider transition-all flex items-center gap-1.5 ${activeTab === 'mdes' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Smartphone size={13} /> Mastercard MDES Hub
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'tch-dda' ? (
          <motion.div
            key="tch-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-8"
          >
            {/* Landing Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
              
              <div className="space-y-3 max-w-xl">
                <span className="text-[9px] font-mono font-black uppercase tracking-widest text-indigo-400 border border-indigo-500/20 bg-indigo-500/5 px-2 py-1 rounded">
                  The Clearing House (TCH) DDA Token Service
                </span>
                <h3 className="text-xl md:text-2xl font-black text-white uppercase italic tracking-tighter">
                  Enhanced Security in Digital Transactions
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Financial institutions face risks when standard account numbers are stored in countless locations outside the super-secure banking system. 
                  <strong> DDA Tokens</strong> replace actual account numbers with random numbers, allowing Open Banking flows to pass secure credentials safely.
                </p>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-2xl shrink-0 flex flex-col items-center gap-1 text-center min-w-[140px]">
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-wider text-white mt-1">DDA Secure Vault</span>
                <span className="text-[8px] font-mono text-emerald-400 uppercase">AML Auditable</span>
              </div>
            </div>

            {/* Interactive Engine Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Tokenization Generator Box */}
              <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-black text-white uppercase italic tracking-tight flex items-center gap-2">
                    <Shuffle className="w-4 h-4 text-indigo-400" /> TCH Token Provisioning Engine
                  </h4>
                  <p className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">
                    Simulate Direct or Technical Agent DDA Tokenization requests
                  </p>
                </div>

                <form onSubmit={handleGenerateDdaToken} className="space-y-4">
                  {/* Model Selection */}
                  <div className="grid grid-cols-2 gap-3 p-1 bg-black/40 border border-slate-800 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setDdaModel('DIRECT')}
                      className={`py-3 px-4 rounded-xl text-[10px] font-black uppercase transition-all flex flex-col items-center gap-1 ${ddaModel === 'DIRECT' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Layers size={14} />
                      <span>Direct Model</span>
                      <span className="text-[7px] font-mono font-medium lowercase">Direct connection to aggregators</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDdaModel('TECHNICAL_AGENT')}
                      className={`py-3 px-4 rounded-xl text-[10px] font-black uppercase transition-all flex flex-col items-center gap-1 ${ddaModel === 'TECHNICAL_AGENT' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Users size={14} />
                      <span>Technical Agent</span>
                      <span className="text-[7px] font-mono font-medium lowercase">Minimal setup third-party requestor</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1">
                        Source Financial Institution
                      </label>
                      <select
                        value={ddaBank}
                        onChange={(e) => {
                          setDdaBank(e.target.value);
                          if (e.target.value.includes('Chase')) setDdaRouting('021000021');
                          else if (e.target.value.includes('Wells')) setDdaRouting('121000248');
                          else if (e.target.value.includes('America')) setDdaRouting('026009593');
                          else if (e.target.value.includes('Citibank')) setDdaRouting('021000089');
                          else setDdaRouting('501234567');
                        }}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                      >
                        <option value="JPMorgan Chase Bank, N.A.">JPMorgan Chase Bank</option>
                        <option value="Wells Fargo Bank, N.A.">Wells Fargo Bank</option>
                        <option value="Bank of America, N.A.">Bank of America</option>
                        <option value="Citibank, N.A.">Citibank, N.A.</option>
                        <option value="Centurion Luxury Asset Bank">Centurion Bank</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1">
                        Routing Transit Number (RTN)
                      </label>
                      <input
                        type="text"
                        value={ddaRouting}
                        onChange={(e) => setDdaRouting(e.target.value)}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50"
                        placeholder="Routing Number"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1">
                        Real Account Number (DDA)
                      </label>
                      <input
                        type="text"
                        value={ddaAccount}
                        onChange={(e) => setDdaAccount(e.target.value)}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50"
                        placeholder="e.g. 110022334455"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1">
                        Aggregator Connection
                      </label>
                      <select
                        value={ddaAggregator}
                        onChange={(e) => setDdaAggregator(e.target.value)}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                      >
                        <option value="Plaid Inc.">Plaid Inc.</option>
                        <option value="Finicity Corporation">Finicity (Mastercard)</option>
                        <option value="MX Technologies">MX Technologies</option>
                        <option value="Akoya Data sharing">Akoya Network</option>
                      </select>
                    </div>

                    {ddaModel === 'TECHNICAL_AGENT' && (
                      <div className="col-span-1 md:col-span-2">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1">
                          Designated Technical Agent (Third Party Requestor)
                        </label>
                        <select
                          value={ddaTechnicalAgent}
                          onChange={(e) => setDdaTechnicalAgent(e.target.value)}
                          className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-indigo-300 focus:outline-none focus:border-indigo-500/50 font-bold bg-slate-950/20"
                        >
                          <option value="Envestnet | Yodlee">Envestnet | Yodlee (Certified TCH Technical Agent)</option>
                          <option value=" Mastercard Open Banking Service">Mastercard Open Banking Service</option>
                          <option value="Fiserv AllData">Fiserv AllData</option>
                        </select>
                      </div>
                    )}

                    <div className="col-span-1 md:col-span-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1">
                        Fintech Consumer Application
                      </label>
                      <input
                        type="text"
                        value={ddaAppType}
                        onChange={(e) => setDdaAppType(e.target.value)}
                        className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                        placeholder="e.g. Personal Finance (Mint)"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={generatingDda}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-55"
                  >
                    {generatingDda ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Provisioning TCH Secure Token...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Generate Secure TCH DDA Token</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Progress Timeline for Tokenization */}
                {generatingDda && (
                  <div className="bg-black/40 border border-slate-850 p-4 rounded-2xl space-y-2.5">
                    <span className="text-[8px] font-mono font-black uppercase tracking-wider text-slate-500 block">
                      TCH Secure Vault Transaction Logs
                    </span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto font-mono text-[9px] text-slate-400">
                      {generationSteps.map((log, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-indigo-400">✓</span>
                          <span className="leading-relaxed">{log}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Result Block */}
                {newlyCreatedToken && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs font-black uppercase tracking-wider">DDA Token Registered</span>
                      </div>
                      <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded font-black">
                        MAPPED
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2 bg-black/50 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                        <div>
                          <span className="text-[8px] font-mono text-slate-500 uppercase block">TCH DDA Token Value</span>
                          <span className="text-base font-mono font-black text-emerald-400 tracking-wider">
                            {newlyCreatedToken.token}
                          </span>
                        </div>
                        <button
                          onClick={() => handleCopyText(newlyCreatedToken.token, 'new-token')}
                          className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                        >
                          {copiedToken === 'new-token' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        </button>
                      </div>

                      <div className="bg-black/30 p-2.5 rounded-lg border border-slate-850">
                        <span className="text-[8px] text-slate-500 block uppercase">Origination Bank</span>
                        <span className="text-[10px] font-bold text-slate-300 mt-0.5 block truncate">
                          {newlyCreatedToken.bankName}
                        </span>
                      </div>
                      <div className="bg-black/30 p-2.5 rounded-lg border border-slate-850">
                        <span className="text-[8px] text-slate-500 block uppercase">Real Account (Hidden)</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400 mt-0.5 block truncate">
                          •••• •••• {newlyCreatedToken.realAccount.substring(newlyCreatedToken.realAccount.length - 4)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Compliance, AML & Directory Lookup Panel */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-black text-white uppercase italic tracking-tight flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-500" /> Compliance Translation Lookup
                    </h4>
                    <p className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">
                      BSA / AML Counterparty Reverse Translation Directory
                    </p>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Financial institutions must verify compliance practices (e.g., AML monitoring and reporting). The Clearing House supports translation of a counterparty's tokens to real account numbers for research.
                  </p>

                  <form onSubmit={handleLookupToken} className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={lookupToken}
                        onChange={(e) => setLookupToken(e.target.value)}
                        placeholder="e.g. TKN-8932-CHAS-4901"
                        className="flex-1 bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-indigo-500/50"
                      />
                      <button
                        type="submit"
                        disabled={lookupLoading}
                        className="bg-slate-800 hover:bg-slate-700 text-white px-5 rounded-xl text-xs font-bold transition-all uppercase tracking-wider flex items-center justify-center shrink-0"
                      >
                        {lookupLoading ? <RefreshCw size={14} className="animate-spin" /> : 'Query'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block">Quick Select Mappings:</span>
                      {mappings.slice(0, 3).map((m, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLookupToken(m.token)}
                          className="text-[9px] font-mono bg-slate-950 hover:bg-slate-800 text-indigo-400 border border-slate-850 px-2 py-1 rounded"
                        >
                          {m.token.substring(0, 12)}...
                        </button>
                      ))}
                    </div>
                  </form>

                  {/* Lookup Result Panel */}
                  <AnimatePresence mode="wait">
                    {lookupLoading && (
                      <div className="py-8 text-center text-slate-500 font-mono text-[10px] uppercase tracking-widest animate-pulse flex items-center justify-center gap-2">
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Querying Secure TCH Registry...</span>
                      </div>
                    )}

                    {lookupError && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex gap-3 text-rose-300"
                      >
                        <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
                        <div>
                          <h5 className="font-bold text-xs uppercase">Lookup Failed</h5>
                          <p className="text-[10px] mt-0.5 text-rose-400/90 leading-relaxed font-mono">
                            {lookupError}
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {lookupResult && !lookupLoading && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
                          <div>
                            <span className="text-[8px] font-mono text-indigo-400 block uppercase font-bold">REVERSE TRANSLATED</span>
                            <span className="text-xs font-mono font-black text-white uppercase tracking-wider">
                              {lookupResult.token}
                            </span>
                          </div>
                          <span className="text-[8px] font-mono text-slate-500 uppercase">
                            Date: {lookupResult.created}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 uppercase text-[9px] font-bold">Financial Institution</span>
                            <span className="text-slate-200 font-bold">{lookupResult.bankName}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 uppercase text-[9px] font-bold">Routing transit (RTN)</span>
                            <span className="text-slate-300 font-mono">{lookupResult.routingNumber}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 uppercase text-[9px] font-bold">Open Data Aggregator</span>
                            <span className="text-slate-300">{lookupResult.aggregator}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 uppercase text-[9px] font-bold">Sharing Model</span>
                            <span className="text-slate-300 font-mono text-[10px]">
                              {lookupResult.model === 'TECHNICAL_AGENT' 
                                ? `Technical Agent (${lookupResult.technicalAgent})`
                                : 'Direct Connection'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 uppercase text-[9px] font-bold">Aggregated App</span>
                            <span className="text-slate-300">{lookupResult.type}</span>
                          </div>

                          <div className="pt-2 border-t border-slate-850 flex flex-col gap-2">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500 uppercase text-[9px] font-black tracking-wider text-indigo-400">
                                Target Account Number (DDA)
                              </span>
                              <button
                                type="button"
                                onClick={() => setShowRealAccountInResult(!showRealAccountInResult)}
                                className="text-[9px] font-black uppercase text-slate-400 hover:text-white transition-colors"
                              >
                                {showRealAccountInResult ? <EyeOff size={12} className="inline mr-1" /> : <Eye size={12} className="inline mr-1" />}
                                {showRealAccountInResult ? 'Hide' : 'Reveal'}
                              </button>
                            </div>
                            
                            <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex items-center justify-between">
                              <span className="text-sm font-mono font-black tracking-widest text-emerald-400">
                                {showRealAccountInResult 
                                  ? lookupResult.realAccount 
                                  : `•••• •••• •••• ${lookupResult.realAccount.substring(lookupResult.realAccount.length - 4)}`}
                              </span>
                              {showRealAccountInResult && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(lookupResult.realAccount, 'lookup-acct')}
                                  className="text-slate-500 hover:text-white transition-colors"
                                >
                                  {copiedToken === 'lookup-acct' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Compliance Lookup Quick Email tool */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">
                      Account Token Lookup Email Process
                    </h4>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    If automated database queries do not yield translation results for specific transaction markers, compliance officers can generate a formal research request to the Clearing House network.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[8px] font-black text-slate-500 uppercase block mb-1">Target Token</label>
                      <input 
                        type="text" 
                        value={complianceTokenToQuery}
                        onChange={(e) => setComplianceTokenToQuery(e.target.value)}
                        className="w-full bg-black/45 border border-slate-850 rounded-lg px-3 py-2 text-[10px] font-mono text-slate-300"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-black text-slate-500 uppercase block mb-1">Audit Flag / Reason</label>
                      <input 
                        type="text" 
                        value={complianceReason}
                        onChange={(e) => setComplianceReason(e.target.value)}
                        className="w-full bg-black/45 border border-slate-850 rounded-lg px-3 py-2 text-[10px] font-mono text-slate-300"
                      />
                    </div>

                    <div className="bg-black/60 p-3 rounded-lg border border-slate-850 relative">
                      <pre className="text-[8px] font-mono text-slate-400 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
                        {generatedEmailBody}
                      </pre>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedEmailBody);
                          setEmailCopied(true);
                          setTimeout(() => setEmailCopied(false), 2000);
                        }}
                        className="absolute top-2 right-2 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-[8px] font-black text-indigo-400 uppercase tracking-widest transition-colors"
                      >
                        {emailCopied ? 'COPIED!' : 'COPY EMAIL'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Models Diagram Block */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
              <div>
                <h4 className="text-sm font-black text-white uppercase italic tracking-tight flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" /> TCH Data Sharing Flow Models
                </h4>
                <p className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">
                  See how the DDA Token Service integrates with Banks and Aggregators
                </p>
              </div>

              {ddaModel === 'DIRECT' ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-2 text-center">
                    <span className="text-[8px] font-mono text-slate-500 uppercase block font-black">Step 1: Direct Bank</span>
                    <Building2 className="w-6 h-6 mx-auto text-indigo-400" />
                    <span className="text-[10px] text-white font-bold block uppercase truncate">Financial Inst.</span>
                    <p className="text-[8px] text-slate-500 leading-normal">Maintains direct connections with aggregators</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="inline-block px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[8px] font-mono rounded uppercase">
                      Direct API
                    </div>
                    <ArrowRight className="w-5 h-5 mx-auto text-slate-750 hidden md:block mt-1 animate-pulse" />
                  </div>

                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl space-y-2 text-center relative">
                    <span className="text-[8px] font-mono text-indigo-400 uppercase block font-black">Step 2: DDA Token Service</span>
                    <ShieldCheck className="w-6 h-6 mx-auto text-indigo-400" />
                    <span className="text-[10px] text-white font-bold block uppercase">TCH Secure Vault</span>
                    <p className="text-[8px] text-slate-400 leading-normal">Translates token and shields original DDA number</p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-2 text-center">
                    <span className="text-[8px] font-mono text-slate-500 uppercase block font-black">Step 3: Aggregator</span>
                    <Globe className="w-6 h-6 mx-auto text-slate-400" />
                    <span className="text-[10px] text-white font-bold block uppercase">Data Sharing Pipe</span>
                    <p className="text-[8px] text-slate-500 leading-normal">Receives safe tokenized credentials for fintechs</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-2 text-center">
                    <span className="text-[8px] font-mono text-slate-500 uppercase block font-black">Step 1: Inst. Bank</span>
                    <Building2 className="w-6 h-6 mx-auto text-indigo-400" />
                    <span className="text-[10px] text-white font-bold block uppercase">F.I. Account</span>
                    <p className="text-[8px] text-slate-500 leading-normal">Minimal implementation burden on standard bank</p>
                  </div>

                  <div className="p-4 bg-slate-950/40 border border-indigo-500/20 rounded-2xl space-y-2 text-center">
                    <span className="text-[8px] font-mono text-indigo-400 uppercase block font-black">Step 2: Technical Agent</span>
                    <Users className="w-6 h-6 mx-auto text-indigo-400" />
                    <span className="text-[10px] text-slate-300 font-bold block uppercase truncate">{ddaTechnicalAgent}</span>
                    <p className="text-[8px] text-slate-500 leading-normal">Designated entity requests token on behalf of F.I.</p>
                  </div>

                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl space-y-2 text-center">
                    <span className="text-[8px] font-mono text-indigo-400 uppercase block font-black">Step 3: DDA Service</span>
                    <ShieldCheck className="w-6 h-6 mx-auto text-indigo-400 animate-pulse" />
                    <span className="text-[10px] text-white font-bold block uppercase">TCH Secure Vault</span>
                    <p className="text-[8px] text-slate-400 leading-normal">TCH translates tokenized strings securely</p>
                  </div>

                  <div className="text-center">
                    <div className="inline-block px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[8px] font-mono rounded uppercase">
                      Token Pipe
                    </div>
                    <ArrowRight className="w-4 h-4 mx-auto text-slate-700 hidden md:block mt-1" />
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-2 text-center">
                    <span className="text-[8px] font-mono text-slate-500 uppercase block font-black">Step 5: Aggregator</span>
                    <Globe className="w-6 h-6 mx-auto text-slate-400" />
                    <span className="text-[10px] text-white font-bold block uppercase">Data Sharing</span>
                    <p className="text-[8px] text-slate-500 leading-normal">Distributes token safely to multiple aggregators</p>
                  </div>
                </div>
              )}
            </div>

            {/* FAQs / Document Library Section */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
              <div>
                <h4 className="text-sm font-black text-white uppercase italic tracking-tight flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-400" /> DDA Token Service Knowledge Base
                </h4>
                <p className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">
                  Frequently Asked Questions and Official Documentation Library
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-black/30 border border-slate-850 rounded-2xl space-y-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      What is a DDA Token?
                    </h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      A token is a random number that stands in for a customer’s real account number (Demand Deposit Account, or DDA). Tokens are sent and received through the payments network in the usual way, keeping the actual account number protected and secure.
                    </p>
                  </div>

                  <div className="p-4 bg-black/30 border border-slate-850 rounded-2xl space-y-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      What is the Direct sharing model?
                    </h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Where banks have direct connections to aggregators, banks can connect directly to the DDA Token Service to incorporate tokens into data sharing flows.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-black/30 border border-slate-850 rounded-2xl space-y-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      What is a Technical Agent?
                    </h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      A Technical Agent is a third party designated to request tokens on behalf of a participating financial institution. Technical Agents connect to multiple aggregators and the DDA Token Service, allowing payment tokens where an account number is requested with minimal implementation.
                    </p>
                  </div>

                  <div className="p-4 bg-black/30 border border-slate-850 rounded-2xl space-y-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      How is compliance supported under DDA Token Service?
                    </h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Financial institutions need to verify that compliance practices, such as AML monitoring and reporting, can accommodate tokenized account numbers. The Clearing House supports translation of a counterparty participant's tokens to real account numbers for compliance purposes as needed.
                    </p>
                  </div>
                </div>
              </div>

              {/* Document Library Footer Links */}
              <div className="pt-4 border-t border-slate-850 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-4">
                  <a href="#doc-lib" className="text-[9px] font-black uppercase text-indigo-400 hover:text-white transition-colors flex items-center gap-1">
                    <FileText size={12} /> Document Library (PDF)
                  </a>
                  <a href="#tch-faqs" className="text-[9px] font-black uppercase text-indigo-400 hover:text-white transition-colors flex items-center gap-1">
                    <HelpCircle size={12} /> View All FAQs
                  </a>
                  <a href="#lookup" className="text-[9px] font-black uppercase text-indigo-400 hover:text-white transition-colors flex items-center gap-1">
                    <ShieldAlert size={12} /> Compliance Policy
                  </a>
                </div>
                <div className="text-[9px] font-mono text-slate-600">
                  © The Clearing House Payments Company L.L.C.
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="mdes-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Existing MDES Layout inside Card Container */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden min-h-[500px] flex flex-col">
              <div className="p-8 flex-1">
                <AnimatePresence mode="wait">
                  {mdesStep === 'DISCOVERY' && (
                    <motion.div 
                      key="discovery"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-8"
                    >
                      <div className="text-center space-y-2 max-w-lg mx-auto">
                        <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Discover Eligible Requestors</h3>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">MDES Token Connect enables cardholders to push cards directly into wallets or merchant sites from the Vault Asset Trust interface.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {MOCK_REQUESTORS.map((req) => (
                          <div 
                            key={req.tokenRequestorId}
                            onClick={() => { setSelectedRequestor(req); setMdesStep('SELECTION'); }}
                            className="p-6 bg-slate-950/50 border border-slate-800 rounded-2xl cursor-pointer group hover:border-indigo-500/50 hover:bg-slate-900 transition-all duration-300 relative overflow-hidden"
                          >
                            <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:scale-110 transition-transform">
                              {req.tokenRequestorType === 'WALLET' ? <Smartphone size={48} /> : <Globe size={48} />}
                            </div>
                            <div className="flex flex-col h-full justify-between gap-4">
                              <div>
                                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{req.tokenRequestorType}</span>
                                <h4 className="text-lg font-black text-white uppercase tracking-tight mt-1">{req.consumerFacingEntityName}</h4>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex gap-1.5">
                                  {req.supportedPushMethods.map(m => (
                                    <span key={m} className="px-1.5 py-0.5 bg-slate-800 rounded text-[8px] font-mono font-bold text-slate-400">{m}</span>
                                  ))}
                                </div>
                                <ChevronRight className="text-slate-700 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" size={16} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {mdesStep === 'SELECTION' && selectedRequestor && (
                    <motion.div 
                      key="selection"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-8"
                    >
                      <div className="flex items-center gap-4 p-6 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
                        <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                          {selectedRequestor.tokenRequestorType === 'WALLET' ? <Smartphone size={24} /> : <Globe size={24} />}
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-white uppercase tracking-tight italic">Target: {selectedRequestor.consumerFacingEntityName}</h3>
                          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">ID: {selectedRequestor.tokenRequestorId}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Source Asset</h4>
                          <div className="p-4 bg-slate-950 border border-indigo-500/50 rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded" />
                              <div>
                                <p className="text-xs font-bold text-white uppercase">Vault Master Credit</p>
                                <p className="text-[10px] text-slate-500 font-mono">•••• 8829</p>
                              </div>
                            </div>
                            <CheckCircle2 className="text-indigo-500" size={18} />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Push Security Parameters</h4>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono uppercase tracking-tighter">
                              <span>Encryption Mode</span>
                              <span className="text-emerald-500 font-black">JWE (A256GCM)</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono uppercase tracking-tighter">
                              <span>Key Wrapping</span>
                              <span className="text-indigo-400 font-black">RSA-OAEP-256</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono uppercase tracking-tighter">
                              <span>Receipt TTL</span>
                              <span className="text-slate-300 font-black">15 MINUTES</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-8 border-t border-slate-800 flex justify-end gap-3">
                        <button 
                          onClick={() => { setMdesStep('DISCOVERY'); setSelectedRequestor(null); }}
                          className="px-6 py-4 bg-slate-950 text-slate-400 border border-slate-850 hover:text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all"
                        >
                          Back
                        </button>
                        <button 
                          onClick={handleMdesPushProvision}
                          className="px-10 py-4 bg-white text-slate-950 rounded-2xl text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center gap-3"
                        >
                          Execute Push Account <ArrowRight size={18} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {mdesStep === 'PUSHING' && (
                    <motion.div 
                      key="pushing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-20 text-center space-y-6"
                    >
                      <div className="relative">
                        <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full animate-pulse" />
                        <RefreshCw size={64} className="text-indigo-500 animate-spin relative z-10" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">{pushStatus}</h3>
                        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest animate-pulse">Establishing Secure Channel with Mastercard Gateways...</p>
                      </div>
                    </motion.div>
                  )}

                  {mdesStep === 'COMPLETE' && (
                    <motion.div 
                      key="complete"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-10 text-center space-y-8"
                    >
                      <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                        <ShieldCheck size={40} />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Account Pushed</h3>
                        <p className="text-xs text-slate-400 font-medium">Mastercard MDES has generated the secure push receipt.</p>
                      </div>

                      <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl w-full max-w-sm space-y-4">
                        <div>
                          <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Push Account Receipt</p>
                          <code className="text-sm font-mono text-emerald-400 font-bold bg-slate-900 px-3 py-1 rounded block">{receipt}</code>
                        </div>
                        <p className="text-[8px] text-slate-600 font-mono italic">Transfer this receipt to the {selectedRequestor?.consumerFacingEntityName} app to finalize tokenization.</p>
                      </div>

                      <div className="flex gap-3">
                        <button 
                          onClick={() => { setMdesStep('DISCOVERY'); setSelectedRequestor(null); setReceipt(null); }}
                          className="px-6 py-3 bg-slate-950 text-slate-400 hover:text-white border border-slate-850 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                        >
                          Push Another
                        </button>
                        <button className="px-8 py-3 bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all flex items-center gap-2">
                          Finalize in Wallet <ExternalLink size={14} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="bg-slate-950/80 p-4 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">MDES Cloud: Active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">TPS: 14k/s</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-30 grayscale pointer-events-none">
                  <span className="text-[9px] font-black text-slate-600 uppercase">Powered by</span>
                  <Building2 size={12} className="text-slate-600" />
                  <span className="text-[9px] font-black text-slate-600 uppercase">Mastercard</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
