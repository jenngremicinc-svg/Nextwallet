import React, { useState, useEffect } from 'react';
import { ShieldCheck, Server, AlertCircle, CheckCircle2, Lock, FileText, FileSignature, Loader2, ArrowRight, CheckSquare, Square, Users, Key, Download } from 'lucide-react';
import { workflowService } from '../services/WorkflowService';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';

interface ATOControl {
  id: string;
  name: string;
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'IN_PROGRESS' | 'NOT_APPLICABLE';
  description: string;
}

const CONTROLS: ATOControl[] = [
  { id: 'AC-2', name: 'Account Management', status: 'COMPLIANT', description: 'Manages information system accounts, including establishing, activating, modifying, disabling, and removing accounts.' },
  { id: 'AU-2', name: 'Audit Events', status: 'COMPLIANT', description: 'Determines that the information system is capable of auditing the following events: [Assignment: organization-defined auditable events].' },
  { id: 'SC-8', name: 'Transmission Confidentiality and Integrity', status: 'COMPLIANT', description: 'Protects the confidentiality and integrity of transmitted information.' },
  { id: 'IR-4', name: 'Incident Handling', status: 'IN_PROGRESS', description: 'Implements an incident handling capability for security incidents that includes preparation, detection and analysis, containment, eradication, and recovery.' },
  { id: 'CM-2', name: 'Baseline Configuration', status: 'COMPLIANT', description: 'Develops, documents, and maintains under configuration control, a current baseline configuration of the information system.' },
];

interface ATORequest {
  id: string;
  system: string;
  riskLevel: 'HIGH' | 'MODERATE' | 'LOW';
  status: 'PENDING' | 'AUTHORIZED' | 'REVOKED';
}

interface IR4Incident {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  status: 'DETECTED' | 'ANALYSIS' | 'CONTAINMENT' | 'ERADICATION' | 'RECOVERY' | 'CLOSED';
  time: string;
}

const INITIAL_REQUESTS: ATORequest[] = [
  { id: 'AUTH-7738', system: 'Treasury Core Ledger', riskLevel: 'HIGH', status: 'PENDING' },
  { id: 'AUTH-7739', system: 'Tax Data Gateway', riskLevel: 'HIGH', status: 'PENDING' },
  { id: 'AUTH-7740', system: 'Payment Galaxy Hub', riskLevel: 'MODERATE', status: 'PENDING' },
  { id: 'AUTH-7741', system: 'Fedwire Audit Node', riskLevel: 'HIGH', status: 'PENDING' },
];

const INITIAL_INCIDENTS: IR4Incident[] = [
  { id: 'INC-2026-091', title: 'Unauthorized API Access Attempt - Treasury GL', severity: 'HIGH', status: 'CONTAINMENT', time: '14:22 UTC' },
  { id: 'INC-2026-089', title: 'Suspicious JWT Signature - OAuth Gateway', severity: 'CRITICAL', status: 'ANALYSIS', time: '11:05 UTC' },
  { id: 'INC-2026-085', title: 'Multiple Failed Login Attempts (Service Account)', severity: 'MODERATE', status: 'RECOVERY', time: '09:12 UTC' }
];

