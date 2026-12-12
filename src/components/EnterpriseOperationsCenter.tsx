import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Activity, 
  Database, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Sliders, 
  Cpu, 
  Clock, 
  Key, 
  FileText, 
  Archive, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Lock, 
  UserCheck, 
  Check, 
  Download, 
  Wifi, 
  Zap, 
  ExternalLink,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';

interface SecurityAlert {
  id: string;
  type: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  status: 'ACTIVE' | 'RESOLVED' | 'PENDING';
  timestamp: string;
  actor: string;
  location: string;
  resolvedAt?: string;
}

interface ComplianceReview {
  id: string;
  type: string;
  name: string;
  riskScore: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'APPROVED' | 'REVIEW_REQUIRED' | 'UPDATED' | 'REJECTED';
  details: string;
  timestamp: string;
  actionNotes?: string;
  updatedAt?: string;
}

interface BackupRecord {
  id: string;
  timestamp: string;
  sizeGb: string;
  status: 'SUCCESS' | 'FAILED';
  durationMs: number;
  rpo: string;
  rto: string;
  target: string;
}

interface OperationsMetrics {
  health: {
    system: string;
    database: string;
    workflows: string;
    copilot: string;
    lastBackupAt: string;
  };
  kpis: {
    assetsUnderAdministration: number;
    activeTrusts: number;
    treasuryLiquidity: number;
    stablecoinBalance: number;
    pendingApprovals: number;
    revenueFeesYtd: number;
    apiUptime: string;
    queueDepth: number;
    avgLatencyMs: number;
  };
  counts: {
    activeSecurityAlerts: number;
    pendingComplianceReviews: number;
    totalBackups: number;
  };
}

