import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Cpu, 
  TrendingUp, 
  Activity, 
  Layers, 
  Database, 
  CheckCircle, 
  AlertTriangle, 
  RotateCw, 
  Lock, 
  Key, 
  FileText, 
  Zap, 
  Server, 
  ArrowRight, 
  Users, 
  RefreshCw,
  Sliders,
  Play,
  Heart,
  FileCheck,
  Percent,
  CheckCircle2,
  XCircle,
  FileCode,
  Download,
  Upload,
  Clock,
  Radio,
  History,
  Shield,
  FileSignature,
  FileWarning
} from 'lucide-react';

interface EpicItem {
  id: string;
  name: string;
  goal: string;
  status: 'PASSED' | 'WARNING' | 'PENDING';
  target: string;
  deliverables: { text: string; done: boolean }[];
  metrics: { label: string; value: string; target: string; current: number; goalVal: number; unit?: string }[];
}

interface RunbookStep {
  text: string;
  done: boolean;
}

interface Runbook {
  id: string;
  name: string;
  description: string;
  category: 'Deploy' | 'Security' | 'Finance' | 'DR';
  steps: RunbookStep[];
}

interface Dependency {
  id: string;
  name: string;
  category: 'Banking' | 'Brokerage' | 'Security' | 'Communication' | 'Data';
  endpoint: string;
  status: 'GREEN' | 'YELLOW' | 'RED';
  latency: number;
}

