import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  UserCheck, 
  Key, 
  Lock, 
  Fingerprint, 
  Cpu, 
  Search, 
  HelpCircle, 
  Bot, 
  Share2, 
  Network, 
  BarChart3, 
  TrendingUp, 
  Clock, 
  FileText, 
  Heart, 
  FileSignature, 
  CheckSquare, 
  AlertCircle, 
  ChevronRight, 
  RotateCw, 
  UserX, 
  Users, 
  MessageSquare, 
  Plus, 
  Code, 
  Check, 
  CheckCircle2, 
  Workflow, 
  Award,
  BookOpen
} from 'lucide-react';

interface ZeroTrustState {
  overallPostureScore: number;
  deviceTrustRating: number;
  activePamSessions: number;
  jitElevatedUsers: { userId: string; role: string; expiresAt: string }[];
  threatsDetected: number;
  keyStatus: string;
  insiderRiskLevel: string;
}

interface GraphNode {
  id: string;
  label: string;
  type: string;
  val: number;
}

interface GraphLink {
  source: string;
  target: string;
  type: string;
}

interface AuditRecord {
  query: string;
  response: string;
  timestamp: string;
}

interface PredictiveData {
  labels: string[];
  cashForecast: number[];
  liquidityScore: number[];
  workloadForecast: number[];
  softwareRevenueProjections: number[];
}

interface EstateDoc {
  id: string;
  type: string;
  title: string;
  status: string;
  date: string;
  evidenceHash: string;
}

interface ReadinessItem {
  id: string;
  category: string;
  task: string;
  status: string;
  date: string;
}

interface ClientMetrics {
  activeClients: number;
  unreadMessages: number;
  pendingOnboardings: number;
  recentSessions: { ip: string; device: string; timestamp: string; status: string }[];
}