export default function EnterpriseOperationsCenter() {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SECURITY' | 'COMPLIANCE' | 'BACKUPS' | 'MONITORING'>('OVERVIEW');
  const [metrics, setMetrics] = useState<OperationsMetrics | null>(null);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [complianceReviews, setComplianceReviews] = useState<ComplianceReview[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Interaction states
  const [backingUp, setBackingUp] = useState(false);
  const [rotatingKeys, setRotatingKeys] = useState(false);
  const [keyRotationResult, setKeyRotationResult] = useState<any | null>(null);
  const [overridingId, setOverridingId] = useState<string | null>(null);
  const [overrideNotes, setOverridingNotes] = useState('');
  
  // Custom Alert Simulator States
  const [simAlertSeverity, setSimAlertSeverity] = useState<'WARNING' | 'CRITICAL'>('CRITICAL');
  const [simAlertActor, setSimAlertActor] = useState('malicious-crawler');
  const [simAlertMessage, setSimAlertMessage] = useState('DDoS signature matched on cloud admin gateway node.');
  const [simAlertLocation, setSimAlertLocation] = useState('Moscow, RU');

  const [simCompName, setSimCompName] = useState('Jennifer Marie Garcia Legacy Ltd');
  const [simCompType, setSimCompType] = useState('OFAC_MATCH');
  const [simCompRisk, setSimCompRisk] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');
  const [simCompDetails, setSimCompDetails] = useState('Potential phonetic similarity to sanctioned entity on European watchlist.');

  const [simulatingEvent, setSimulatingEvent] = useState(false);
  const [simSuccessMsg, setSimSuccessMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [metRes, alertsRes, compRes, bkRes] = await Promise.all([
        fetch('/api/v1/operations/metrics').then(r => r.json()),
        fetch('/api/v1/operations/security-alerts').then(r => r.json()),
        fetch('/api/v1/operations/compliance-reviews').then(r => r.json()),
        fetch('/api/v1/operations/backups').then(r => r.json())
      ]);
      setMetrics(metRes || null);
      setSecurityAlerts(alertsRes.alerts || []);
      setComplianceReviews(compRes.reviews || []);
      setBackups(bkRes.backups || []);
    } catch (err) {
      console.error('Failed to load Operations Center telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/operations/security-alerts/${id}/resolve`, {
        method: 'POST'
      });
      if (res.ok) {
        setSecurityAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'RESOLVED' } : a));
        // Refresh metrics
        const metRes = await fetch('/api/v1/operations/metrics').then(r => r.json());
        setMetrics(metRes || null);
      }
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  const handleComplianceAction = async (id: string, action: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch(`/api/v1/operations/compliance-reviews/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action, actionNotes: overrideNotes || 'Trustee approved override.' })
      });
      if (res.ok) {
        setComplianceReviews(prev => prev.map(c => c.id === id ? { ...c, status: action, actionNotes: overrideNotes || 'Approved' } : c));
        setOverridingId(null);
        setOverridingNotes('');
        // Refresh metrics
        const metRes = await fetch('/api/v1/operations/metrics').then(r => r.json());
        setMetrics(metRes || null);
      }
    } catch (err) {
      console.error('Failed to act on compliance review:', err);
    }
  };

  const triggerBackup = async () => {
    try {
      setBackingUp(true);
      await new Promise(r => setTimeout(r, 1200)); // Dramatic processing effect
      const res = await fetch('/api/v1/operations/backup', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setBackups(prev => [data.backup, ...prev]);
        // Refresh metrics
        const metRes = await fetch('/api/v1/operations/metrics').then(r => r.json());
        setMetrics(metRes || null);
      }
    } catch (err) {
      console.error('Backup failure:', err);
    } finally {
      setBackingUp(false);
    }
  };

  const triggerKeyRotation = async () => {
    try {
      setRotatingKeys(true);
      setKeyRotationResult(null);
      await new Promise(r => setTimeout(r, 1500)); // HSM delay
      const res = await fetch('/api/v1/operations/key-rotation', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setKeyRotationResult(data.payload);
        // Refresh security alerts state to resolve any scheduled warning
        const alertsRes = await fetch('/api/v1/operations/security-alerts').then(r => r.json());
        setSecurityAlerts(alertsRes.alerts || []);
      }
    } catch (err) {
      console.error('Rotation failure:', err);
    } finally {
      setRotatingKeys(false);
    }
  };

  const simulateIncident = async (type: 'SECURITY_INCIDENT' | 'COMPLIANCE_ALERT') => {
    try {
      setSimulatingEvent(true);
      setSimSuccessMsg('');
      const payload = type === 'SECURITY_INCIDENT' 
        ? { severity: simAlertSeverity, message: simAlertMessage, actor: simAlertActor, location: simAlertLocation }
        : { name: simCompName, reviewType: simCompType, riskScore: simCompRisk, details: simCompDetails };

      const res = await fetch('/api/v1/operations/simulate-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, payload })
      });
      const data = await res.json();
      if (res.ok) {
        setSimSuccessMsg(`Incident injected successfully into Sovereign logging database! ID: ${data.id}`);
        // Reload data
        fetchData();
      }
    } catch (err) {
      console.error('Simulation failure:', err);
    } finally {
      setSimulatingEvent(false);
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return <span className="bg-rose-500/15 text-rose-400 border border-rose-500/25 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider">CRITICAL</span>;
      case 'WARNING': return <span className="bg-amber-500/15 text-amber-400 border border-amber-500/25 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider">WARNING</span>;
      default: return <span className="bg-blue-500/15 text-blue-400 border border-blue-500/25 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider">INFO</span>;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'HIGH': return <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded text-[9px] font-bold font-mono">HIGH</span>;
      case 'MEDIUM': return <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[9px] font-bold font-mono">MEDIUM</span>;
      default: return <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[9px] font-bold font-mono">LOW</span>;
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200">
      
      {/* Upper Operations Center Header */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-600/10 rounded-xl border border-rose-500/30 animate-pulse">
              <ShieldAlert className="text-rose-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Sovereign Operations Center (SOC)
                <span className="bg-rose-500/15 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  Sprint 9 Milestone
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Unified command bridge for real-time security, disaster recovery, enterprise health, and executive oversight.</p>
            </div>
          </div>
        </div>

        {/* Tab Selection Navigation */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'OVERVIEW', label: 'Executive' },
            { id: 'SECURITY', label: 'Security Ops' },
            { id: 'COMPLIANCE', label: 'Compliance & AML' },
            { id: 'BACKUPS', label: 'Disaster Recovery' },
            { id: 'MONITORING', label: 'Performance' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setKeyRotationResult(null);
                setSimSuccessMsg('');
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/15' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 space-y-3">
            <RefreshCw className="animate-spin text-rose-400" size={32} />
            <span className="font-mono text-xs text-slate-500">Connecting to secure enclave logging streams...</span>
          </div>
        )}

        {!loading && (
          <AnimatePresence mode="wait">
            
            {/* SUBTAB 1: EXECUTIVE & OVERVIEW */}
            {activeTab === 'OVERVIEW' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Enclave Health Block */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {[
                    { label: 'SYSTEM STATE', value: metrics?.health.system, color: 'text-emerald-400', icon: <Cpu size={14} className="text-emerald-400" /> },
                    { label: 'DATABASE REPLICATION', value: metrics?.health.database, color: 'text-emerald-400', icon: <Database size={14} className="text-emerald-400" /> },
                    { label: 'ACTIVE WORKFLOWS', value: metrics?.health.workflows, color: 'text-emerald-400', icon: <CheckCircle2 size={14} className="text-emerald-400" /> },
                    { label: 'FIDUCIARY COPILOT', value: metrics?.health.copilot, color: 'text-emerald-400', icon: <Activity size={14} className="text-emerald-400 animate-pulse" /> },
                    { label: 'SECURITY POSTURE', value: securityAlerts.filter(a => a.status === 'ACTIVE').length > 0 ? 'THREAT ACTIVE' : 'LOCKED', color: securityAlerts.filter(a => a.status === 'ACTIVE').length > 0 ? 'text-rose-400 animate-pulse' : 'text-emerald-400', icon: <Lock size={14} /> }
                  ].map((h, i) => (
                    <div key={i} className="bg-slate-900/35 border border-slate-900 p-4 rounded-xl flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">{h.label}</span>
                        <div className={`text-xs font-black uppercase font-mono ${h.color}`}>{h.value}</div>
                      </div>
                      <div className="p-2 bg-slate-950 rounded-lg border border-slate-900">
                        {h.icon}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Executive Dashboard KPI Metrics */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">Fiduciary & Portfolio Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Assets Under Admin (AUA)', value: `$${(metrics?.kpis.assetsUnderAdministration! / 1000000).toFixed(1)} Million`, desc: 'Institutional real & digital estate', icon: <Archive size={18} className="text-rose-400" /> },
                      { label: 'Treasury Reserves Liquidity', value: `$${(metrics?.kpis.treasuryLiquidity! / 1000000).toFixed(1)} Million`, desc: 'Prime US Treasury Paper', icon: <DollarSign size={18} className="text-emerald-400" /> },
                      { label: 'Stablecoin Reserves Balance', value: `$${(metrics?.kpis.stablecoinBalance! / 1000000).toFixed(2)} Million`, desc: 'Fireblocks MPC Vault stablecoin', icon: <CheckCircle2 size={18} className="text-indigo-400" /> },
                      { label: 'Active Sovereign Trusts', value: `${metrics?.kpis.activeTrusts}`, desc: 'Active audited trust structures', icon: <Sliders size={18} className="text-amber-400" /> },
                      { label: 'Average SLA Core Latency', value: `${metrics?.kpis.avgLatencyMs}ms`, desc: 'Real-time database querying', icon: <Clock size={18} className="text-rose-400" /> },
                      { label: 'Fiduciary API Uptime', value: `${metrics?.kpis.apiUptime}`, desc: 'Platform service-level status', icon: <Wifi size={18} className="text-emerald-400 animate-pulse" /> },
                      { label: 'Filing SAR Queue Depth', value: `${metrics?.kpis.queueDepth}`, desc: 'Workflow events queue length', icon: <FileText size={18} className="text-purple-400" /> },
                      { label: 'YTD Revenue & Fees', value: `$${metrics?.kpis.revenueFeesYtd.toLocaleString()}`, desc: 'Accrued fiduciary fees pool', icon: <TrendingUp size={18} className="text-emerald-400" /> }
                    ].map((kpi, idx) => (
                      <div key={idx} className="bg-slate-900/15 border border-slate-900 rounded-2xl p-5 flex flex-col justify-between h-[125px] hover:border-slate-800 transition-colors">
                        <div className="flex items-start justify-between">
                          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-normal">{kpi.label}</span>
                          <div className="p-1 bg-slate-900/80 rounded border border-slate-800">{kpi.icon}</div>
                        </div>
                        <div>
                          <div className="text-lg font-black text-white">{kpi.value}</div>
                          <div className="text-[9px] text-slate-400 font-mono mt-0.5">{kpi.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Combined Security & Compliance Alert Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Critical Security Alerts Short Panel */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2.5">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-1.5">
                        <ShieldAlert className="text-rose-400" size={14} /> Security Alerts Center
                      </h4>
                      <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded font-mono font-bold">
                        {securityAlerts.filter(a => a.status === 'ACTIVE').length} Active
                      </span>
                    </div>

                    <div className="space-y-3">
                      {securityAlerts.slice(0, 3).map(alert => (
                        <div key={alert.id} className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/60 flex items-start gap-3">
                          <div className="mt-1">
                            {alert.severity === 'CRITICAL' ? <XCircle size={16} className="text-rose-400" /> : <AlertTriangle size={16} className="text-amber-400" />}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-100">{alert.type}</span>
                              <span className="text-[9px] text-slate-500 font-mono">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-normal font-mono">{alert.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pending Compliance overrides panel */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2.5">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-1.5">
                        <CheckCircle2 className="text-emerald-400" size={14} /> Compliance Reviews
                      </h4>
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-mono font-bold">
                        {complianceReviews.filter(r => r.status === 'REVIEW_REQUIRED').length} Pending Review
                      </span>
                    </div>

                    <div className="space-y-3">
                      {complianceReviews.slice(0, 3).map(rev => (
                        <div key={rev.id} className="bg-slate-900/40 p-4 rounded-xl border border-slate-900/60 flex items-start gap-3">
                          <div className="mt-1">
                            {rev.status === 'REVIEW_REQUIRED' ? <AlertTriangle size={16} className="text-amber-400" /> : <CheckCircle2 size={16} className="text-emerald-400" />}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-100">{rev.name}</span>
                              {getRiskBadge(rev.riskScore)}
                            </div>
                            <p className="text-[11px] text-slate-400 leading-normal font-mono">{rev.details}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* SUBTAB 2: SECURITY OPERATIONS */}
            {activeTab === 'SECURITY' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* HSM Secure Operations Control */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* HSM Keys rotation box */}
                  <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-1.5">
                      <Key className="text-rose-400" size={14} /> Secure Cryptographic Enclave
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-mono">
                      Routine rotation of the multi-fiduciary escrow RSA-4096 signing keys on Sovereign HSM Block A.
                    </p>

                    <button 
                      onClick={triggerKeyRotation}
                      disabled={rotatingKeys}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
                    >
                      {rotatingKeys ? <RefreshCw className="animate-spin" size={14} /> : <Key size={14} />}
                      Execute Secure Key Rotation
                    </button>

                    {keyRotationResult && (
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2">
                        <div className="text-[11px] text-emerald-400 font-bold flex items-center gap-1.5">
                          <CheckCircle2 size={12} /> HSM Rotation Completed
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono space-y-1">
                          <div><strong>Algorithm:</strong> {keyRotationResult.algorithm}</div>
                          <div className="truncate"><strong>Fingerprint:</strong> {keyRotationResult.newKeyFingerprint}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Simulator Box */}
                  <div className="lg:col-span-2 bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-1.5">
                      <Sliders className="text-rose-400" size={14} /> Security Event Injection Simulator
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-mono">
                      Test Sovereign Security Enclave alerts by injecting simulated login anomalies or credential threats.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase mb-1">Actor / Endpoint IP</label>
                        <input 
                          type="text"
                          value={simAlertActor}
                          onChange={(e) => setSimAlertActor(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase mb-1">Alert Threat Severity</label>
                        <select 
                          value={simAlertSeverity}
                          onChange={(e: any) => setSimAlertSeverity(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                        >
                          <option value="WARNING">WARNING (Suspicious activity)</option>
                          <option value="CRITICAL">CRITICAL (Direct threat)</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-slate-500 uppercase mb-1">Telemetry Alert Message</label>
                        <input 
                          type="text"
                          value={simAlertMessage}
                          onChange={(e) => setSimAlertMessage(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>

                    <button 
                      onClick={() => simulateIncident('SECURITY_INCIDENT')}
                      disabled={simulatingEvent}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase rounded-xl transition-all text-xs"
                    >
                      {simulatingEvent ? 'Injecting System Threat...' : 'Inject Simulated Threat Alert'}
                    </button>

                    {simSuccessMsg && (
                      <div className="text-[11px] text-emerald-400 font-mono mt-2 bg-emerald-500/10 px-3 py-1.5 border border-emerald-500/20 rounded-lg">
                        {simSuccessMsg}
                      </div>
                    )}
                  </div>
                </div>

                {/* Threat Monitoring Feed */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">Real-time Threat & Security Event Log</h4>
                  <div className="space-y-3">
                    {securityAlerts.map(alert => (
                      <div key={alert.id} className="bg-slate-900/10 border border-slate-900 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-800 transition-colors">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="font-mono text-xs text-white font-black">{alert.id}</span>
                            {getSeverityBadge(alert.severity)}
                            <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] text-slate-400 font-mono uppercase tracking-wider">{alert.type}</span>
                          </div>
                          <p className="text-xs font-mono text-slate-300">{alert.message}</p>
                          <div className="flex items-center gap-4 text-[10px] text-slate-500 font-mono">
                            <span>Actor: {alert.actor}</span>
                            <span>Location: {alert.location}</span>
                            <span>Time: {new Date(alert.timestamp).toLocaleString()}</span>
                          </div>
                        </div>

                        <div>
                          {alert.status === 'ACTIVE' ? (
                            <button 
                              onClick={() => resolveAlert(alert.id)}
                              className="px-3 py-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/20 rounded-xl text-xs font-bold uppercase transition-all"
                            >
                              Resolve Incident
                            </button>
                          ) : (
                            <span className="flex items-center gap-1.5 text-xs font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
                              <CheckCircle2 size={12} /> RESOLVED
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {/* SUBTAB 3: COMPLIANCE & AML */}
            {activeTab === 'COMPLIANCE' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Sanctions injection simulator */}
                <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-1.5">
                    <Sliders className="text-rose-400" size={14} /> AML / Sanctions Screening Simulator
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-mono">
                    Trigger simulated transaction flags on specific trust counterparties to evaluate OFAC & watchlists override quorums.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Counterparty Legal Name</label>
                      <input 
                        type="text"
                        value={simCompName}
                        onChange={(e) => setSimCompName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Screening Alert Type</label>
                      <select 
                        value={simCompType}
                        onChange={(e: any) => setSimCompType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                      >
                        <option value="OFAC_MATCH">OFAC Potential Fuzzy Match</option>
                        <option value="AML_THRESHOLD">AML Large Transaction Threshold</option>
                        <option value="SAR_REPORT">Suspicious Activity Pattern</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Risk Weight</label>
                      <select 
                        value={simCompRisk}
                        onChange={(e: any) => setSimCompRisk(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                      >
                        <option value="LOW">LOW Risk</option>
                        <option value="MEDIUM">MEDIUM Risk</option>
                        <option value="HIGH">HIGH Risk (Instant Hold)</option>
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[10px] text-slate-500 uppercase mb-1">Transaction Flag Details</label>
                      <input 
                        type="text"
                        value={simCompDetails}
                        onChange={(e) => setSimCompDetails(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={() => simulateIncident('COMPLIANCE_ALERT')}
                    disabled={simulatingEvent}
                    className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase rounded-xl transition-all text-xs"
                  >
                    {simulatingEvent ? 'Injecting Compliance Flag...' : 'Inject Compliance Sanctions Alert'}
                  </button>
                </div>

                {/* Compliance queue */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">OFAC / Sanctions & AML Review Queue</h4>
                  <div className="space-y-4">
                    {complianceReviews.map(rev => (
                      <div key={rev.id} className="bg-slate-900/10 border border-slate-900 rounded-2xl p-6 hover:border-slate-800 transition-colors space-y-4">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-xs font-bold text-slate-100">{rev.name}</span>
                              <span className="bg-slate-900 text-slate-400 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider uppercase border border-slate-800">{rev.type.replace(/_/g, ' ')}</span>
                              {getRiskBadge(rev.riskScore)}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">{new Date(rev.timestamp).toLocaleString()}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            {rev.status === 'REVIEW_REQUIRED' ? (
                              <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-xl text-xs font-bold font-mono">
                                REVIEW REQUIRED
                              </span>
                            ) : rev.status === 'APPROVED' ? (
                              <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl text-xs font-bold font-mono">
                                APPROVED OVERRIDE
                              </span>
                            ) : (
                              <span className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-xl text-xs font-bold font-mono">
                                REJECTED / DISMISSED
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-xs font-mono text-slate-400 bg-slate-950 p-4 rounded-xl border border-slate-900 leading-relaxed">
                          {rev.details}
                        </p>

                        {rev.actionNotes && (
                          <div className="text-[11px] text-slate-400 font-mono bg-slate-900/30 px-4 py-2 border-l-2 border-emerald-500 rounded-r-lg">
                            <strong>Trustee Decision Notes:</strong> {rev.actionNotes}
                          </div>
                        )}

                        {rev.status === 'REVIEW_REQUIRED' && (
                          <div className="pt-2">
                            {overridingId === rev.id ? (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-[10px] text-slate-500 uppercase font-mono mb-1">Decision / Override Rationale Notes</label>
                                  <textarea 
                                    value={overrideNotes}
                                    onChange={(e) => setOverridingNotes(e.target.value)}
                                    rows={2}
                                    placeholder="Provide detailed legal overriding reasons to clear the transaction..."
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-rose-500 text-slate-200"
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={() => handleComplianceAction(rev.id, 'APPROVED')}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase rounded-xl text-xs transition-colors"
                                  >
                                    Authorize Overriding
                                  </button>
                                  <button 
                                    onClick={() => handleComplianceAction(rev.id, 'REJECTED')}
                                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase rounded-xl text-xs transition-colors"
                                  >
                                    Block & Reject Account
                                  </button>
                                  <button 
                                    onClick={() => setOverridingId(null)}
                                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 font-bold uppercase rounded-xl text-xs transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button 
                                onClick={() => {
                                  setOverridingId(rev.id);
                                  setOverridingNotes('');
                                }}
                                className="px-4 py-2 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20 rounded-xl text-xs font-bold uppercase transition-all"
                              >
                                Fiduciary Override Override Action
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {/* SUBTAB 4: DISASTER RECOVERY & BACKUPS */}
            {activeTab === 'BACKUPS' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Disaster Recovery Matrix info banner */}
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Archive className="text-rose-400" size={16} /> Fiduciary Disaster Recovery & Backups
                      </h4>
                      <p className="text-xs text-slate-500 font-mono mt-1">Sovereign multi-region cloud disaster recovery policy parameters.</p>
                    </div>

                    <button 
                      onClick={triggerBackup}
                      disabled={backingUp}
                      className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-900 text-white font-bold uppercase rounded-xl transition-all text-xs flex items-center gap-2"
                    >
                      {backingUp ? <RefreshCw className="animate-spin" size={14} /> : <Download size={14} />}
                      {backingUp ? 'Compiling Enclave Backup...' : 'Trigger GCS Database Backup'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 font-mono text-[11px] text-slate-400">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-900/60">
                      <span className="text-[10px] text-slate-500 uppercase">RECOVERY POINT OBJECTIVE (RPO)</span>
                      <div className="text-white text-sm font-black mt-1">15 Seconds</div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-900/60">
                      <span className="text-[10px] text-slate-500 uppercase">RECOVERY TIME OBJECTIVE (RTO)</span>
                      <div className="text-white text-sm font-black mt-1">4.5 Minutes</div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-900/60">
                      <span className="text-[10px] text-slate-500 uppercase">GCS TARGET BUCKET</span>
                      <div className="text-white text-sm font-black mt-1 truncate">Wyoming Multi-Region</div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-900/60">
                      <span className="text-[10px] text-slate-500 uppercase">REPLICATION STATUS</span>
                      <div className="text-emerald-400 text-sm font-black mt-1">ACTIVE (SYNCED)</div>
                    </div>
                  </div>
                </div>

                {/* Backups log history list */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">Disaster Recovery Backups Archive</h4>
                  <div className="bg-slate-900/10 border border-slate-900 rounded-2xl overflow-hidden font-mono text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900/40 text-[10px] text-slate-500 uppercase tracking-widest border-b border-slate-900">
                          <th className="p-4">BACKUP TIMESTAMP</th>
                          <th className="p-4">ARCHIVE SIZE</th>
                          <th className="p-4">COMPILATION TIME</th>
                          <th className="p-4">RPO/RTO TARGETS</th>
                          <th className="p-4 text-right">ENCLAVE STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900">
                        {backups.map(bk => (
                          <tr key={bk.id} className="hover:bg-slate-900/20">
                            <td className="p-4 text-slate-300">{new Date(bk.timestamp).toLocaleString()}</td>
                            <td className="p-4 text-indigo-400 font-bold">{bk.sizeGb}</td>
                            <td className="p-4 text-slate-400">{(bk.durationMs / 1000).toFixed(2)} seconds</td>
                            <td className="p-4 text-slate-500">RPO: {bk.rpo} / RTO: {bk.rto}</td>
                            <td className="p-4 text-right">
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                                {bk.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </motion.div>
            )}

            {/* SUBTAB 5: ENTERPRISE PERFORMANCE MONITORING */}
            {activeTab === 'MONITORING' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8 text-xs font-mono text-slate-400"
              >
                {/* Live telemetry metrics panels */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* API Latency Panel */}
                  <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                      <Clock className="text-rose-400" size={14} /> Fiduciary API Latency
                    </h4>
                    
                    <div className="flex items-end justify-between border-b border-slate-900 pb-3">
                      <span className="text-3xl font-black text-white">38 ms</span>
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <TrendingDown size={12} /> -4.2% since yesterday
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px]">
                        <span>GET /api/v1/trusts</span>
                        <span className="text-slate-300">18ms</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>POST /api/v1/ledger/journal</span>
                        <span className="text-slate-300">45ms</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>GET /api/v1/compliance/kyc</span>
                        <span className="text-slate-300">32ms</span>
                      </div>
                    </div>
                  </div>

                  {/* Error Rates Panel */}
                  <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                      <XCircle className="text-rose-400" size={14} /> System Error Rates
                    </h4>
                    
                    <div className="flex items-end justify-between border-b border-slate-900 pb-3">
                      <span className="text-3xl font-black text-white">0.02%</span>
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <TrendingDown size={12} /> -0.01% since last turn
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px]">
                        <span>TLS Verification Failures</span>
                        <span className="text-slate-300">0</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Firestore Throttles</span>
                        <span className="text-slate-300">0</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Fiduciary Sign Blockages</span>
                        <span className="text-rose-400">1 (OFAC alert)</span>
                      </div>
                    </div>
                  </div>

                  {/* Active Queue depths panel */}
                  <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                      <Sliders className="text-rose-400" size={14} /> Workflow Queue Depths
                    </h4>
                    
                    <div className="flex items-end justify-between border-b border-slate-900 pb-3">
                      <span className="text-3xl font-black text-white">1 event</span>
                      <span className="text-[10px] text-slate-500">Processing real-time</span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px]">
                        <span>Audit Log Sync Channel</span>
                        <span className="text-slate-300">Idle (0 in queue)</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Double-entry Postings</span>
                        <span className="text-slate-300">Idle (0 in queue)</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Webhook Emitter Buffer</span>
                        <span className="text-amber-400">1 (pending override)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Firestore & Cloud Platform Metrics */}
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-500">Enclave Cloud Platform Health</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 uppercase">FIRESTORE DATA STORAGE</span>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div className="bg-rose-500 h-full w-[12%]" />
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Used: 0.58 GB</span>
                        <span>Limit: 5.0 GB</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 uppercase">SECURE MEMORY ENCLAVE LOAD</span>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-[38%]" />
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Used: 3.04 GB</span>
                        <span>Limit: 8.0 GB</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 uppercase">CPU ENCLAVE UTILIZATION</span>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-[14%]" />
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Current Load: 14%</span>
                        <span>Capacity: 100%</span>
                      </div>
                    </div>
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
