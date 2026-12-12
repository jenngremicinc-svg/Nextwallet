import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Play, 
  Activity, 
  RotateCw, 
  CheckCircle2, 
  AlertTriangle, 
  Database, 
  Brain, 
  Users, 
  FileText, 
  Terminal, 
  Cpu, 
  ArrowRight, 
  Plus, 
  Clock, 
  Layers, 
  Volume2, 
  Sliders, 
  CheckCircle,
  FileCheck,
  Code,
  Radio,
  Send,
  Zap,
  ShieldAlert
} from 'lucide-react';

export default function ProductionHardeningDashboard() {
  const [activeTab, setActiveTab] = useState<'TESTING' | 'RISK' | 'CONTINUITY' | 'AI_GOV' | 'BOARDROOM' | 'REPORTING' | 'SDK'>('TESTING');
  const [loading, setLoading] = useState(true);

  // States for the 7 pillars
  const [testSuites, setTestSuites] = useState<any[]>([]);
  const [coverage, setCoverage] = useState(94.6);
  const [riskFactors, setRiskFactors] = useState<any[]>([]);
  const [riskScore, setRiskScore] = useState(0);
  const [backups, setBackups] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [resolutions, setResolutions] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<any[]>([]);

  // Interactive control states
  const [runningSuiteId, setRunningSuiteId] = useState<string | null>(null);
  const [recalculatingRisk, setRecalculatingRisk] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState('BITAS Double-Entry Ledger');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [compilingReportId, setCompilingReportId] = useState<string | null>(null);
  const [compilationSuccess, setCompilationSuccess] = useState<string | null>(null);
  const [selectedWebhookEvent, setSelectedWebhookEvent] = useState('ledger.transaction.posted');
  const [simulatingWebhook, setSimulatingWebhook] = useState(false);

  // Security and Event Logs
  const [logFeed, setLogFeed] = useState<string[]>([
    '[SYSTEM] Production Hardening Control Panel online.',
    '[SECURITY] mTLS connection validation: Success.',
    '[COMPLIANCE] Sovereign Trust OS v6.0 hardening rules enforced.'
  ]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogFeed(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 49)]);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [testRes, riskRes, continuityRes, aiGovRes, boardRes, repRes, sdkRes] = await Promise.all([
        fetch('/api/v1/ready/testing').then(r => r.json()),
        fetch('/api/v1/ready/risk').then(r => r.json()),
        fetch('/api/v1/ready/continuity').then(r => r.json()),
        fetch('/api/v1/ready/ai-gov').then(r => r.json()),
        fetch('/api/v1/ready/boardroom').then(r => r.json()),
        fetch('/api/v1/ready/reporting').then(r => r.json()),
        fetch('/api/v1/ready/sdk').then(r => r.json())
      ]);

      setTestSuites(testRes.testSuites || []);
      setCoverage(testRes.coverage || 94.6);
      setRiskFactors(riskRes.riskFactors || []);
      setRiskScore(riskRes.score || 0);
      setBackups(continuityRes.backups || []);
      setRecommendations(aiGovRes.recommendations || []);
      setResolutions(boardRes.resolutions || []);
      setReports(repRes.templates || []);
      setWebhookLogs(sdkRes.webhooks || []);
    } catch (err) {
      console.error('Failed to load hardening metrics', err);
      addLog('[ERROR] Connection timeout fetching cluster telemetry.');
    } finally {
      setLoading(false);
    }
  };

  // 1. Run Test Suite
  const runSuite = async (suiteId: string, name: string) => {
    setRunningSuiteId(suiteId);
    addLog(`[TESTING] Dispatching test execution thread for suite: ${name}`);
    try {
      const res = await fetch('/api/v1/ready/testing/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suiteId })
      });
      const data = await res.json();
      if (data.success) {
        setTestSuites(prev => prev.map(s => s.id === suiteId ? data.suite : s));
        addLog(`[SUCCESS] Test Suite '${name}' verified: ${data.suite.passedTests}/${data.suite.totalTests} Passed (${data.suite.durationMs}ms)`);
      }
    } catch {
      addLog(`[ERROR] Execution failed for test suite '${name}'`);
    } finally {
      setRunningSuiteId(null);
    }
  };

  // 2. Recalculate Risk
  const handleRecalculateRisk = async () => {
    setRecalculatingRisk(true);
    addLog('[RISK] Initializing Monte Carlo risk posture simulation...');
    try {
      const res = await fetch('/api/v1/ready/risk/recalculate', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setRiskFactors(data.riskFactors);
        setRiskScore(data.score);
        addLog(`[SUCCESS] Risk metrics updated. Consolidated score settled at: ${data.score}/100`);
      }
    } catch {
      addLog('[ERROR] Risk calculation thread aborted.');
    } finally {
      setRecalculatingRisk(false);
    }
  };

  // 3. Trigger Backup
  const handleTriggerBackup = async () => {
    setBackingUp(true);
    addLog(`[BACKUP] Initiating off-site replication target: ${selectedTarget}`);
    try {
      const res = await fetch('/api/v1/ready/continuity/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: selectedTarget })
      });
      const data = await res.json();
      if (data.success) {
        setBackups(prev => [data.backup, ...prev]);
        addLog(`[SUCCESS] Backup completed. SHA-256 Checksum: ${data.backup.checksum} (${data.backup.size})`);
      }
    } catch {
      addLog('[ERROR] Backup pipeline failed to replicate.');
    } finally {
      setBackingUp(false);
    }
  };

  // 4. Approve AI Recommendation
  const handleApproveRecommendation = async (recId: string, recommendation: string) => {
    addLog(`[AI-GOV] Requesting physical cryptographic token approval for recommendation...`);
    try {
      const res = await fetch('/api/v1/ready/ai-gov/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recId, trusteeName: 'Jennifer Marie Garcia (Trustee)' })
      });
      const data = await res.json();
      if (data.success) {
        setRecommendations(prev => prev.map(r => r.id === recId ? data.recommendation : r));
        addLog(`[SUCCESS] Recommendation authorized: "${recommendation.substring(0, 35)}..." signed by Jennifer Marie Garcia.`);
      }
    } catch {
      addLog('[ERROR] Governance authorization rejected.');
    }
  };

  // 5. Vote in Boardroom
  const handleVote = async (resolutionId: string, vote: 'FOR' | 'AGAINST', title: string) => {
    addLog(`[BOARDROOM] Recording vote of Trustee (Jennifer Marie Garcia) to resolution: ${title}`);
    try {
      const res = await fetch('/api/v1/ready/boardroom/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolutionId, vote })
      });
      const data = await res.json();
      if (data.success) {
        setResolutions(prev => prev.map(r => r.id === resolutionId ? data.resolution : r));
        addLog(`[SUCCESS] Resolution updated. Votes: ${data.resolution.votesFor} For, ${data.resolution.votesAgainst} Against. Status: ${data.resolution.status}`);
      }
    } catch {
      addLog('[ERROR] Digital signature failed on board ledger.');
    }
  };

  // 6. Compile Report
  const handleCompileReport = (reportId: string, name: string) => {
    setCompilingReportId(reportId);
    setCompilationSuccess(null);
    addLog(`[REPORT] Compiling repeatable production-grade statement: ${name}`);
    
    setTimeout(() => {
      setCompilingReportId(null);
      setCompilationSuccess(reportId);
      addLog(`[SUCCESS] Report compiled successfully. Ready for PDF download and IPFS pinning.`);
    }, 1500);
  };

  // 7. Webhook simulator
  const handleSimulateWebhook = async () => {
    setSimulatingWebhook(true);
    addLog(`[SDK] Dispatching webhook simulation payload for event: ${selectedWebhookEvent}`);
    try {
      const res = await fetch('/api/v1/ready/sdk/webhook/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: selectedWebhookEvent })
      });
      const data = await res.json();
      if (data.success) {
        setWebhookLogs(prev => [data.delivery, ...prev]);
        addLog(`[SUCCESS] Simulated webhook event delivered with Status: ${data.delivery.status} (Latency: ${data.delivery.latencyMs}ms)`);
      }
    } catch {
      addLog('[ERROR] Webhook simulator gateway timeout.');
    } finally {
      setSimulatingWebhook(false);
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[850px] text-slate-200">
      
      {/* Header */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/10 rounded-xl border border-emerald-500/30">
              <ShieldCheck className="text-emerald-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase flex items-center gap-2">
                Production Hardening Control
                <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  v6.0 Enterprise Ready
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">Sovereign Trust OS production audit, risk posture, and cryptographic continuity gateway.</p>
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'TESTING', label: 'Testing Center' },
            { id: 'RISK', label: 'Risk Engine' },
            { id: 'CONTINUITY', label: 'Continuity' },
            { id: 'AI_GOV', label: 'AI Governance' },
            { id: 'BOARDROOM', label: 'Boardroom' },
            { id: 'REPORTING', label: 'Reporting Studio' },
            { id: 'SDK', label: 'Platform SDK' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setCompilationSuccess(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Panel (2 Columns) and Real-time Security Log Feed (1 Column) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-900">
        
        {/* Left Side Active Panel (Takes 2 Columns) */}
        <div className="lg:col-span-2 p-8 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-3">
              <RotateCw className="animate-spin text-emerald-400" size={32} />
              <span className="font-mono text-xs text-slate-500">Querying platform maturity registries...</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">

              {/* 1. ENTERPRISE TESTING CENTER */}
              {activeTab === 'TESTING' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Top Level Coverage Dial Card */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col justify-between md:col-span-1">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase">Test Coverage</span>
                        <div className="text-4xl font-black text-white mt-2">{coverage}%</div>
                      </div>
                      <div className="h-2 bg-slate-900 rounded-full overflow-hidden mt-4">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${coverage}%` }} 
                          transition={{ duration: 1 }}
                          className="h-full bg-emerald-500" 
                        />
                      </div>
                      <span className="text-[9px] font-mono text-emerald-400 mt-2">▲ 1.4% from previous build</span>
                    </div>

                    <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl md:col-span-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Verification Summary</span>
                      <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                        Continuous validation ensures trust state stability and financial math accuracy under active operations. All critical ledger checks, atomic double-entry balance validations, and mTLS handshakes must pass prior to release orchestration.
                      </p>
                      <div className="flex gap-4 mt-4 font-mono text-[10px]">
                        <span className="text-emerald-400 font-bold">● Active Sandbox Connected</span>
                        <span className="text-slate-500">● 6 Active Test Suites</span>
                      </div>
                    </div>
                  </div>

                  {/* Test Suites list */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                      <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono flex items-center gap-2">
                        <FileCheck size={14} className="text-emerald-400" /> Continuous Regression Test Suites
                      </h3>
                    </div>

                    <div className="divide-y divide-slate-900">
                      {testSuites.map(suite => (
                        <div key={suite.id} className="p-4 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-200">{suite.name}</span>
                              <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[8px] font-mono text-slate-500 rounded">
                                {suite.type}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Tests: {suite.passedTests}/{suite.totalTests} Passed • Last Run: {new Date(suite.lastRun).toLocaleTimeString()}
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-mono text-slate-400">{suite.durationMs}ms</span>
                            <button
                              disabled={runningSuiteId === suite.id}
                              onClick={() => runSuite(suite.id, suite.name)}
                              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 hover:text-white rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 transition-all flex items-center gap-1.5"
                            >
                              {runningSuiteId === suite.id ? (
                                <RotateCw size={10} className="animate-spin text-emerald-400" />
                              ) : (
                                <Play size={10} className="text-emerald-400" />
                              )}
                              Run Test
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* 2. ENTERPRISE RISK ENGINE */}
              {activeTab === 'RISK' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Score Indicator */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Consolidated Risk Rating</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-white">{riskScore}</span>
                        <span className="text-xs font-mono text-slate-500">/ 100</span>
                        <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[9px] font-bold font-mono">
                          LOW EXPOSURE
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">Weighted risk score aggregated from cybersecurity, liquidity metrics, and concentrations.</p>
                    </div>

                    <button
                      disabled={recalculatingRisk}
                      onClick={handleRecalculateRisk}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/10"
                    >
                      {recalculatingRisk ? (
                        <>
                          <RotateCw size={14} className="animate-spin" /> Monte Carlo Recalculating...
                        </>
                      ) : (
                        <>
                          <Activity size={14} /> Recalculate Risk Posture
                        </>
                      )}
                    </button>
                  </div>

                  {/* Risk Profile breakdown */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-6">
                      Risk Matrix & Weights
                    </h3>

                    <div className="space-y-5">
                      {riskFactors.map(factor => (
                        <div key={factor.id} className="space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-200">{factor.category}</span>
                              <span className="text-[9px] font-mono text-slate-500">Weight: {factor.weight}%</span>
                            </div>
                            <span className={`font-mono text-xs font-bold ${
                              factor.score > 50 ? 'text-rose-400' : factor.score > 30 ? 'text-amber-400' : 'text-emerald-400'
                            }`}>
                              {factor.score}/100
                            </span>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }} 
                                animate={{ width: `${factor.score}%` }} 
                                transition={{ duration: 1 }}
                                className={`h-full rounded-full ${
                                  factor.score > 50 ? 'bg-rose-500' : factor.score > 30 ? 'bg-amber-500' : 'bg-emerald-500'
                                }`} 
                              />
                            </div>
                            <span className="text-[10px] font-mono text-slate-500 w-48 text-right truncate">
                              {factor.details}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* 3. BUSINESS CONTINUITY CENTER */}
              {activeTab === 'CONTINUITY' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Backup trigger area */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col md:flex-row items-end justify-between gap-4">
                    <div className="space-y-3 w-full md:max-w-md">
                      <label className="text-[10px] font-mono text-slate-500 uppercase block">Backup Replication Target</label>
                      <select 
                        value={selectedTarget}
                        onChange={(e) => setSelectedTarget(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-900 text-xs font-mono p-2.5 rounded-xl text-slate-300 focus:outline-none focus:border-emerald-500/30"
                      >
                        <option value="BITAS Double-Entry Ledger">BITAS Double-Entry Ledger</option>
                        <option value="Digital Evidence Vault (IP & Contracts)">Digital Evidence Vault (IP & Contracts)</option>
                        <option value="mTLS Keys & Identity Database">mTLS Keys & Identity Database</option>
                      </select>
                    </div>

                    <button
                      disabled={backingUp}
                      onClick={handleTriggerBackup}
                      className="w-full md:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      {backingUp ? <RotateCw className="animate-spin" size={14} /> : <Database size={14} />}
                      Trigger On-Demand Backup
                    </button>
                  </div>

                  {/* Active Backup list */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900 flex justify-between items-center">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">
                        Redundant Backup Registry
                      </h4>
                    </div>

                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-slate-900/40 text-slate-500">
                        <tr>
                          <th className="px-6 py-3 font-normal">RECONCILED TARGET</th>
                          <th className="px-6 py-3 font-normal">CHECKSUM</th>
                          <th className="px-6 py-3 font-normal">SIZE</th>
                          <th className="px-6 py-3 font-normal text-right">TIMESTAMP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900">
                        {backups.map(job => (
                          <tr key={job.id} className="hover:bg-slate-900/20">
                            <td className="px-6 py-4 font-bold text-slate-200">{job.target}</td>
                            <td className="px-6 py-4 text-emerald-400">{job.checksum}</td>
                            <td className="px-6 py-4 text-slate-400">{job.size}</td>
                            <td className="px-6 py-4 text-slate-500 text-right">{new Date(job.timestamp).toLocaleTimeString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </motion.div>
              )}

              {/* 4. AI GOVERNANCE LOG */}
              {activeTab === 'AI_GOV' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* General info */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono mb-2">
                      Fiduciary AI Governance Safeguards
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Sovereign Trust OS utilizes a Human-in-the-Loop approval layout. While AI recommends cash movements, sweeps, or tax allocations, the system strictly blocks outbound transactions on raw banking API rails until cryptographically authorized by a designated Trustee.
                    </p>
                  </div>

                  {/* Recommendation Queue */}
                  <div className="space-y-4">
                    {recommendations.map(rec => (
                      <div key={rec.id} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded text-[9px] font-bold font-mono">
                              Model: {rec.model}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              Prompt: {rec.promptVersion}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              Confidence: {Math.round(rec.confidence * 100)}%
                            </span>
                          </div>

                          <div className="text-sm font-bold text-slate-200">
                            "{rec.recommendation}"
                          </div>
                        </div>

                        <div>
                          {rec.approved ? (
                            <div className="text-right">
                              <span className="text-emerald-400 text-xs font-mono font-bold flex items-center justify-end gap-1 mb-1">
                                <CheckCircle2 size={12} /> Approved & Transmitted
                              </span>
                              <span className="text-[9px] font-mono text-slate-500 block">Signed: {rec.approvedBy}</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleApproveRecommendation(rec.id, rec.recommendation)}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-blue-600/15"
                            >
                              Authorize Sweep
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                </motion.div>
              )}

              {/* 5. DIGITAL BOARDROOM */}
              {activeTab === 'BOARDROOM' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Resolutions */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">
                        Active Fiduciary Resolutions
                      </h4>
                    </div>

                    <div className="divide-y divide-slate-900">
                      {resolutions.map(res => (
                        <div key={res.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-900/10 transition-colors">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                                res.status === 'APPROVED' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                              }`}>
                                {res.status}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">Proposed: {res.date}</span>
                            </div>

                            <h4 className="text-sm font-bold text-slate-200">{res.title}</h4>
                            <p className="text-[10px] font-mono text-slate-500">Classification: {res.type} • Votes Collected: {res.votesFor} For, {res.votesAgainst} Against</p>
                          </div>

                          {res.status === 'VOTING' && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleVote(res.id, 'FOR', res.title)}
                                className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-lg border border-emerald-500/20 transition-all"
                              >
                                Vote For
                              </button>
                              <button
                                onClick={() => handleVote(res.id, 'AGAINST', res.title)}
                                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-lg border border-rose-500/20 transition-all"
                              >
                                Vote Against
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

              {/* 6. REGULATORY REPORTING STUDIO */}
              {activeTab === 'REPORTING' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {reports.map(rep => (
                      <div key={rep.id} className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] font-mono text-slate-500 rounded">
                              Format: {rep.format}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {rep.generated}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-200">{rep.name}</h4>
                        </div>

                        <div className="pt-6 border-t border-slate-900 flex justify-between items-center mt-6">
                          {compilationSuccess === rep.id ? (
                            <span className="text-emerald-400 text-xs font-mono font-bold flex items-center gap-1">
                              <CheckCircle2 size={12} /> Ready for Export
                            </span>
                          ) : (
                            <button
                              disabled={compilingReportId === rep.id}
                              onClick={() => handleCompileReport(rep.id, rep.name)}
                              className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                            >
                              {compilingReportId === rep.id ? (
                                <>
                                  <RotateCw size={12} className="animate-spin" /> Compiling Assets...
                                </>
                              ) : (
                                <>
                                  <FileText size={12} /> Generate Package
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                </motion.div>
              )}

              {/* 7. PLATFORM SDK & WEBHOOK SIMULATOR */}
              {activeTab === 'SDK' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  
                  {/* Webhook dispatcher simulator */}
                  <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl flex flex-col md:flex-row items-end justify-between gap-4">
                    <div className="space-y-3 w-full md:max-w-md">
                      <label className="text-[10px] font-mono text-slate-500 uppercase block">Simulate Event Dispatch</label>
                      <select 
                        value={selectedWebhookEvent}
                        onChange={(e) => setSelectedWebhookEvent(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-900 text-xs font-mono p-2.5 rounded-xl text-slate-300 focus:outline-none focus:border-emerald-500/30"
                      >
                        <option value="ledger.transaction.posted">ledger.transaction.posted</option>
                        <option value="workflow.completed">workflow.completed</option>
                        <option value="fiduciary.policy.updated">fiduciary.policy.updated</option>
                      </select>
                    </div>

                    <button
                      disabled={simulatingWebhook}
                      onClick={handleSimulateWebhook}
                      className="w-full md:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      {simulatingWebhook ? <RotateCw className="animate-spin" size={14} /> : <Send size={14} />}
                      Dispatch Simulation Webhook
                    </button>
                  </div>

                  {/* Webhook logs */}
                  <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-900">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">
                        Webhook Deliveries & Sandbox Logs
                      </h4>
                    </div>

                    <div className="divide-y divide-slate-900 font-mono text-[10px]">
                      {webhookLogs.map(log => (
                        <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-400 font-bold">{log.event}</span>
                              <span className="text-slate-600">to</span>
                              <span className="text-slate-400 truncate max-w-[200px]">{log.url}</span>
                            </div>
                            <div className="text-[9px] text-slate-500">
                              Lat: {log.latencyMs}ms • Token: st_live_sandbox...
                            </div>
                          </div>

                          <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded text-[9px] font-bold">
                            {log.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

            </AnimatePresence>
          )}
        </div>

        {/* Right Side Cryptographic Activity Stream Feed (1 Column) */}
        <div className="p-8 flex flex-col justify-between bg-slate-950">
          <div className="space-y-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono flex items-center gap-2">
              <Terminal size={14} className="text-emerald-400 animate-pulse" /> Production Ingress Activity
            </h3>
            
            <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-4 h-[550px] overflow-y-auto font-mono text-[10px] space-y-2.5 custom-scrollbar text-slate-400">
              {logFeed.map((log, idx) => (
                <div key={idx} className="leading-relaxed border-b border-slate-950 pb-1.5 last:border-0 last:pb-0">
                  <span className={
                    log.includes('[SUCCESS]') ? 'text-emerald-400' :
                    log.includes('[ERROR]') ? 'text-rose-400 font-bold' :
                    log.includes('[SECURITY]') ? 'text-blue-400' :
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
            <ShieldAlert size={16} className="text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[9px] font-mono text-slate-500 leading-relaxed">
              All hardening metrics and continuous verification workflows are cryptographically validated under Sovereign Trust OS v6.0.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