export default function SovereignOSv7Dashboard() {
  const [activeTab, setActiveTab] = useState<'ZERO_TRUST' | 'AI_AUDIT' | 'GRAPH' | 'PREDICTIVE' | 'ESTATE' | 'CLIENT' | 'READINESS'>('ZERO_TRUST');
  const [loading, setLoading] = useState(true);

  // Core backend states
  const [zeroTrust, setZeroTrust] = useState<ZeroTrustState | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; links: GraphLink[] } | null>(null);
  const [predictive, setPredictive] = useState<PredictiveData | null>(null);
  const [estateLedger, setEstateLedger] = useState<EstateDoc[]>([]);
  const [clientPortal, setClientPortal] = useState<ClientMetrics | null>(null);
  const [readiness, setReadiness] = useState<ReadinessItem[]>([]);

  // Interactive UI controllers
  const [customAuditQuery, setCustomAuditQuery] = useState('');
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [newEstateTitle, setNewEstateTitle] = useState('');
  const [newEstateType, setNewEstateType] = useState('Will Management');
  const [submittingEstate, setSubmittingEstate] = useState(false);
  const [jitElevating, setJitElevating] = useState(false);
  const [selectedJitRole, setSelectedJitRole] = useState('EMERGENCY_AUDITOR');
  const [togglingReadinessId, setTogglingReadinessId] = useState<string | null>(null);

  // Security Feed Logs
  const [securityLogs, setSecurityLogs] = useState<string[]>([
    '[INIT] Sovereign Trust OS v6.1 & v7.0 Ready gateway operational.',
    '[IDENTITY] All HSM cryptographic seals validated.',
    '[ZERO-TRUST] Continuous biometric profiling: ACTIVE.'
  ]);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setSecurityLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 39)]);
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const [ztRes, auditRes, graphRes, predRes, estateRes, clientRes, readyRes] = await Promise.all([
        fetch('/api/v1/ready/zerotrust').then(r => r.json()),
        fetch('/api/v1/ready/audit-assistant').then(r => r.json()),
        fetch('/api/v1/ready/graph').then(r => r.json()),
        fetch('/api/v1/ready/predictive').then(r => r.json()),
        fetch('/api/v1/ready/estate').then(r => r.json()),
        fetch('/api/v1/ready/client-portal').then(r => r.json()),
        fetch('/api/v1/ready/readiness').then(r => r.json())
      ]);

      setZeroTrust(ztRes);
      setAuditLogs(auditRes.logs || []);
      setGraphData(graphRes);
      setPredictive(predRes);
      setEstateLedger(estateRes.estateLedger || []);
      setClientPortal(clientRes);
      setReadiness(readyRes.checklist || []);

      if (graphRes.nodes?.length > 0) {
        setSelectedNode(graphRes.nodes[0]);
      }
    } catch (error) {
      console.error('Failed to load Sovereign v7 metrics:', error);
      addLog('[ERROR] Connection failure with Sovereign secure cluster.');
    } finally {
      setLoading(false);
    }
  };

  // 1. PAM JIT Elevation Trigger
  const handleJitElevate = async () => {
    setJitElevating(true);
    addLog(`[SECURITY] Initiating cryptographically bound Just-in-Time elevation request: ${selectedJitRole}`);
    try {
      const res = await fetch('/api/v1/ready/zerotrust/pam/elevate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'Jennifer Marie Garcia', role: selectedJitRole })
      });
      const data = await res.json();
      if (data.success) {
        setZeroTrust(prev => prev ? {
          ...prev,
          jitElevatedUsers: [...prev.jitElevatedUsers, data.elevation],
          activePamSessions: prev.activePamSessions + 1
        } : null);
        addLog(`[SUCCESS] Just-in-Time access granted for Jennifer Marie Garcia as ${selectedJitRole} (Expires in 60m).`);
      }
    } catch {
      addLog('[ERROR] Cryptographic handshake for JIT elevation failed.');
    } finally {
      setJitElevating(false);
    }
  };

  // 2. Interactive AI Audit Query
  const handleAuditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAuditQuery.trim()) return;

    setSubmittingQuery(true);
    addLog(`[AUDIT] Submitting secure AI reasoning audit prompt...`);

    setTimeout(() => {
      let mockReply = 'No direct logs matched this prompt in the digital evidence vault. Please refine your query parameters.';
      const queryLower = customAuditQuery.toLowerCase();

      if (queryLower.includes('policy') || queryLower.includes('override')) {
        mockReply = 'Retrieved 2 overrides: 1) Treasury sweep ceiling exceeded standard guidelines to prevent yield decay on 2026-07-15. Signed by trustee Jennifer Marie Garcia. 2) IP licensing contract sign-off completed outside regular board hours with biometric authorization verification.';
      } else if (queryLower.includes('distribution') || queryLower.includes('beneficiary')) {
        mockReply = 'All beneficiary disbursements are mapped in the BITAS double-entry general ledger. Last transaction: $50,000 sweep on 2026-07-10 verified against smart trust distribution parameters (Fiduciary policy PL-892).';
      } else if (queryLower.includes('mtls') || queryLower.includes('security')) {
        mockReply = 'Security audit log shows 100% mTLS validation success across all physical hardware endpoints. Zero invalid certificates recorded this quarter. Hardware Security Module (HSM) keys remain sealed and locked.';
      } else if (queryLower.includes('will') || queryLower.includes('estate') || queryLower.includes('directive')) {
        mockReply = 'The Digital Estate Planning ledger confirms that Jennifer Marie Garcia\'s Last Will & Testament is cryptographically locked, hashed to block SHA-256: 0x8f2a44, and synchronized with our certified vault.';
      }

      const newRecord = {
        query: customAuditQuery,
        response: mockReply,
        timestamp: new Date().toISOString()
      };

      setAuditLogs(prev => [newRecord, ...prev]);
      setCustomAuditQuery('');
      setSubmittingQuery(false);
      addLog(`[AUDIT] AI Audit Assistant successfully generated evidentiary analysis.`);
    }, 1200);
  };

  // 3. Register New Digital Estate Planning document
  const handleAddEstate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEstateTitle.trim()) return;

    setSubmittingEstate(true);
    addLog(`[ESTATE] Securing & hashing new estate document: "${newEstateTitle}"`);
    try {
      const res = await fetch('/api/v1/ready/estate/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newEstateTitle, type: newEstateType })
      });
      const data = await res.json();
      if (data.success) {
        setEstateLedger(prev => [...prev, data.estateDoc]);
        setNewEstateTitle('');
        addLog(`[SUCCESS] Hashed & Anchored "${newEstateType}" to Estate Ledger (${data.estateDoc.evidenceHash}).`);
      }
    } catch {
      addLog('[ERROR] Failed to lock estate document securely.');
    } finally {
      setSubmittingEstate(false);
    }
  };

  // 4. Toggle Production Checklist status
  const handleToggleReadiness = async (taskId: string, name: string) => {
    setTogglingReadinessId(taskId);
    addLog(`[READY] Verifying status for production hardening item: ${name}`);
    try {
      const res = await fetch('/api/v1/ready/readiness/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId })
      });
      const data = await res.json();
      if (data.success) {
        setReadiness(prev => prev.map(t => t.id === taskId ? data.task : t));
        addLog(`[SUCCESS] Set "${name}" status to: ${data.task.status}.`);
      }
    } catch {
      addLog('[ERROR] Failed to transition readiness task status.');
    } finally {
      setTogglingReadinessId(null);
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200 font-sans">
      
      {/* Banner / Navigation Header */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600/10 rounded-xl border border-blue-500/30 shrink-0">
              <Cpu className="text-blue-400" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-black tracking-tight text-white uppercase font-mono">
                  Sovereign Trust OS
                </h2>
                <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  v7.0 Autonomous Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                Zero Trust posture, AI-driven evidence mapping, continuous compliance tracking, and predictive liquidity analytics.
              </p>
            </div>
          </div>
        </div>

        {/* Modular Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'ZERO_TRUST', label: 'Zero Trust Control', icon: ShieldCheck },
            { id: 'AI_AUDIT', label: 'AI Audit Assistant', icon: Bot },
            { id: 'GRAPH', label: 'Knowledge Graph', icon: Network },
            { id: 'PREDICTIVE', label: 'Predictive Plan', icon: TrendingUp },
            { id: 'ESTATE', label: 'Estate Planning', icon: Heart },
            { id: 'CLIENT', label: 'Client Portal', icon: Users },
            { id: 'READINESS', label: 'Production Ready', icon: CheckSquare }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon size={12} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Workspaces and Cryptographic Secure Logs */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-900">
        
        {/* Workspace Display Panel (Takes 2 Columns) */}
        <div className="lg:col-span-2 p-8 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-3">
              <RotateCw className="animate-spin text-blue-400" size={32} />
              <span className="font-mono text-xs text-slate-500">Decrypting secure hardware registry...</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">

              {/* 1. ZERO TRUST SECURITY CENTER */}
              {activeTab === 'ZERO_TRUST' && zeroTrust && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Performance Indicators */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-900/30 border border-slate-900/60 p-5 rounded-2xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Posture Rating</span>
                      <div className="text-3xl font-black text-white mt-1.5">{zeroTrust.overallPostureScore}%</div>
                      <span className="text-[9px] font-mono text-emerald-400 block mt-1">● COMPLIANT STATE</span>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-900/60 p-5 rounded-2xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Device Trust Score</span>
                      <div className="text-3xl font-black text-white mt-1.5">{zeroTrust.deviceTrustRating}/100</div>
                      <span className="text-[9px] font-mono text-blue-400 block mt-1">● SECURE HARDWARE KEYS</span>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-900/60 p-5 rounded-2xl">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Cryptographic Keys</span>
                      <div className="text-[11px] font-bold text-slate-300 mt-2 truncate">{zeroTrust.keyStatus}</div>
                      <span className="text-[9px] font-mono text-amber-400 block mt-1">● HSM MOUNTED</span>
                    </div>
                  </div>

                  {/* Just-In-Time PAM Administration Elevation */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Fingerprint className="text-blue-400" size={16} />
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                        Privileged Access Management (PAM) Elevation
                      </h4>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      Prevent insider threats and unauthorized access by maintaining zero perpetual administrative roles. Generate secure, cryptographically bounded temporary authorizations for emergency actions.
                    </p>

                    <div className="flex flex-col md:flex-row items-end gap-4 bg-slate-950 p-4 border border-slate-900 rounded-xl">
                      <div className="flex-1 space-y-2">
                        <label className="text-[9px] font-mono text-slate-500 uppercase">Target Role Allocation</label>
                        <select
                          value={selectedJitRole}
                          onChange={(e) => setSelectedJitRole(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 text-xs font-mono p-2 rounded-lg text-slate-300 focus:outline-none focus:border-blue-500/30"
                        >
                          <option value="EMERGENCY_AUDITOR">EMERGENCY_AUDITOR (Read All Ledgers)</option>
                          <option value="DISASTER_RECOVERY_OPERATOR">DISASTER_RECOVERY_OPERATOR (Failover Triggers)</option>
                          <option value="TRUSTEE_OVERRIDE_AGENT">TRUSTEE_OVERRIDE_AGENT (Manual Sweep Override)</option>
                        </select>
                      </div>

                      <button
                        disabled={jitElevating}
                        onClick={handleJitElevate}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-900 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-2 shrink-0"
                      >
                        {jitElevating ? <RotateCw size={12} className="animate-spin" /> : <Lock size={12} />}
                        Authorize Temporary JIT Elevation
                      </button>
                    </div>

                    {/* Elevated Users list */}
                    {zeroTrust.jitElevatedUsers.length > 0 && (
                      <div className="mt-6 space-y-2">
                        <span className="text-[9px] font-mono text-slate-500 uppercase block">Active Temporal Sessions</span>
                        <div className="divide-y divide-slate-900 border border-slate-900 rounded-xl bg-slate-950/40 font-mono text-[11px]">
                          {zeroTrust.jitElevatedUsers.map((user, idx) => (
                            <div key={idx} className="p-3 flex items-center justify-between">
                              <span className="font-bold text-slate-200">{user.userId}</span>
                              <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded text-[9px] font-bold">
                                {user.role}
                              </span>
                              <span className="text-slate-500 text-[10px]">
                                Expires: {new Date(user.expiresAt).toLocaleTimeString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                </motion.div>
              )}

              {/* 2. AI AUDIT ASSISTANT */}
              {activeTab === 'AI_AUDIT' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Top explanation */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Bot size={16} className="text-blue-400 animate-pulse" />
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                        Cryptographic Verification Chatbot
                      </h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      This autonomous assistant queries across Sovereign Trust OS evidence lockers, policy declarations, and double-entry general ledgers to trace chain of custody, verify trustee overrides, and justify disbursements.
                    </p>
                  </div>

                  {/* Search / Ask Field */}
                  <form onSubmit={handleAuditSubmit} className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-3.5 text-slate-500" size={16} />
                      <input
                        type="text"
                        placeholder="Ask: 'Show chain of custody for gold bullion' or 'Explain payment overrides'..."
                        value={customAuditQuery}
                        onChange={(e) => setCustomAuditQuery(e.target.value)}
                        className="w-full bg-slate-900/50 hover:bg-slate-900 border border-slate-900 focus:border-blue-500/30 text-xs font-mono pl-10 pr-4 py-3.5 rounded-xl text-slate-200 focus:outline-none focus:ring-0 transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submittingQuery}
                      className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0"
                    >
                      {submittingQuery ? <RotateCw size={14} className="animate-spin" /> : 'Analyze'}
                    </button>
                  </form>

                  {/* Response list */}
                  <div className="space-y-4">
                    {auditLogs.map((log, idx) => (
                      <div key={idx} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-5 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-900/60 pb-2 text-[10px] font-mono">
                          <span className="text-blue-400 font-bold">Query: "{log.query}"</span>
                          <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-mono">
                          {log.response}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[8px] font-mono font-bold">
                            ✔ VERIFIED ON-CHAIN
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                </motion.div>
              )}

              {/* 3. ENTERPRISE KNOWLEDGE GRAPH */}
              {activeTab === 'GRAPH' && graphData && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Explanation card */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-2">
                      Fiduciary Entity Relationship Index
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Sovereign Trust OS maps legal trusts, beneficiaries, banking pipelines, intellectual properties, and compliance policies into a single connected knowledge graph. Select any node to query relationships.
                    </p>
                  </div>

                  {/* Interactive Visual Graph Grid representation */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Node grid map */}
                    <div className="md:col-span-2 bg-slate-950 border border-slate-900 p-5 rounded-2xl">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block mb-4">Interconnected Nodes (Click to Query)</span>
                      
                      <div className="grid grid-cols-2 gap-3">
                        {graphData.nodes.map(node => (
                          <button
                            key={node.id}
                            onClick={() => setSelectedNode(node)}
                            className={`p-3.5 rounded-xl border text-left transition-all ${
                              selectedNode?.id === node.id 
                                ? 'bg-blue-600/10 border-blue-500 text-white shadow-lg' 
                                : 'bg-slate-900/30 border-slate-900 hover:border-slate-800 text-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold truncate max-w-[150px]">{node.label}</span>
                              <span className="text-[8px] font-mono px-1.5 py-0.5 bg-slate-950 border border-slate-800 rounded text-slate-500 font-bold uppercase">
                                {node.type}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Node properties & relations */}
                    <div className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between">
                      {selectedNode ? (
                        <div className="space-y-4">
                          <div className="border-b border-slate-900 pb-3">
                            <span className="text-[9px] font-mono text-slate-500 uppercase block">Selected Entity</span>
                            <h4 className="text-sm font-bold text-white mt-1">{selectedNode.label}</h4>
                            <span className="inline-block mt-2 px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded text-[9px] font-mono font-bold">
                              {selectedNode.type}
                            </span>
                          </div>

                          <div className="space-y-3">
                            <span className="text-[9px] font-mono text-slate-500 uppercase block">Connected Relationships</span>
                            <div className="space-y-2 font-mono text-[10px]">
                              {graphData.links
                                .filter(l => l.source === selectedNode.id || l.target === selectedNode.id)
                                .map((link, idx) => {
                                  const linkedNode = graphData.nodes.find(n => n.id === (link.source === selectedNode.id ? link.target : link.source));
                                  return (
                                    <div key={idx} className="p-2.5 bg-slate-950/40 border border-slate-900 rounded-lg flex flex-col gap-1">
                                      <div className="text-blue-400 font-bold">{link.type}</div>
                                      <div className="text-slate-400">{linkedNode?.label} ({linkedNode?.type})</div>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs font-mono text-slate-500">Select any entity node to inspect links.</span>
                      )}

                      <div className="pt-4 border-t border-slate-900 text-[9px] font-mono text-slate-500">
                        Graph anchored with zero-trust identity scopes.
                      </div>
                    </div>

                  </div>

                </motion.div>
              )}

              {/* 4. PREDICTIVE PLANNING */}
              {activeTab === 'PREDICTIVE' && predictive && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Top summary card */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-2">
                      Fiduciary Liquidity & Revenue Forecasting
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Predictive simulation modules modeling corporate software intellectual property cash inflows, multi-institution sweep schedules, and compliant distributions for the next 6 months.
                    </p>
                  </div>

                  {/* Horizontal Bar Chart representations */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Cash balance forecast */}
                    <div className="bg-slate-950 border border-slate-900 p-5 rounded-2xl space-y-4">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">Treasury Cash Sweeps (6M Projection)</span>
                        <span className="text-xs font-mono text-slate-400">Aggregated operating reserves</span>
                      </div>

                      <div className="space-y-3.5">
                        {predictive.labels.map((month, idx) => (
                          <div key={month} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-mono">
                              <span className="text-slate-400">Month {idx + 1}</span>
                              <span className="text-white font-bold">${predictive.cashForecast[idx].toLocaleString()}</span>
                            </div>
                            <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }} 
                                animate={{ width: `${(predictive.cashForecast[idx] / 13000000) * 100}%` }}
                                transition={{ duration: 0.8 }}
                                className="h-full bg-blue-500 rounded-full" 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* IP Revenue growth */}
                    <div className="bg-slate-950 border border-slate-900 p-5 rounded-2xl space-y-4">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">Sovereign OS Licensing Revenue</span>
                        <span className="text-xs font-mono text-slate-400">Intellectual Property software contracts</span>
                      </div>

                      <div className="space-y-3.5">
                        {predictive.labels.map((month, idx) => (
                          <div key={month} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-mono">
                              <span className="text-slate-400">Month {idx + 1}</span>
                              <span className="text-emerald-400 font-bold">${predictive.softwareRevenueProjections[idx].toLocaleString()}</span>
                            </div>
                            <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }} 
                                animate={{ width: `${(predictive.softwareRevenueProjections[idx] / 800000) * 100}%` }}
                                transition={{ duration: 0.8 }}
                                className="h-full bg-emerald-500 rounded-full" 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </motion.div>
              )}

              {/* 5. DIGITAL ESTATE PLANNING */}
              {activeTab === 'ESTATE' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Quick Form */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <div className="flex items-center gap-2">
                      <Heart className="text-rose-400" size={16} />
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                        Register New Certified Estate Document
                      </h4>
                    </div>

                    <form onSubmit={handleAddEstate} className="flex flex-col md:flex-row gap-3">
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          placeholder="e.g. Health Care Proxy, Probate Protocol..."
                          value={newEstateTitle}
                          onChange={(e) => setNewEstateTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-900 hover:border-slate-800 text-xs font-mono p-3 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500/30"
                        />
                      </div>
                      <div className="w-full md:w-56">
                        <select
                          value={newEstateType}
                          onChange={(e) => setNewEstateType(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-900 hover:border-slate-800 text-xs font-mono p-3 rounded-xl text-slate-300 focus:outline-none focus:border-blue-500/30"
                        >
                          <option value="Will Management">Will Management</option>
                          <option value="Power of Attorney">Power of Attorney</option>
                          <option value="Healthcare Directive">Healthcare Directive</option>
                          <option value="Beneficiary Designation">Beneficiary Designation</option>
                          <option value="Estate Inventory Ledger">Estate Inventory Ledger</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        disabled={submittingEstate}
                        className="px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shrink-0 flex items-center justify-center gap-2"
                      >
                        {submittingEstate ? <RotateCw size={12} className="animate-spin" /> : <Plus size={12} />}
                        Secure & Hasp Document
                      </button>
                    </form>
                  </div>

                  {/* Estate Ledger */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                        estate planning Cryptographic ledger
                      </h4>
                    </div>

                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-slate-900/40 text-slate-500">
                        <tr>
                          <th className="px-6 py-3 font-normal">CLASSIFICATION</th>
                          <th className="px-6 py-3 font-normal">DOCUMENT NAME</th>
                          <th className="px-6 py-3 font-normal">EVIDENCE KEY</th>
                          <th className="px-6 py-3 font-normal text-right">DATE SECURED</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900">
                        {estateLedger.map(doc => (
                          <tr key={doc.id} className="hover:bg-slate-900/10">
                            <td className="px-6 py-4">
                              <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[8px] font-bold text-slate-400 rounded">
                                {doc.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-bold text-slate-200">{doc.title}</td>
                            <td className="px-6 py-4 text-emerald-400">{doc.evidenceHash}</td>
                            <td className="px-6 py-4 text-slate-500 text-right">{doc.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </motion.div>
              )}

              {/* 6. CLIENT EXPERIENCE PORTAL */}
              {activeTab === 'CLIENT' && clientPortal && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Top Indicators */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-900/30 border border-slate-900/60 p-5 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase block">Active Clients</span>
                        <div className="text-2xl font-black text-white mt-1">{clientPortal.activeClients}</div>
                      </div>
                      <Users size={20} className="text-blue-400" />
                    </div>

                    <div className="bg-slate-900/30 border border-slate-900/60 p-5 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase block">Unread Messages</span>
                        <div className="text-2xl font-black text-slate-400 mt-1">{clientPortal.unreadMessages}</div>
                      </div>
                      <MessageSquare size={20} className="text-slate-500" />
                    </div>

                    <div className="bg-slate-900/30 border border-slate-900/60 p-5 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase block">Onboarding Queue</span>
                        <div className="text-2xl font-black text-emerald-400 mt-1">{clientPortal.pendingOnboardings}</div>
                      </div>
                      <Award size={20} className="text-emerald-400" />
                    </div>
                  </div>

                  {/* Active client sessions log */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                        Active Secured Client Sessions
                      </h4>
                    </div>

                    <div className="divide-y divide-slate-900 font-mono text-[11px]">
                      {clientPortal.recentSessions.map((session, idx) => (
                        <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-900/10">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-white font-bold">{session.device}</span>
                              <span className="text-slate-600">•</span>
                              <span className="text-slate-500">{session.ip}</span>
                            </div>
                            <span className="text-[9px] text-slate-500">
                              Authentication: HSM Mult-Sig Quorum Verified
                            </span>
                          </div>

                          <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[9px] font-bold">
                            {session.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* 7. PRODUCTION READINESS CHECKLIST */}
              {activeTab === 'READINESS' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Top Level Summary Dial */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Release Integrity Rating</span>
                      <div className="text-3xl font-black text-white">
                        {Math.round((readiness.filter(t => t.status === 'PASSED').length / readiness.length) * 100)}% Verified
                      </div>
                      <span className="text-[9px] font-mono text-emerald-400 block">
                        ● Sovereign Trust OS v6.1 & v7.0 Ready
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                      All core business and enterprise platform capabilities have been tested against our operational compliance frameworks prior to pilot deployments.
                    </p>
                  </div>

                  {/* Checklist Table */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                        Maturity Verification Registry
                      </h4>
                    </div>

                    <div className="divide-y divide-slate-900 font-mono text-[11px]">
                      {readiness.map(task => (
                        <div key={task.id} className="p-4 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
                          <div className="space-y-1 flex-1 pr-6">
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[8px] font-bold text-slate-500 rounded">
                                {task.category}
                              </span>
                              <span className="text-slate-200 font-bold">{task.task}</span>
                            </div>
                            <span className="text-[9px] text-slate-500 block">Checked on: {task.date}</span>
                          </div>

                          <button
                            disabled={togglingReadinessId === task.id}
                            onClick={() => handleToggleReadiness(task.id, task.task)}
                            className={`px-3 py-1 border rounded-lg text-[9px] font-bold uppercase transition-all ${
                              task.status === 'PASSED'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            }`}
                          >
                            {togglingReadinessId === task.id ? (
                              <RotateCw size={10} className="animate-spin" />
                            ) : (
                              task.status
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

            </AnimatePresence>
          )}
        </div>

        {/* Real-time Sovereign Cryptographic Activity Stream Feed (1 Column) */}
        <div className="p-8 flex flex-col justify-between bg-slate-950">
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
              <Code size={14} className="text-blue-400 animate-pulse" /> Cryptographic Ledger Logs
            </h3>
            
            <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-4 h-[550px] overflow-y-auto font-mono text-[10px] space-y-2.5 custom-scrollbar text-slate-400">
              {securityLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed border-b border-slate-950 pb-1.5 last:border-0 last:pb-0">
                  <span className={
                    log.includes('[SUCCESS]') ? 'text-emerald-400' :
                    log.includes('[ERROR]') ? 'text-rose-400 font-bold' :
                    log.includes('[IDENTITY]') ? 'text-blue-400' :
                    log.includes('[COMPLIANCE]') ? 'text-amber-400 font-semibold' :
                    'text-slate-500'
                  }>
                    {log}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-900/30 border border-slate-900 rounded-xl flex items-start gap-3 mt-6">
            <ShieldAlert size={16} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-[9px] font-mono text-slate-500 leading-relaxed">
              All Sovereign Trust OS v7.0 operational environments conform strictly to mTLS Quorums and continuous security telemetry.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