export default function CARSAuthorization() {
  const [activeTab, setActiveTab] = useState<'ATO_DASHBOARD' | 'ATO_PIPELINE' | 'IR_4_WORKFLOWS' | 'CARS_INTEGRATION'>('ATO_DASHBOARD');
  const [syncStatus, setSyncStatus] = useState<'IDLE' | 'SYNCING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [atoStatus, setAtoStatus] = useState<'PENDING' | 'AUTHORIZED' | 'REVOKED'>('PENDING');
  const [approvalStatus, setApprovalStatus] = useState<'IDLE' | 'VERIFYING' | 'APPROVING' | 'SUCCESS'>('IDLE');
  
  const [requests, setRequests] = useState<ATORequest[]>(INITIAL_REQUESTS);
  const [incidents, setIncidents] = useState<IR4Incident[]>(INITIAL_INCIDENTS);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<'IDLE' | 'PROCESSING'>('IDLE');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [autoHealId, setAutoHealId] = useState<string | null>(null);

  const getCombinedRisk = () => {
    if (selectedIds.size === 0) return 'NONE';
    const selectedReqs = requests.filter(r => selectedIds.has(r.id));
    if (selectedReqs.some(r => r.riskLevel === 'HIGH')) return 'HIGH';
    if (selectedReqs.some(r => r.riskLevel === 'MODERATE')) return 'MODERATE';
    return 'LOW';
  };

  const handleAutoHeal = (id: string) => {
    setAutoHealId(id);
    setTimeout(() => {
      setIncidents(prev => prev.map(inc => 
        inc.id === id ? { ...inc, status: 'CLOSED' } : inc
      ));
      setAutoHealId(null);
    }, 2500);
  };

  const handleIndividualAction = (id: string, action: 'AUTHORIZE' | 'REVOKE') => {
    setProcessingId(id);
    setTimeout(() => {
      setRequests(prev => prev.map(req => 
        req.id === id ? { ...req, status: action === 'AUTHORIZE' ? 'AUTHORIZED' : 'REVOKED' } : req
      ));
      setProcessingId(null);
    }, 1500);
  };

  const handleAdaureliusIncident = (id: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id !== id) return inc;
      const statuses: IR4Incident['status'][] = ['DETECTED', 'ANALYSIS', 'CONTAINMENT', 'ERADICATION', 'RECOVERY', 'CLOSED'];
      const nextIdx = statuses.indexOf(inc.status) + 1;
      if (nextIdx < statuses.length) {
        return { ...inc, status: statuses[nextIdx] };
      }
      return inc;
    }));
  };

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkAction = async (action: 'AUTHORIZE' | 'REVOKE') => {
    setBulkStatus('PROCESSING');
    
    // Call the workflow service
    await workflowService.executeATORequestBatch(Array.from(selectedIds), action);
    
    setTimeout(() => {
      setRequests(prev => prev.map(req => 
        selectedIds.has(req.id) ? { ...req, status: action === 'AUTHORIZE' ? 'AUTHORIZED' : 'REVOKED' } : req
      ));
      setSelectedIds(new Set());
      setBulkStatus('IDLE');
      setIsBulkMode(false);
    }, 1000);
  };

  const handleDownloadRiskAnalysis = () => {
    if (selectedIds.size === 0) return;
    const doc = new jsPDF();
    const selectedReqs = requests.filter(r => selectedIds.has(r.id));
    
    doc.setFontSize(18);
    doc.text('Consolidated Risk Analysis', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toISOString()}`, 20, 30);
    doc.text(`Total Requests: ${selectedReqs.length}`, 20, 40);
    doc.text(`Combined Risk Profile: ${getCombinedRisk()}`, 20, 50);
    
    doc.text('Selected Systems:', 20, 70);
    
    let yPos = 80;
    selectedReqs.forEach((req, idx) => {
      doc.text(`${idx + 1}. ${req.system} (ID: ${req.id})`, 20, yPos);
      yPos += 10;
      doc.text(`   Risk Level: ${req.riskLevel} | Status: ${req.status}`, 20, yPos);
      yPos += 15;
      
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
    });
    
    doc.save('Consolidated_Risk_Analysis.pdf');
  };

  const handleDownloadSSP = () => {
    const sspContent = `SYSTEM SECURITY PLAN (SSP)
Status: ${atoStatus}
Date: ${new Date().toISOString()}

Controls Satisfied: 321 / 325
Open POA&Ms: 4

This document serves as the official System Security Plan.`;

    const blob = new Blob([sspContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'System_Security_Plan.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCARSSync = () => {
    setSyncStatus('SYNCING');
    setTimeout(() => {
      setSyncStatus('SUCCESS');
      setTimeout(() => setSyncStatus('IDLE'), 3000);
    }, 2000);
  };

  const handleATOApproval = () => {
    setApprovalStatus('VERIFYING');
    setTimeout(() => {
      setApprovalStatus('APPROVING');
      setTimeout(() => {
        setApprovalStatus('SUCCESS');
        setAtoStatus('AUTHORIZED');
        setTimeout(() => setApprovalStatus('IDLE'), 2000);
      }, 2500);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
            ATO & CARS Authorization Matrix
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ml-4 ${
              atoStatus === 'AUTHORIZED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' :
              atoStatus === 'PENDING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
              'bg-rose-500/20 text-rose-400 border border-rose-500/50'
            }`}>
              {atoStatus}
            </span>
          </h2>
          <p className="text-slate-400 font-mono text-sm mt-1">Authority to Operate (ATO) & Central Accounting Reporting System (CARS) Protocol</p>
        </div>
      </div>

      <div className="flex space-x-4 mb-6 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('ATO_DASHBOARD')}
          className={`px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === 'ATO_DASHBOARD' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          ATO Certification
        </button>
        <button
          onClick={() => setActiveTab('ATO_PIPELINE')}
          className={`px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === 'ATO_PIPELINE' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          ATO Pipeline
        </button>
        <button
          onClick={() => setActiveTab('IR_4_WORKFLOWS')}
          className={`px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === 'IR_4_WORKFLOWS' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          IR-4 Workflows
        </button>
        <button
          onClick={() => setActiveTab('CARS_INTEGRATION')}
          className={`px-4 py-2 font-mono text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === 'CARS_INTEGRATION' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          CARS Integration Protocol
        </button>
      </div>

      {activeTab === 'ATO_PIPELINE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Users className="w-5 h-5 text-indigo-400" />
              Pending Authorization Pipeline
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Bulk Processing</span>
              <button 
                onClick={() => {
                  setIsBulkMode(!isBulkMode);
                  if (isBulkMode) setSelectedIds(new Set());
                }}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isBulkMode ? 'bg-emerald-500' : 'bg-slate-700'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isBulkMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {requests.map(req => (
              <div key={req.id} className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex items-center gap-4">
                {isBulkMode && req.status === 'PENDING' && (
                  <button onClick={() => toggleSelection(req.id)} className="text-slate-400 hover:text-white transition-colors">
                    {selectedIds.has(req.id) ? <CheckSquare className="w-5 h-5 text-emerald-400" /> : <Square className="w-5 h-5" />}
                  </button>
                )}
                {isBulkMode && req.status !== 'PENDING' && (
                  <div className="w-5 h-5 opacity-0"></div>
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-200 font-mono text-sm">{req.id}</span>
                      <span className="text-slate-500 ml-2 text-sm">{req.system}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      {req.status === 'PENDING' && !isBulkMode && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleIndividualAction(req.id, 'REVOKE')}
                            disabled={processingId !== null}
                            className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/50 font-bold rounded text-[10px] transition-colors uppercase tracking-wider disabled:opacity-50"
                          >
                            Revoke
                          </button>
                          <button
                            onClick={() => handleIndividualAction(req.id, 'AUTHORIZE')}
                            disabled={processingId !== null}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[10px] transition-colors uppercase tracking-wider disabled:opacity-50 flex items-center gap-1"
                          >
                            {processingId === req.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                            Authorize
                          </button>
                        </div>
                      )}
                      <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${
                        req.status === 'AUTHORIZED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' :
                        req.status === 'PENDING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
                        'bg-rose-500/20 text-rose-400 border border-rose-500/50'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {isBulkMode && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between sticky bottom-0 bg-slate-900/95 backdrop-blur-sm p-4 rounded-xl shadow-[0_-15px_30px_rgba(0,0,0,0.6)] z-10 -mx-4 -mb-4 px-8"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <AnimatePresence mode="popLayout">
                      <motion.span 
                        key={selectedIds.size}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="inline-block"
                      >
                        {selectedIds.size}
                      </motion.span>
                    </AnimatePresence>
                    Request(s) Selected
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-2">
                    Combined Asset Risk Profile:
                    <AnimatePresence mode="popLayout">
                      <motion.span 
                        key={getCombinedRisk()}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className={`px-2 py-0.5 rounded font-black ${
                          getCombinedRisk() === 'HIGH' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50' : 
                          getCombinedRisk() === 'MODERATE' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' : 
                          getCombinedRisk() === 'LOW' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 'text-slate-500'
                        }`}
                      >
                        {getCombinedRisk()}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>
                <div className="flex gap-3">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDownloadRiskAnalysis}
                    disabled={selectedIds.size === 0}
                    className="px-6 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/50 font-bold rounded text-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export PDF
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBulkAction('REVOKE')}
                    disabled={selectedIds.size === 0 || bulkStatus !== 'IDLE'}
                    className="px-6 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/50 font-bold rounded text-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Revoke Selected
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBulkAction('AUTHORIZE')}
                    disabled={selectedIds.size === 0 || bulkStatus !== 'IDLE'}
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {bulkStatus === 'PROCESSING' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                    {bulkStatus === 'PROCESSING' ? 'Processing...' : 'Authorize Selected'}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {activeTab === 'IR_4_WORKFLOWS' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <AlertCircle className="w-5 h-5 text-rose-500" />
              IR-4 Incident Handling Workflows
            </h3>
          </div>

          <div className="space-y-4">
            {incidents.map(inc => (
              <div key={inc.id} className="bg-slate-950 p-5 rounded-lg border border-slate-800">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-slate-200 font-mono text-sm">{inc.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        inc.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50' :
                        inc.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50' :
                        'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                      }`}>
                        {inc.severity}
                      </span>
                    </div>
                    <span className="text-slate-400 text-sm">{inc.title}</span>
                  </div>
                  <span className="text-slate-500 font-mono text-xs">{inc.time}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    {['DETECTED', 'ANALYSIS', 'CONTAINMENT', 'ERADICATION', 'RECOVERY', 'CLOSED'].map((step, idx) => {
                      const isActive = inc.status === step;
                      const isPast = ['DETECTED', 'ANALYSIS', 'CONTAINMENT', 'ERADICATION', 'RECOVERY', 'CLOSED'].indexOf(inc.status) > idx;
                      return (
                        <div key={step} className="flex items-center">
                          <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                            isActive ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50' :
                            isPast ? 'text-slate-500' : 'text-slate-700'
                          }`}>
                            {step}
                          </div>
                          {idx < 5 && (
                            <div className={`w-4 h-px mx-1 ${isPast ? 'bg-slate-600' : 'bg-slate-800'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {inc.status !== 'CLOSED' && (inc.severity === 'CRITICAL' || inc.severity === 'HIGH' || inc.title.toLowerCase().includes('signature') || inc.title.toLowerCase().includes('key')) && (
                      <button 
                        onClick={() => handleAutoHeal(inc.id)}
                        disabled={autoHealId !== null}
                        className={`px-4 py-2 font-bold rounded text-xs transition-colors uppercase tracking-wider flex items-center gap-2 ${
                          autoHealId === inc.id ? 'bg-indigo-600/50 text-indigo-300 border border-indigo-500/50 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {autoHealId === inc.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Key className="w-3 h-3" />}
                        {autoHealId === inc.id ? 'Rotating Keys...' : 'Auto-Heal / Rotate'}
                      </button>
                    )}
                    {inc.status !== 'CLOSED' && (
                      <button 
                        onClick={() => handleAdaureliusIncident(inc.id)}
                        disabled={autoHealId !== null}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded text-xs transition-colors uppercase tracking-wider disabled:opacity-50"
                      >
                        Adaurelius Phase
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'ATO_DASHBOARD' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
                <FileSignature className="w-5 h-5 text-indigo-400" />
                NIST SP 800-53 Control Baseline (FedRAMP High)
              </h3>
              <div className="space-y-3">
                {CONTROLS.map((control) => (
                  <div key={control.id} className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex items-start gap-4">
                    <div className="mt-1">
                      {control.status === 'COMPLIANT' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : control.status === 'IN_PROGRESS' ? (
                        <Loader2 className="w-5 h-5 text-amber-500 animate-spin" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-rose-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200 font-mono">{control.id}: {control.name}</span>
                        <span className={`text-xs font-black uppercase tracking-wider ${
                          control.status === 'COMPLIANT' ? 'text-emerald-500' : 
                          control.status === 'IN_PROGRESS' ? 'text-amber-500' : 'text-rose-500'
                        }`}>
                          {control.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{control.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">ATO Status Summary</h3>
              
              <div className="space-y-4">
                <div className={`p-4 border rounded-lg text-center ${
                  atoStatus === 'AUTHORIZED' ? 'bg-emerald-500/10 border-emerald-500/30' :
                  atoStatus === 'PENDING' ? 'bg-amber-500/10 border-amber-500/30' :
                  'bg-rose-500/10 border-rose-500/30'
                }`}>
                  <span className={`block text-2xl font-black mb-1 ${
                    atoStatus === 'AUTHORIZED' ? 'text-emerald-400' :
                    atoStatus === 'PENDING' ? 'text-amber-400' :
                    'text-rose-400'
                  }`}>
                    {atoStatus === 'AUTHORIZED' ? 'AUTHORIZED' : atoStatus === 'PENDING' ? 'AUTHORIZATION PENDING' : 'ATO REVOKED'}
                  </span>
                  <span className={`text-xs font-mono uppercase tracking-wider ${
                    atoStatus === 'AUTHORIZED' ? 'text-emerald-500/70' :
                    atoStatus === 'PENDING' ? 'text-amber-500/70' :
                    'text-rose-500/70'
                  }`}>
                    {atoStatus === 'AUTHORIZED' ? 'Issued: 2026-05-15 • Expires: 2029-05-15' : 'Awaiting Workflow Approval'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Controls Satisfied</span>
                    <span className="text-xl font-mono text-emerald-400">321 / 325</span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Open POA&Ms</span>
                    <span className="text-xl font-mono text-amber-400">4</span>
                  </div>
                </div>

                {atoStatus !== 'AUTHORIZED' && (
                  <button 
                    onClick={handleATOApproval}
                    disabled={approvalStatus !== 'IDLE'}
                    className={`w-full py-3 rounded-lg text-sm font-bold transition-colors uppercase tracking-wider flex items-center justify-center gap-2 ${
                      approvalStatus === 'IDLE' ? 'bg-indigo-600 hover:bg-indigo-500 text-white' :
                      approvalStatus === 'SUCCESS' ? 'bg-emerald-600 text-white' :
                      'bg-slate-800 text-indigo-400 cursor-not-allowed'
                    }`}
                  >
                    {approvalStatus === 'IDLE' && <><Lock className="w-4 h-4" /> Verify Token & Request ATO</>}
                    {approvalStatus === 'VERIFYING' && <><Loader2 className="w-4 h-4 animate-spin" /> Verifying Token Identity...</>}
                    {approvalStatus === 'APPROVING' && <><Loader2 className="w-4 h-4 animate-spin" /> Workflow Approval...</>}
                    {approvalStatus === 'SUCCESS' && <><CheckCircle2 className="w-4 h-4" /> ATO Granted</>}
                  </button>
                )}

                <button onClick={handleDownloadSSP} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-sm transition-colors uppercase tracking-wider flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" /> Download SSP (System Security Plan)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'CARS_INTEGRATION' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2 uppercase tracking-wider">
                <Server className="w-5 h-5 text-sky-400" />
                CARS Reporting Endpoint
              </h3>
              <p className="text-slate-400 text-sm">
                The Central Accounting Reporting System (CARS) handles the clearance and settlement of U.S. Treasury funds. Ensure TAS/BETC mapping is fully compliant before synchronization.
              </p>
            </div>

            <div className="bg-slate-950 rounded-lg border border-slate-800 p-4 space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-slate-500">Target Endpoint</span>
                <span className="text-emerald-400">https://api.cars.fiscal.treasury.gov/v2/bulk-file</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <span className="text-slate-500">Authentication</span>
                <span className="text-indigo-400">MTLS + Signed JWT (FIPS 140-3)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Last Sync</span>
                <span className="text-slate-300">2026-07-01 19:45:02 UTC</span>
              </div>
            </div>

            <button 
              onClick={handleCARSSync}
              disabled={syncStatus === 'SYNCING'}
              className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 transition-all ${
                syncStatus === 'IDLE' ? 'bg-sky-600 hover:bg-sky-500 text-white' :
                syncStatus === 'SYNCING' ? 'bg-slate-800 text-sky-400 cursor-not-allowed' :
                'bg-emerald-600 text-white'
              }`}
            >
              {syncStatus === 'IDLE' && <><ArrowRight className="w-5 h-5" /> Execute Secure CARS Synchronization</>}
              {syncStatus === 'SYNCING' && <><Loader2 className="w-5 h-5 animate-spin" /> Synchronizing with Fiscal Service...</>}
              {syncStatus === 'SUCCESS' && <><CheckCircle2 className="w-5 h-5" /> Synchronization Complete</>}
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">CARS Protocol Audit Log</h3>
             <div className="space-y-3 font-mono text-xs">
                {[
                  { time: '19:45:02', msg: 'CARS sync finalized. 421 records accepted.', type: 'SUCCESS' },
                  { time: '19:44:58', msg: 'Validating MTLS handshake with api.cars.fiscal.treasury.gov...', type: 'INFO' },
                  { time: '19:44:55', msg: 'Initiating bulk payload generation (XML/C-Type)', type: 'INFO' },
                  { time: '17:30:11', msg: 'WARN: TAS 020 X 1234 000 mapping deprecated, falling back to legacy.', type: 'WARN' },
                  { time: '14:00:05', msg: 'CARS daily reconciliation successful.', type: 'SUCCESS' }
                ].map((log, i) => (
                  <div key={i} className="flex gap-3 items-start border-b border-slate-800/50 pb-2 last:border-0">
                    <span className="text-slate-500 shrink-0">[{log.time}]</span>
                    <span className={`${
                      log.type === 'SUCCESS' ? 'text-emerald-400' :
                      log.type === 'WARN' ? 'text-amber-400' :
                      'text-slate-300'
                    }`}>
                      {log.msg}
                    </span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