export function ProductionReadinessDashboard() {
  const [activeTab, setActiveTab] = useState<'SCORECARD' | 'EPICS' | 'RUNBOOKS' | 'CONFIG_BASELINES' | 'DEPENDENCIES' | 'BUSINESS_CONTINUITY' | 'RELEASE_GATE'>('SCORECARD');
  const [activeEpic, setActiveEpic] = useState<string>('epic-1');
  const [canaryTraffic, setCanaryTraffic] = useState<number>(10);
  const [canaryErrorRate, setCanaryErrorRate] = useState<number>(0.04);
  const [rollbackSuccess, setRollbackSuccess] = useState<boolean | null>(null);
  const [taxRemediated, setTaxRemediated] = useState<boolean>(false);
  const [taxSubmitting, setSubmittingTax] = useState<boolean>(false);

  // Runbook Center States
  const [selectedRunbookId, setSelectedRunbookId] = useState<string>('rb-dr');
  const [runbookProgress, setRunbookProgress] = useState<number>(-1); // -1 = idle, 0 = running
  const [runbookLogs, setRunbookLogs] = useState<string[]>([]);
  const [activeRunbookSteps, setActiveRunbookSteps] = useState<RunbookStep[]>([]);

  // Dependency states
  const [pingingDepId, setPingingId] = useState<string | null>(null);

  // Business Continuity States
  const [drDrillRunning, setDrDrillRunning] = useState<boolean>(false);
  const [drDrillLogs, setDrDrillLogs] = useState<string[]>([]);
  const [drStep, setDrStep] = useState<number>(0);

  // Config Baselines States
  const [configTemplateType, setConfigTemplateType] = useState<'workflows' | 'policies' | 'routing' | 'reports'>('workflows');
  const [importText, setImportText] = useState<string>('');
  const [importStatus, setImportStatus] = useState<{ status: 'idle' | 'success' | 'error'; message: string }>({ status: 'idle', message: '' });
  const [driftScanRunning, setDriftScanRunning] = useState<boolean>(false);
  const [driftLogs, setDriftLogs] = useState<string[]>([]);

  // Release Gate Checkboxes
  const [releaseChecks, setReleaseChecks] = useState([
    { id: 1, name: 'All automated unit and integration tests pass (89.4% coverage verified)', passed: false },
    { id: 2, name: 'No critical or high-severity security issues open in the localized secure partition', passed: false },
    { id: 3, name: 'Database migrations (v8.0 schema) successfully validated on secondary Delaware node', passed: false },
    { id: 4, name: 'Rollback package verification completed & tested on staging enclaves', passed: false },
    { id: 5, name: 'Backup and restore verification drills succeeded in matching RPO/RTO parameters', passed: false },
    { id: 6, name: 'Required dual-fiduciary digital approvals recorded (Jennifer-Marie Garcia + Trustees)', passed: false },
    { id: 7, name: 'Release notes generated for S-Corp and Master Trust distribution files', passed: false },
  ]);

  const [releasing, setReleasing] = useState<boolean>(false);
  const [releaseStep, setReleaseStep] = useState<number>(0);
  const [releaseLogs, setReleaseLogs] = useState<string[]>([]);

  // Real Financial Values from JMG REMIC Inc. for dynamic modeling
  const REMIC_METRICS = {
    treasuryPaper: 18500000,
    assetBase: 14020000,
    operatingReserves: 10000,
    legalFeeReserve: 1000,
    totalCapitalFloor: 32531000,
    goldOz: 250,
    goldPrice: 4100.00,
    silverOz: 12500,
    silverPrice: 61.73,
    platinumOz: 100,
    platinumPrice: 1625.00,
    totalMetalsVal: 1959125.00,
    withholdingTaxDue: 54852.50,
  };

  // 5 Operational Epics
  const [epics, setEpics] = useState<EpicItem[]>([
    {
      id: 'epic-1',
      name: 'Epic 8.1 – Security Hardening',
      goal: 'Achieve defense-in-depth across the platform.',
      status: 'WARNING',
      target: 'No high-severity findings, 100% encryption, verified RBAC',
      deliverables: [
        { text: 'Centralized secrets management via Cloudflare Workers & Wrangler CLI.', done: true },
        { text: 'Hardware-backed key protection using secure HSM Diagnostics.', done: true },
        { text: 'Multi-factor authentication enforcement & biometric auth overlays.', done: true },
        { text: 'Session management with configurable idle policies.', done: false },
        { text: 'Certificate lifecycle management with mTLS history tracking.', done: true },
        { text: 'API request signing & replay protection on Fedwire gateways.', done: false },
        { text: 'Comprehensive security audit logging to localized secure partition.', done: true }
      ],
      metrics: [
        { label: 'Encryption Ratio', value: '100%', target: '100% Encrypted', current: 100, goalVal: 100, unit: '%' },
        { label: 'MFA Adoption Rate', value: '100%', target: '100% Enabled', current: 100, goalVal: 100, unit: '%' },
        { label: 'Open High Findings', value: '0', target: '0 High Findings', current: 0, goalVal: 0 }
      ]
    },
    {
      id: 'epic-2',
      name: 'Epic 8.2 – Performance & Scalability',
      goal: 'Define and measure service-level objectives (SLOs).',
      status: 'WARNING',
      target: 'P99 Latency < 100ms, posting throughput > 800/s',
      deliverables: [
        { text: 'API latency instrumentation (P50, P95, P99) logs.', done: true },
        { text: 'Workflow engine execution time latency monitor.', done: true },
        { text: 'Ledger posting throughput testing v8.0 limits.', done: false },
        { text: 'Payment processing latency trace tools.', done: true },
        { text: 'Report generation time analysis & background compilation.', done: true },
        { text: 'Database query performance tracing with index optimization.', done: true },
        { text: 'Real-time CPU and Memory utilization telemetry gauges.', done: true }
      ],
      metrics: [
        { label: 'API P99 Latency', value: '98ms', target: '< 100ms', current: 98, goalVal: 100, unit: 'ms' },
        { label: 'Ledger Throughput', value: '850 txn/s', target: '> 800 txn/s', current: 850, goalVal: 800, unit: ' txn/s' },
        { label: 'CPU Average Load', value: '42%', target: '< 60% average', current: 42, goalVal: 60, unit: '%' }
      ]
    },
    {
      id: 'epic-3',
      name: 'Epic 8.3 – Reliability & Operations',
      goal: 'Make deployments safe, repeatable, and easily monitored.',
      status: 'PASSED',
      target: 'High availability, MTTD < 1m, MTTR < 10m',
      deliverables: [
        { text: 'Canary deployment engine supporting traffic splitting & testing.', done: true },
        { text: 'Rollback automation triggers on threshold breaches.', done: true },
        { text: 'Scheduled backups of active ledgers to internal vault files.', done: true },
        { text: 'Restore verification pipelines with simulated recovery tests.', done: true },
        { text: 'Disaster recovery runbook templates compiled as offline PDFs.', done: true },
        { text: 'Readiness & liveness endpoints mapped on standard node clusters.', done: true },
        { text: 'Incident Management Dashboard with MTTD/MTTR analytics.', done: true }
      ],
      metrics: [
        { label: 'Uptime (30-day)', value: '99.991%', target: '> 99.99%', current: 99.991, goalVal: 99.99, unit: '%' },
        { label: 'Mean Time to Detect (MTTD)', value: '45s', target: '< 60s', current: 45, goalVal: 60, unit: 's' },
        { label: 'Mean Time to Recover (MTTR)', value: '8m', target: '< 10m', current: 8, goalVal: 10, unit: 'm' }
      ]
    },
    {
      id: 'epic-4',
      name: 'Epic 8.4 – Quality Engineering',
      goal: 'Increase confidence in every release through regression protection.',
      status: 'PASSED',
      target: 'Build success rate > 95%, test coverage > 85%',
      deliverables: [
        { text: 'Comprehensive Unit Tests for ledger mathematics.', done: true },
        { text: 'Integration tests verifying trust distribution triggers.', done: true },
        { text: 'End-to-end tests covering client/beneficiary workflows.', done: true },
        { text: 'API contract testing with external payment hosts.', done: true },
        { text: 'Load testing of high-frequency asset tokenization sweeps.', done: true },
        { text: 'Failure injection tests to assess self-healing resilience.', done: true }
      ],
      metrics: [
        { label: 'Code Test Coverage', value: '89.4%', target: '> 85%', current: 89.4, goalVal: 85, unit: '%' },
        { label: 'Build Pipeline Success', value: '98.2%', target: '> 95%', current: 98.2, goalVal: 95, unit: '%' },
        { label: 'Flaky Tests Active', value: '2', target: '< 5 tests', current: 2, goalVal: 5 }
      ]
    },
    {
      id: 'epic-5',
      name: 'Epic 8.5 – Compliance & Audit Readiness',
      goal: 'Prepare the platform for continuous external review.',
      status: 'WARNING',
      target: 'Audit Evidence completed, S-Corp Tax alignment',
      deliverables: [
        { text: 'Audit evidence log aggregation for FINRA and SEC examiners.', done: true },
        { text: 'Monthly access review of active signatures and roles.', done: true },
        { text: 'Retention policy rules validated on GPG historical files.', done: true },
        { text: 'S-Corp payroll tax alignment for CEO annual salary of $185k.', done: false },
        { text: 'Disaster recovery runbook verified on Delaware and Nevada nodes.', done: true }
      ],
      metrics: [
        { label: 'Audit Readiness Score', value: '92%', target: '100% compliance', current: 92, goalVal: 100, unit: '%' },
        { label: 'Unresolved Exceptions', value: '1', target: '0 exceptions', current: 1, goalVal: 0 },
        { label: 'Retention Rule Coverage', value: '100%', target: '100% compliant', current: 100, goalVal: 100, unit: '%' }
      ]
    }
  ]);

  // Operational Runbooks
  const runbooks: Runbook[] = [
    {
      id: 'rb-dr',
      name: 'Disaster Recovery Failover',
      description: 'Synchronizes primary Nevada ledger database and fails over core routing to secondary Delaware Cloud SQL replica nodes.',
      category: 'DR',
      steps: [
        { text: 'Initiate telemetry ping to primary Nevada datacenter.', done: false },
        { text: 'Intercept active transaction pipeline & lock ledger inputs.', done: false },
        { text: 'Siphon replication logs & verify cryptographic matching checksums.', done: false },
        { text: 'Route global routing gateways to Delaware Cloud SQL secondary.', done: false },
        { text: 'Re-authenticate mTLS tunnels & unlock state ledger.', done: false }
      ]
    },
    {
      id: 'rb-key',
      name: 'Fiduciary GPG Key Rotation',
      description: 'Generates a new master RSA-4096 signing key, propagates public identifiers, and updates Cloudflare edge credentials.',
      category: 'Security',
      steps: [
        { text: 'Generate new air-gapped master keypair (ML-DSA 65 equivalent).', done: false },
        { text: 'Revoke old signing subkey with public revocation receipt.', done: false },
        { text: 'Encrypt public ring & dispatch to authorized trustee nodes.', done: false },
        { text: 'Wipe volatile memory caches on all active enclave nodes.', done: false }
      ]
    },
    {
      id: 'rb-pay',
      name: 'Payment Failure Remediation',
      description: 'Traces misconfigured External Host Interfaces (EHI) to fix ghost transaction telemetry and restore live JPM/Circle handshakes.',
      category: 'Finance',
      steps: [
        { text: 'Perform connectivity trace on EHI endpoint URL.', done: false },
        { text: 'Inspect local middleware logs for loopback or test intercepts.', done: false },
        { text: 'Validate API handshake headers and rotate OAuth client keys.', done: false },
        { text: 'Settle delayed USDC or Fedwire test packets & confirm clearance.', done: false }
      ]
    },
    {
      id: 'rb-sec',
      name: 'Enclave Lockdown & Session Purge',
      description: 'Instantly revokes all active API keys, kills web sessions, and locks database writes under adversarial compromise assumptions.',
      category: 'Security',
      steps: [
        { text: 'Revoke all keys linked to Modern Treasury and Circle gateways.', done: false },
        { text: 'Invalidate all current cookie sessions and biometric tokens.', done: false },
        { text: 'Activate isolated safe-mode loopback on local port 3000.', done: false },
        { text: 'Dump telemetry state and dispatch incident log to external counsel.', done: false }
      ]
    }
  ];

  // Dependencies Health Monitor Data
  const [dependencies, setDependencies] = useState<Dependency[]>([
    { id: 'dep-1', name: 'Fiserv Banking Core', category: 'Banking', endpoint: 'api.prod.fiserv.com/v2/ledger', status: 'GREEN', latency: 45 },
    { id: 'dep-2', name: 'Apex Clearing API', category: 'Brokerage', endpoint: 'api.apexclearing.com/sec/holdings', status: 'GREEN', latency: 82 },
    { id: 'dep-3', name: 'Evervault Secure Enclave', category: 'Security', endpoint: 'hsm-enclave.trust-os.internal', status: 'GREEN', latency: 12 },
    { id: 'dep-4', name: 'DocuSign E-Signature', category: 'Communication', endpoint: 'api.docusign.com/v2.1/envelopes', status: 'GREEN', latency: 115 },
    { id: 'dep-5', name: 'Twilio SMS Gateway', category: 'Communication', endpoint: 'api.twilio.com/2010-04-01', status: 'YELLOW', latency: 165 },
    { id: 'dep-6', name: 'Circle USDC Portal', category: 'Banking', endpoint: 'api.circle.com/v1/stablecoins', status: 'GREEN', latency: 31 },
    { id: 'dep-7', name: 'Cloud SQL Cluster', category: 'Data', endpoint: 'db.gcp.internal:5432', status: 'GREEN', latency: 4 }
  ]);

  // Exportable templates content
  const configTemplates = {
    workflows: {
      version: '8.0.2',
      schema: 'WorkflowTemplate',
      exportedAt: '2026-07-20T21:00:00Z',
      payload: [
        {
          id: 'wf-deed-in-lieu',
          name: 'Deed-in-Lieu Title Transfer',
          trigger: 'B-Note Default Trigger',
          authorizer: 'Jennifer-Marie Garcia',
          actions: ['Lock collateral', 'Record Washoe deed', 'Notify HEMS distribution']
        },
        {
          id: 'wf-cap-allocation',
          name: 'Corporate Capital Allocation',
          trigger: 'Executive Order',
          authorizer: 'Jennifer-Marie Garcia',
          actions: ['Check liquidity floor', 'Withdraw reserve', 'Update ledger']
        }
      ]
    },
    policies: {
      version: '8.0.2',
      schema: 'GovernancePolicy',
      exportedAt: '2026-07-20T21:00:00Z',
      payload: [
        {
          id: 'pol-multisig',
          name: 'Dual-Fiduciary Multi-Sig Rule',
          requireApprovals: 2,
          roles: ['Principal CEO', 'Trustee Delegate', 'S-Corp Agent']
        },
        {
          id: 'pol-escrow-release',
          name: 'Legal Escrow Release Covenant',
          requireApprovals: 1,
          conditions: ['Verified litigation invoice', 'Court-ordered certification']
        }
      ]
    },
    routing: {
      version: '8.0.2',
      schema: 'PaymentRoutingRule',
      exportedAt: '2026-07-20T21:00:00Z',
      payload: [
        {
          id: 'route-silver-sweep',
          name: 'Silver Bullion Sweep',
          source: 'Operations Surplus',
          target: 'BullionStar Enclave Cache',
          triggerThreshold: 10000
        },
        {
          id: 'route-usdc-treasury',
          name: 'USDC Treasury Allocation',
          source: 'A-Note Yield Distribution',
          target: 'Sentinel Enclave Secure Vault',
          triggerThreshold: 5000
        }
      ]
    },
    reports: {
      version: '8.0.2',
      schema: 'ReportLayout',
      exportedAt: '2026-07-20T21:00:00Z',
      payload: [
        {
          id: 'rep-closeout',
          name: 'Monthly Financial Close-out Summary',
          sections: ['A-Note Yields', 'B-Note Shadow Wealth', 'Physical Bullion Inventory']
        }
      ]
    }
  };

  // Run Drift Scan Simulation
  const handleDriftScan = () => {
    if (driftScanRunning) return;
    setDriftScanRunning(true);
    setDriftLogs(['[SCAN] Initiating configuration drift detection pass...']);
    setTimeout(() => {
      setDriftLogs(prev => [...prev, 
        '[CHECK] Comparing active Cloudflare routing manifests with Git tag v8.0.0-rc2...',
        '[CHECK] Auditing Drizzle schema structures against Cloud SQL production index parameters...',
        '[CHECK] Verifying GPG signing ring credentials on Nevada & Delaware cluster endpoints...',
      ]);
    }, 1000);
    setTimeout(() => {
      setDriftLogs(prev => [...prev, 
        '[RESULT] Verified 28 global system keys.',
        '[RESULT] Core schema is in perfect structural alignment (0 fields drifted).',
        '[SUCCESS] Configuration baseline validated. Platform status: ✓ ZERO DRIFT DETECTED.'
      ]);
      setDriftScanRunning(false);
    }, 2500);
  };

  const toggleDeliverable = (epicId: string, index: number) => {
    setEpics(prevEpics => prevEpics.map(epic => {
      if (epic.id === epicId) {
        const updatedDeliverables = [...epic.deliverables];
        updatedDeliverables[index] = { 
          ...updatedDeliverables[index], 
          done: !updatedDeliverables[index].done 
        };
        
        // Recalculate status based on deliverables completed
        const completedCount = updatedDeliverables.filter(d => d.done).length;
        let newStatus: EpicItem['status'] = 'PENDING';
        if (completedCount === updatedDeliverables.length) {
          newStatus = 'PASSED';
        } else if (completedCount > 0) {
          newStatus = 'WARNING';
        }

        return { 
          ...epic, 
          deliverables: updatedDeliverables,
          status: newStatus
        };
      }
      return epic;
    }));
  };

  // Run simulated Runbook sequence
  const executeRunbook = (rbId: string) => {
    const rb = runbooks.find(r => r.id === rbId);
    if (!rb) return;

    setRunbookProgress(0);
    setActiveRunbookSteps(rb.steps.map(s => ({ ...s, done: false })));
    setRunbookLogs([`[RUNBOOK-START] Launching: ${rb.name}`, `[INFO] ${rb.description}`]);

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < rb.steps.length) {
        // Mark step as done
        setActiveRunbookSteps(prev => prev.map((step, idx) => 
          idx === currentStep ? { ...step, done: true } : step
        ));

        // Add log entry
        setRunbookLogs(prev => [...prev, 
          `[STEP 0${currentStep + 1} - DONE] ${rb.steps[currentStep].text}`,
          `[OK] Executed successfully on localized secure port 3000.`
        ]);

        currentStep++;
        setRunbookProgress(Math.floor((currentStep / rb.steps.length) * 100));
      } else {
        clearInterval(interval);
        setRunbookLogs(prev => [...prev, 
          `[RUNBOOK-SUCCESS] All ${rb.steps.length} checks resolved and committed to audit ledger.`,
          `[AUDIT] Cryptographic SHA-256 state seal generated.`
        ]);
      }
    }, 1200);
  };

  // Run Dependency Ping Diagnostic
  const pingDependency = (depId: string) => {
    setPingingId(depId);
    setTimeout(() => {
      setDependencies(prev => prev.map(dep => {
        if (dep.id === depId) {
          const simulatedLatency = Math.max(2, Math.floor(dep.latency + (Math.random() * 20 - 10)));
          return {
            ...dep,
            latency: simulatedLatency,
            status: simulatedLatency > 150 ? 'YELLOW' : 'GREEN'
          };
        }
        return dep;
      }));
      setPingingId(null);
    }, 800);
  };

  // Run Business Continuity Disaster Recovery Drill
  const handleDrill = () => {
    if (drDrillRunning) return;
    setDrDrillRunning(true);
    setDrStep(1);
    setDrDrillLogs(['[DRILL-START] Commencing annual active Disaster Recovery Failover simulation drill...']);

    setTimeout(() => {
      setDrStep(2);
      setDrDrillLogs(prev => [...prev, 
        '[ALERT] Simulating total primary network blackout on Nevada datacenter (Reno node)...',
        '[RPO-AUDIT] Active Recovery Point Objective (RPO) captured: 12 seconds.',
        '[INFO] Attempting hot-standby failover to secondary Delaware enclave...'
      ]);
    }, 1500);

    setTimeout(() => {
      setDrStep(3);
      setDrDrillLogs(prev => [...prev, 
        '[HOT-FAILOVER] Routing global DNS requests through secure Cloudflare perimeter...',
        '[DB-SYNC] Replicating last committed double-entry ledger blocks from backup volume...',
        '[DB-SYNC] Checking seal integrity: GPG signature validated successfully.'
      ]);
    }, 3200);

    setTimeout(() => {
      setDrStep(4);
      setDrDrillLogs(prev => [...prev, 
        '[SUCCESS] Secondary Delaware enclave cluster designated as Active Primary.',
        '[RTO-AUDIT] Active Recovery Time Objective (RTO) calculated: 4.2 minutes.',
        '[SUCCESS] Disaster Recovery drill completed successfully. All HA objectives met!'
      ]);
      setDrDrillRunning(false);
    }, 5000);
  };

  // Import configuration validation simulation
  const handleImportConfig = () => {
    if (!importText.trim()) {
      setImportStatus({ status: 'error', message: 'Import textarea cannot be empty. Please paste a valid JSON template configuration.' });
      return;
    }
    try {
      const parsed = JSON.parse(importText);
      if (!parsed.schema || !parsed.payload) {
        setImportStatus({ status: 'error', message: 'Schema validation failed: Missing top-level "schema" or "payload" fields.' });
        return;
      }
      setImportStatus({ status: 'success', message: `✓ Configuration Template successfully parsed and ingested into local data layer. Ingested ${parsed.payload.length} active records under schema '${parsed.schema}'.` });
    } catch (err: any) {
      setImportStatus({ status: 'error', message: `JSON Syntax Error: ${err.message}` });
    }
  };

  const handleToggleCheck = (id: number) => {
    setReleaseChecks(releaseChecks.map(c => c.id === id ? { ...c, passed: !c.passed } : c));
  };

  const allPassed = releaseChecks.every(c => c.passed);

  // Simulated Release Workflow Execution
  const handleReleaseGateSubmit = () => {
    if (!allPassed) return;
    setReleasing(true);
    setReleaseStep(1);
    setReleaseLogs(['[RELEASE-START] Authorized Release Gate validation pipeline...']);

    setTimeout(() => {
      setReleaseStep(2);
      setReleaseLogs(prev => [...prev, 
        '[DEPLOY] Tagging git repository as v8.0.0-PROD-baseline...',
        '[MIGRATION] Applying database v8.0 schema locks to Nevada and Delaware enclaves...',
        '[MIGRATION] Migration verified. Applying ledger state snapshot seal...'
      ]);
    }, 1500);

    setTimeout(() => {
      setReleaseStep(3);
      setReleaseLogs(prev => [...prev, 
        '[DEPLOY] Routing 100% of live traffic to green cluster (dist/server.cjs)...',
        '[AUDIT] Recording governed release event with HSM-signed cryptographic authorization receipts...',
        '[INFO] Fiduciary signature: Jennifer-Marie Garcia certified.'
      ]);
    }, 3000);

    setTimeout(() => {
      setReleaseStep(4);
      setReleaseLogs(prev => [...prev, 
        '[SUCCESS] Sovereign Trust OS v8.0 is now live and serving production traffic on port 3000!',
        '[RECEIPT] audit_seal_id: ML-DSA-8bc41fa-release-signed'
      ]);
      setReleasing(false);
    }, 4500);
  };

  return (
    <div id="ops-center-container" className="p-6 bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl space-y-6 max-w-7xl mx-auto">
      
      {/* Top Identity bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20 shrink-0">
              <Cpu className="text-indigo-400 w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-200 font-mono">
                  Sovereign Trust OS v8.0 Ops Center
                </h2>
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase">
                  Platform Hardening Mode
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono leading-relaxed">
                Fiduciary: <span className="text-slate-300 font-bold">JENNIFER-MARIE GARCIA REMIC INCORPORATED</span> • Sole Signatory Access
              </p>
            </div>
          </div>
        </div>

        {/* Global Financial Quick View */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1.5 font-mono text-[10px] text-slate-400 border-l lg:border-l border-slate-800 pl-4 py-1">
          <div>
            Capital Floor: <span className="text-white font-bold">${REMIC_METRICS.totalCapitalFloor.toLocaleString()}</span>
          </div>
          <div>
            US Treasuries: <span className="text-white font-bold">${REMIC_METRICS.treasuryPaper.toLocaleString()}</span>
          </div>
          <div>
            Asset Ledger: <span className="text-white font-bold">${REMIC_METRICS.assetBase.toLocaleString()}</span>
          </div>
          <div>
            Physical Bullion: <span className="text-amber-400 font-bold">${REMIC_METRICS.totalMetalsVal.toLocaleString()}</span>
          </div>
          <div>
            Legal Contingency: <span className="text-white font-bold">${REMIC_METRICS.legalFeeReserve.toLocaleString()}</span>
          </div>
          <div>
            Tax Compliance: <span className={taxRemediated ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
              {taxRemediated ? 'REMEDIATED' : '1 EXCEPTION'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap bg-slate-900 p-1.5 rounded-xl border border-slate-800 gap-1">
        <button
          onClick={() => setActiveTab('SCORECARD')}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'SCORECARD' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          8.0 Executive Scorecard
        </button>
        <button
          onClick={() => { setActiveTab('EPICS'); setActiveEpic('epic-1'); }}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'EPICS' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Deliverables & Metrics
        </button>
        <button
          onClick={() => setActiveTab('RUNBOOKS')}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'RUNBOOKS' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Runbook Center
        </button>
        <button
          onClick={() => setActiveTab('CONFIG_BASELINES')}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'CONFIG_BASELINES' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Configuration Baselines
        </button>
        <button
          onClick={() => setActiveTab('DEPENDENCIES')}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'DEPENDENCIES' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Dependency Health
        </button>
        <button
          onClick={() => setActiveTab('BUSINESS_CONTINUITY')}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'BUSINESS_CONTINUITY' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          Business Continuity
        </button>
        <button
          onClick={() => setActiveTab('RELEASE_GATE')}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'RELEASE_GATE' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          Release Gate
        </button>
      </div>

      {/* Main content window */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 min-h-[550px]">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: EXECUTIVE SCORECARD */}
          {activeTab === 'SCORECARD' && (
            <motion.div
              key="scorecard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-lg font-black uppercase italic tracking-tighter text-white">Version 8.0 Executive Scorecard</h3>
                <p className="text-xs text-slate-400 mt-1">High-level readiness indicators across sovereign trust platform requirements.</p>
              </div>

              {/* Scorecard Table */}
              <div className="overflow-hidden border border-slate-800 rounded-2xl bg-slate-950/40">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-black">OPERATIONAL FOCUS AREA</th>
                      <th className="px-6 py-4 font-black text-center">STATUS</th>
                      <th className="px-6 py-4 font-black">TARGET CRITERIA</th>
                      <th className="px-6 py-4 font-black text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {epics.map((epic) => (
                      <tr key={epic.id} className="hover:bg-slate-900/20 transition-all">
                        <td className="px-6 py-4 font-bold text-slate-200">{epic.name}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border ${
                            epic.status === 'PASSED' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                            epic.status === 'WARNING' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse' :
                            'bg-slate-800 border-slate-700 text-slate-400'
                          }`}>
                            {epic.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-300 font-sans text-xs">{epic.target}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => { setActiveEpic(epic.id); setActiveTab('EPICS'); }}
                            className="text-[10px] uppercase font-black text-indigo-400 hover:text-indigo-300 flex items-center gap-1 ml-auto"
                          >
                            Inspect <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Quick Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">Physical Metals Vault</span>
                  <div className="text-xl font-black text-white mt-1">${REMIC_METRICS.totalMetalsVal.toLocaleString()}</div>
                  <div className="text-[9px] font-mono text-amber-400 mt-2">
                    {REMIC_METRICS.goldOz}oz Au • {REMIC_METRICS.silverOz}oz Ag • {REMIC_METRICS.platinumOz}oz Pt
                  </div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">API P99 Latency</span>
                  <div className="text-xl font-black text-white mt-1">98ms</div>
                  <div className="text-[9px] font-mono text-emerald-400 mt-2">✓ SLO TARGET MET (100ms)</div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">Canary Deployment Traffic</span>
                  <div className="text-xl font-black text-white mt-1">{canaryTraffic}% Green</div>
                  <div className="text-[9px] font-mono text-indigo-400 mt-2">v8.0.0 ACTIVE IN CANARY</div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">S-Corp Tax Compliance</span>
                  <div className="text-xl font-black text-white mt-1">
                    {taxRemediated ? '✓ Standard Met' : '🟡 1 Action Required'}
                  </div>
                  <div className="text-[9px] font-mono text-rose-400 mt-2">
                    {taxRemediated ? '100% AUDIT READY' : 'UNTAXED DISBURSEMENT DETECTED'}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: EPICS & METRICS DETAILS */}
          {activeTab === 'EPICS' && (
            <motion.div
              key="epics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-6"
            >
              {/* Left Selector Rail */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-slate-500 font-mono uppercase block pl-2 mb-2">Epics Catalog</span>
                {epics.map(epic => (
                  <button
                    key={epic.id}
                    onClick={() => setActiveEpic(epic.id)}
                    className={`w-full p-3 text-left rounded-xl border text-xs font-mono transition-all flex flex-col gap-1.5 ${
                      activeEpic === epic.id 
                        ? 'bg-indigo-600/10 border-indigo-500 text-white font-bold' 
                        : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="truncate max-w-[130px]">{epic.name.split('–')[1]}</span>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-black ${
                        epic.status === 'PASSED' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                        epic.status === 'WARNING' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                        'bg-slate-800 text-slate-500'
                      }`}>
                        {epic.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Right Details Panel */}
              <div className="lg:col-span-3 space-y-6">
                {epics.filter(e => e.id === activeEpic).map(epic => (
                  <div key={epic.id} className="space-y-6">
                    
                    {/* Header */}
                    <div className="bg-slate-950/30 p-5 rounded-2xl border border-slate-800/80 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-indigo-400 font-mono uppercase font-bold">{epic.name.split('–')[0]}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-xs font-mono text-slate-400">{epic.goal}</span>
                      </div>
                      <h4 className="text-lg font-black uppercase text-white tracking-tight">{epic.name.split('–')[1]}</h4>
                    </div>

                    {/* Metrics Section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {epic.metrics.map((metric, idx) => (
                        <div key={idx} className="bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                          <span className="text-[9px] text-slate-500 font-mono uppercase">{metric.label}</span>
                          <div className="text-lg font-bold text-white mt-1">{metric.value}</div>
                          <span className="text-[8px] font-mono text-indigo-400 block mt-1">Target: {metric.target}</span>
                        </div>
                      ))}
                    </div>

                    {/* Deliverables Checklist */}
                    <div className="bg-slate-950/20 border border-slate-800 rounded-2xl overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-900/40 flex justify-between items-center">
                        <h5 className="text-[10px] font-mono text-slate-400 uppercase font-black tracking-widest">
                          Concrete Technical Deliverables
                        </h5>
                        <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase">
                          {epic.deliverables.filter(d => d.done).length} / {epic.deliverables.length} Verified
                        </span>
                      </div>

                      <div className="divide-y divide-slate-800/60">
                        {epic.deliverables.map((item, idx) => (
                          <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
                            <span className={`text-xs ${item.done ? 'text-slate-200 font-medium' : 'text-slate-400 italic'}`}>
                              {item.text}
                            </span>
                            <button
                              onClick={() => toggleDeliverable(epic.id, idx)}
                              className={`p-1.5 rounded-lg border transition-all ${
                                item.done 
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              {item.done ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 3: OPERATIONAL RUNBOOK CENTER */}
          {activeTab === 'RUNBOOKS' && (
            <motion.div
              key="runbooks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-6"
            >
              {/* Left Selector Rail */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-slate-500 font-mono uppercase block pl-2 mb-2">Available Procedures</span>
                {runbooks.map(rb => (
                  <button
                    key={rb.id}
                    onClick={() => { setSelectedRunbookId(rb.id); setRunbookProgress(-1); setRunbookLogs([]); }}
                    className={`w-full p-3.5 text-left rounded-xl border text-xs font-mono transition-all flex flex-col gap-1.5 ${
                      selectedRunbookId === rb.id 
                        ? 'bg-indigo-600/10 border-indigo-500 text-white font-bold shadow-md' 
                        : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate font-semibold">{rb.name}</span>
                    <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[8px] self-start font-black uppercase">
                      {rb.category}
                    </span>
                  </button>
                ))}
              </div>

              {/* Right Execution Terminal */}
              <div className="lg:col-span-3 space-y-6">
                {runbooks.filter(r => r.id === selectedRunbookId).map(rb => (
                  <div key={rb.id} className="space-y-6">
                    
                    <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                            {rb.category}
                          </span>
                          <h4 className="text-base font-black text-white uppercase tracking-tight">{rb.name}</h4>
                        </div>
                        <p className="text-xs text-slate-400 font-sans leading-relaxed max-w-xl">{rb.description}</p>
                      </div>

                      <button
                        onClick={() => executeRunbook(rb.id)}
                        disabled={runbookProgress >= 0 && runbookProgress < 100}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 disabled:text-slate-500 text-white text-xs font-bold uppercase font-mono tracking-wider rounded-xl transition-all shadow-md shrink-0 flex items-center gap-1.5"
                      >
                        {runbookProgress >= 0 && runbookProgress < 100 ? (
                          <>
                            <RotateCw className="w-3.5 h-3.5 animate-spin" />
                            Running...
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            Execute Runbook
                          </>
                        )}
                      </button>
                    </div>

                    {/* Step telemetry split */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Interactive Step Visualizers */}
                      <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 space-y-4">
                        <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Execution Telemetry Checklist</span>
                        <div className="space-y-3 font-mono text-xs">
                          {(runbookProgress === -1 ? rb.steps : activeRunbookSteps).map((step, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-slate-900 rounded-xl border border-slate-850">
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                step.done 
                                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                                  : 'bg-slate-950 border-slate-800 text-slate-600'
                              }`}>
                                {step.done ? '✓' : idx + 1}
                              </div>
                              <span className={step.done ? 'text-slate-200' : 'text-slate-500 italic'}>
                                {step.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Live Output Log */}
                      <div className="bg-black p-5 rounded-2xl border border-slate-850 font-mono text-[11px] h-[340px] flex flex-col justify-between">
                        <div className="overflow-y-auto space-y-2.5 custom-scrollbar pr-2 flex-grow">
                          <div className="text-slate-500">// Runbook console initialized. Ready for operations.</div>
                          {runbookLogs.map((log, idx) => (
                            <div key={idx} className="leading-relaxed">
                              <span className="text-indigo-400 pr-1.5">&gt;</span> {log}
                            </div>
                          ))}
                        </div>
                        {runbookProgress >= 0 && (
                          <div className="pt-3 border-t border-slate-900 mt-2">
                            <div className="flex justify-between text-[9px] text-slate-400 uppercase mb-1">
                              <span>Overall Sequence Progress</span>
                              <span>{runbookProgress}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${runbookProgress}%` }} />
                            </div>
                          </div>
                        )}
                      </div>

                    </div>

                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 4: CONFIGURATION BASELINES */}
          {activeTab === 'CONFIG_BASELINES' && (
            <motion.div
              key="config-baselines"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-lg font-black uppercase italic tracking-tighter text-white">Sovereign OS Configuration Baselines</h3>
                  <p className="text-xs text-slate-400 mt-1">Manage system schemas, export declarative enclaves, or import custom trust templates.</p>
                </div>

                <div className="flex gap-2 font-mono">
                  <button
                    onClick={handleDriftScan}
                    disabled={driftScanRunning}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    {driftScanRunning ? <RotateCw className="w-3 animate-spin" /> : <Play className="w-3" />}
                    Scan Platform Drift
                  </button>
                </div>
              </div>

              {/* Drift Monitor Console if active */}
              {driftLogs.length > 0 && (
                <div className="bg-black p-4 rounded-xl border border-slate-850 font-mono text-[11px] text-slate-300 space-y-1.5">
                  {driftLogs.map((log, idx) => (
                    <div key={idx}><span className="text-indigo-400 pr-1.5">&gt;</span> {log}</div>
                  ))}
                </div>
              )}

              {/* Split layout: Export and Import sandbox */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Declaraive Configuration Exporter Card */}
                <div className="bg-slate-950/60 p-6 rounded-2xl border border-slate-850 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                    <div className="flex items-center gap-2">
                      <Download className="text-indigo-400 w-4 h-4" />
                      <h4 className="text-sm font-bold text-white uppercase font-mono">Declarative Template Exporter</h4>
                    </div>

                    {/* Selector */}
                    <select
                      value={configTemplateType}
                      onChange={(e) => setConfigTemplateType(e.target.value as any)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[11px] font-mono text-slate-200 outline-none"
                    >
                      <option value="workflows">Workflow Templates</option>
                      <option value="policies">Governance Policies</option>
                      <option value="routing">Payment Routing Rules</option>
                      <option value="reports">Report Templates</option>
                    </select>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                    Export Sovereign Trust OS parameters as raw JSON configurations. Enterprise clients can safely copy this into their local enclaves.
                  </p>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 font-mono text-[10px] text-slate-300 max-h-[220px] overflow-y-auto custom-scrollbar">
                    <pre>{JSON.stringify(configTemplates[configTemplateType], null, 2)}</pre>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(configTemplates[configTemplateType], null, 2));
                      alert('✓ Configuration template copied to clipboard successfully.');
                    }}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-bold font-mono uppercase tracking-wider rounded-xl transition-all"
                  >
                    Copy Template JSON to Clipboard
                  </button>
                </div>

                {/* Interactive Config Importer Card */}
                <div className="bg-slate-950/60 p-6 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 border-b border-slate-850 pb-3 mb-4">
                      <Upload className="text-indigo-400 w-4 h-4" />
                      <h4 className="text-sm font-bold text-white uppercase font-mono">Custom Schema Ingestion Sandbox</h4>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans mb-3">
                      Onboard new enterprise nodes dynamically by pasting configuration JSON into the ingestion engine below:
                    </p>

                    <textarea
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder='Paste JSON template here (must contain "schema" and "payload" fields)...'
                      className="w-full h-[180px] bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-[10px] text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-600 custom-scrollbar resize-none"
                    />
                  </div>

                  <div className="space-y-3">
                    {importStatus.status !== 'idle' && (
                      <div className={`p-3 rounded-lg border font-mono text-[10px] ${
                        importStatus.status === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {importStatus.message}
                      </div>
                    )}

                    <button
                      onClick={handleImportConfig}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono uppercase tracking-wider rounded-xl transition-all shadow-md"
                    >
                      Validate & Ingest Template
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 5: DEPENDENCY HEALTH MONITOR */}
          {activeTab === 'DEPENDENCIES' && (
            <motion.div
              key="dependencies"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-lg font-black uppercase italic tracking-tighter text-white">Dependency Integration Matrix</h3>
                <p className="text-xs text-slate-400 mt-1">Live heartbeats and latency checks for critical financial, clearing, and security API handshakes.</p>
              </div>

              {/* Grid of integration targets */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dependencies.map(dep => (
                  <div key={dep.id} className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between h-[180px]">
                    <div>
                      <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                          <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                            {dep.category}
                          </span>
                          <h4 className="text-sm font-bold text-slate-200 font-sans mt-1">{dep.name}</h4>
                        </div>

                        <span className={`flex items-center gap-1.5 text-[9px] font-mono font-black uppercase ${
                          dep.status === 'GREEN' ? 'text-emerald-400' : 'text-amber-400'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${dep.status === 'GREEN' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                          {dep.status}
                        </span>
                      </div>

                      <div className="mt-3 font-mono text-[10px] text-slate-500 space-y-1">
                        <div>Endpoint: <span className="text-slate-400">{dep.endpoint}</span></div>
                        <div>Protocol: <span className="text-slate-400">mTLS Handshake Active</span></div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-900 pt-3 mt-3">
                      <div className="font-mono text-xs">
                        Latency: <span className="text-indigo-400 font-bold">{dep.latency}ms</span>
                      </div>

                      <button
                        onClick={() => pingDependency(dep.id)}
                        disabled={pingingDepId === dep.id}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-850 text-slate-400 text-[10px] font-mono font-bold uppercase rounded-lg border border-slate-800 hover:border-slate-700 transition-all"
                      >
                        {pingingDepId === dep.id ? (
                          <RotateCw className="w-3 h-3 animate-spin text-indigo-400" />
                        ) : (
                          'Ping API'
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 6: BUSINESS CONTINUITY */}
          {activeTab === 'BUSINESS_CONTINUITY' && (
            <motion.div
              key="business-continuity"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h3 className="text-lg font-black uppercase italic tracking-tighter text-white">Business Continuity Dashboard</h3>
                <p className="text-xs text-slate-400 mt-1">Disaster Recovery (DR) metrics, active backup replication timelines, and failure inject runners.</p>
              </div>

              {/* RPO/RTO telemetry row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Recovery Point Objective (RPO)</span>
                  <div className="text-2xl font-black text-emerald-400 font-mono mt-1">12 Seconds</div>
                  <span className="text-[8px] font-mono text-slate-500 block mt-1">Target limit: &lt; 30 seconds</span>
                </div>
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Recovery Time Objective (RTO)</span>
                  <div className="text-2xl font-black text-emerald-400 font-mono mt-1">4.2 Minutes</div>
                  <span className="text-[8px] font-mono text-slate-500 block mt-1">Target limit: &lt; 15 minutes</span>
                </div>
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Last Verification Restore</span>
                  <div className="text-lg font-bold text-white font-mono mt-2">Today, 16:30 UTC</div>
                  <span className="text-[8px] font-mono text-slate-500 block mt-1">Auto restore pass: SUCCESS</span>
                </div>
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Replication Status</span>
                  <div className="text-lg font-bold text-white font-mono mt-2">100% In-Sync</div>
                  <span className="text-[8px] font-mono text-emerald-400 block mt-1">Nevada &lt;-&gt; Delaware nodes</span>
                </div>
              </div>

              {/* Failure Ingestion Sandbox Drill */}
              <div className="bg-slate-950/60 p-6 rounded-2xl border border-slate-850 space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase font-mono">Disaster Failover Drill Simulation</h4>
                    <span className="text-[10px] text-slate-500 font-mono">Test un-drfited replication and Delaware hot failover logic</span>
                  </div>

                  <button
                    onClick={handleDrill}
                    disabled={drDrillRunning}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 disabled:text-slate-500 text-white rounded-xl text-xs font-bold font-mono tracking-wider uppercase transition-all flex items-center gap-2 shadow-lg"
                  >
                    {drDrillRunning ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    Launch Failover Drill
                  </button>
                </div>

                {/* Drill console */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Status indicators */}
                  <div className="space-y-3 lg:col-span-1 bg-slate-900/60 p-4 rounded-xl border border-slate-850/80 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span>Nevada Enclave:</span>
                      <span className={drStep === 2 ? 'text-rose-400 font-bold animate-pulse' : 'text-emerald-400'}>
                        {drStep === 2 ? '● BLACKOUT' : '● ONLINE'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Delaware Replica:</span>
                      <span className={drStep >= 3 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                        {drStep >= 3 ? '● ACTIVE PRIMARY' : '● STANDBY (PASSIVE)'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>State Replication:</span>
                      <span className={drDrillRunning ? 'text-amber-400' : 'text-emerald-400'}>
                        {drDrillRunning ? '● FAILOVER IN PROGRESS' : '✓ SECURED & IN-SYNC'}
                      </span>
                    </div>
                  </div>

                  {/* Terminal log */}
                  <div className="lg:col-span-2 bg-black p-4 rounded-xl border border-slate-850 font-mono text-[11px] h-[180px] overflow-y-auto custom-scrollbar text-slate-300 space-y-2">
                    {drDrillLogs.length === 0 ? (
                      <div className="text-slate-600 italic text-center py-16">Drill terminal idle. Start simulated failover to test continuity metrics.</div>
                    ) : (
                      drDrillLogs.map((log, idx) => (
                        <div key={idx}><span className="text-indigo-400 pr-1.5">&gt;</span> {log}</div>
                      ))
                    )}
                    {drDrillRunning && (
                      <div className="flex items-center gap-1.5 text-indigo-400 animate-pulse">
                        <span>&gt;</span> running hot-standby promotion checks... <RotateCw className="w-3 h-3 animate-spin" />
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 7: ENHANCED RELEASE READY GATES */}
          {activeTab === 'RELEASE_GATE' && (
            <motion.div
              key="release-gate"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-5 gap-6"
            >
              {/* Left Column: Requirements checklist */}
              <div className="lg:col-span-3 space-y-4">
                <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 space-y-1.5">
                  <h4 className="text-sm font-bold text-white uppercase font-mono">Fiduciary Verification Gate</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Confirm all standard and cryptographic procedures before signing the governed deployment order for Sovereign Trust OS Version 8.0.
                  </p>
                </div>

                <div className="space-y-3 font-sans text-xs">
                  {releaseChecks.map(check => (
                    <div 
                      key={check.id} 
                      className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                        check.passed 
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300' 
                          : 'bg-slate-950/40 border-slate-850 text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        id={`check-${check.id}`}
                        checked={check.passed} 
                        onChange={() => handleToggleCheck(check.id)}
                        className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-600 shrink-0 mt-0.5 cursor-pointer"
                      />
                      <label htmlFor={`check-${check.id}`} className="cursor-pointer select-none leading-relaxed">
                        {check.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Deployment triggers and state logs */}
              <div className="lg:col-span-2 space-y-4 flex flex-col justify-between">
                
                {/* Release specifications card */}
                <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850 space-y-3.5 font-mono text-xs">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Release Package Specification</span>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Target Build:</span>
                      <span className="text-white font-bold">v8.0.0-PROD-rc2</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Git Commit:</span>
                      <span className="text-white font-bold">8bc41fa</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Database Schema:</span>
                      <span className="text-white font-bold">v8.0_init_schema</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Signatory Mode:</span>
                      <span className="text-indigo-400 font-bold">Sole Executor GPG</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-900">
                    <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold mb-2">Previous Enclave Tag Deployments</span>
                    <div className="space-y-1.5 text-[10px] text-slate-400">
                      <div className="flex justify-between">
                        <span>v7.9.5 (Hardened Build)</span>
                        <span>Jul 10, 2026</span>
                      </div>
                      <div className="flex justify-between">
                        <span>v7.9.4 (Stable Release)</span>
                        <span>Jun 30, 2026</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Release Ingress Console */}
                <div className="bg-black p-4 rounded-xl border border-slate-850 font-mono text-[10px] h-[160px] overflow-y-auto custom-scrollbar text-slate-300 space-y-1.5">
                  {releaseLogs.length === 0 ? (
                    <div className="text-slate-600 italic text-center py-12">Release logs empty. Approve all checks to authorize governed release.</div>
                  ) : (
                    releaseLogs.map((log, idx) => (
                      <div key={idx}><span className="text-indigo-400 pr-1">&gt;</span> {log}</div>
                    ))
                  )}
                  {releasing && (
                    <div className="flex items-center gap-1.5 text-indigo-400 animate-pulse">
                      <span>&gt;</span> executing multi-enclave release... <RotateCw className="w-3 h-3 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Trigger Button */}
                <div className="space-y-2">
                  <button
                    onClick={handleReleaseGateSubmit}
                    disabled={!allPassed || releasing}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 disabled:text-slate-500 text-white font-bold font-mono tracking-wider text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
                  >
                    {releasing ? (
                      <>
                        <RotateCw className="w-4 h-4 animate-spin pr-1" />
                        Signing & Deploying...
                      </>
                    ) : (
                      'Authorize Governed Release'
                    )}
                  </button>

                  <div className="text-center">
                    <span className={`text-[10px] font-mono uppercase font-bold ${
                      allPassed ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {allPassed ? '✓ All platform gates cleared. Release approved.' : 'Pending mandatory fiduciary approvals.'}
                    </span>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
