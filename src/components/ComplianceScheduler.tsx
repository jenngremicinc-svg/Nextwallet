import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, Clock, Play, Plus, Trash2, CheckCircle2, 
  AlertCircle, RefreshCw, Sparkles, Send, ShieldAlert, ArrowRight, 
  Check, ListTodo, FileText, ChevronLeft, ChevronRight, FastForward, PlayCircle
} from 'lucide-react';
import { workflowService } from '../services/WorkflowService';

// Interfaces matching those in FilingConsole and WorkflowService
export interface ScheduledJob {
  id: string;
  name: string;
  type: 'form1099sa' | 'form1099s' | 'form1099r' | 'form1099patr' | 'form1099q' | 'form1099oid' | 'form1099misc' | 'form1096' | 'nexusreconciliation';
  protocol: 'TFX' | 'TAS' | 'FAST' | 'RECON' | 'K1' | 'F8038' | 'F8912' | 'F7203';
  targetDate: string; // YYYY-MM-DD
  targetTime: string; // HH:MM
  frequency: 'Once' | 'Weekly' | 'Monthly' | 'Annually' | 'Continuous';
  status: 'PENDING' | 'EXECUTED' | 'FAILED' | 'MUTED';
  recipients: number;
  value: number;
  lastRun: string | null;
}

interface ComplianceSchedulerProps {
  onFilingTriggered?: () => void;
  onTrigger?: (type: string) => Promise<any>;
  logs?: any[];
  addToast?: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function ComplianceScheduler({ onFilingTriggered, onTrigger, logs, addToast }: ComplianceSchedulerProps) {
  // Current simulated date starts at July 3, 2026 (as per metadata)
  const [simulatedDate, setSimulatedDate] = useState<Date>(new Date(2026, 6, 3)); // July is index 6
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('2026-07-03');
  
  // State for scheduler logs
  const [schedulerLogs, setSchedulerLogs] = useState<Array<{ time: string; msg: string; type: 'info' | 'success' | 'warn' }>>([
    { time: '22:45:00', msg: 'System: Compliance Scheduler daemon initialized.', type: 'info' },
    { time: '22:45:01', msg: 'System: Loaded 9 active regulatory schedule hooks.', type: 'info' },
  ]);

  // Load jobs from localStorage or fallback to default schedules
  const [jobs, setJobs] = useState<ScheduledJob[]>(() => {
    const saved = localStorage.getItem('compliance_scheduled_jobs_v2');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    
    // Default institutional schedules matching user tax documents
    return [
      {
        id: 'SCHED-1099SA',
        name: 'Form 1099-SA HSA Distributions',
        type: 'form1099sa',
        protocol: 'TAS',
        targetDate: '2026-07-15',
        targetTime: '09:00',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 12,
        value: 142500.00,
        lastRun: null
      },
      {
        id: 'SCHED-1099S',
        name: 'Form 1099-S Real Estate proceeds',
        type: 'form1099s',
        protocol: 'FAST',
        targetDate: '2026-07-03', // Matches today!
        targetTime: '14:00',
        frequency: 'Once',
        status: 'PENDING',
        recipients: 3,
        value: 1850000.00,
        lastRun: null
      },
      {
        id: 'SCHED-1099R',
        name: 'Form 1099-R Retirement Annuities',
        type: 'form1099r',
        protocol: 'TFX',
        targetDate: '2026-07-20',
        targetTime: '10:00',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 24,
        value: 620400.00,
        lastRun: null
      },
      {
        id: 'SCHED-1099PATR',
        name: 'Form 1099-PATR Co-op Payouts',
        type: 'form1099patr',
        protocol: 'TAS',
        targetDate: '2026-07-25',
        targetTime: '11:00',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 18,
        value: 89150.00,
        lastRun: null
      },
      {
        id: 'SCHED-1099Q',
        name: 'Form 1099-Q Education Savings',
        type: 'form1099q',
        protocol: 'TFX',
        targetDate: '2026-07-10',
        targetTime: '16:00',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 8,
        value: 144500.00,
        lastRun: null
      },
      {
        id: 'SCHED-1099OID',
        name: 'Form 1099-OID Treasury STRIPS',
        type: 'form1099oid',
        protocol: 'TAS',
        targetDate: '2026-07-18',
        targetTime: '13:00',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 15,
        value: 78340.00,
        lastRun: null
      },
      {
        id: 'SCHED-1099MISC',
        name: 'Form 1099-MISC nonemployee payouts',
        type: 'form1099misc',
        protocol: 'TFX',
        targetDate: '2026-07-05',
        targetTime: '08:30',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 32,
        value: 57000.00,
        lastRun: null
      },
      {
        id: 'SCHED-1096',
        name: 'Form 1096 Annual Transmittal',
        type: 'form1096',
        protocol: 'TAS',
        targetDate: '2026-07-28',
        targetTime: '17:00',
        frequency: 'Annually',
        status: 'PENDING',
        recipients: 1,
        value: 2984390.00,
        lastRun: null
      },
      {
        id: 'SCHED-NEXUS',
        name: 'Nexus Wire Ledger Reconciliation',
        type: 'nexusreconciliation',
        protocol: 'RECON',
        targetDate: '2026-07-03',
        targetTime: '15:30',
        frequency: 'Continuous',
        status: 'PENDING',
        recipients: 5,
        value: 1872000.00,
        lastRun: null
      }
    ];
  });

  // Save to localStorage whenever jobs change
  useEffect(() => {
    localStorage.setItem('compliance_scheduled_jobs_v2', JSON.stringify(jobs));
  }, [jobs]);

  // Form states for creating custom schedule
  const [showAddForm, setShowForm] = useState(false);
  const [newJob, setNewJob] = useState<Omit<ScheduledJob, 'id' | 'status' | 'lastRun'>>({
    name: '',
    type: 'form1099misc',
    protocol: 'TFX',
    targetDate: selectedCalendarDate,
    targetTime: '12:00',
    frequency: 'Once',
    recipients: 10,
    value: 50000
  });

  // Keep targetDate in sync with selected calendar date
  useEffect(() => {
    setNewJob(prev => ({ ...prev, targetDate: selectedCalendarDate }));
  }, [selectedCalendarDate]);

  // Toast Helper
  const triggerToast = (msg: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    if (addToast) {
      addToast(msg, type);
    } else {
      console.log(`Toast: ${msg} [${type}]`);
    }
  };

  // Add scheduler log helper
  const addSchedulerLog = (msg: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const timestamp = new Date().toTimeString().split(' ')[0];
    setSchedulerLogs(prev => [{ time: timestamp, msg, type }, ...prev].slice(0, 100));
  };

  // Immediate job execution engine
  const executeJob = async (job: ScheduledJob) => {
    addSchedulerLog(`Manually triggering ${job.name} (${job.id})...`, 'info');
    
    let logMsg = '';
    let recordDesc = '';
    
    try {
      switch (job.type) {
        case 'form1099sa':
          await workflowService.executeForm1099SA();
          logMsg = 'HSA Distributions processing succeeded. Captured $142,500.00.';
          recordDesc = '[AUTOMATION] Form 1099-SA HSA/MSA Distribution Perfected (GS1-850000)';
          break;
        case 'form1099s':
          await workflowService.executeForm1099S();
          logMsg = 'Real estate closing reported successfully. Dispatched $1,850,000.00.';
          recordDesc = '[AUTOMATION] Form 1099-S Proceeds From Real Estate Transactions Filed';
          break;
        case 'form1099r':
          await workflowService.executeForm1099R();
          logMsg = 'Retirement distributions processing perfect. Processed $620,400.00.';
          recordDesc = '[AUTOMATION] Form 1099-R Pension/Annuity Distributions Transmitted';
          break;
        case 'form1099patr':
          await workflowService.executeForm1099PATR();
          logMsg = 'Form 1099-PATR certified. $89,150.00 coop allocation perfect.';
          recordDesc = '[AUTOMATION] Form 1099-PATR Taxable Co-op Distributions Certified';
          break;
        case 'form1099q':
          await workflowService.executeForm1099Q();
          logMsg = 'Form 1099-Q education transmittals completed. $144,500.00 value.';
          recordDesc = '[AUTOMATION] Form 1099-Q Educational Savings QTP/ESA perfect-filed';
          break;
        case 'form1099oid':
          await workflowService.executeForm1099OID();
          logMsg = 'Form 1099-OID accrued discount perfect. Amortized $78,340.00.';
          recordDesc = '[AUTOMATION] Form 1099-OID Original Issue Discount (Phantom income matched)';
          break;
        case 'form1099misc':
          await workflowService.executeForm1099MISC();
          logMsg = 'Form 1099-MISC miscellaneous hub processed. Handled $57,000.00.';
          recordDesc = '[AUTOMATION] Form 1099-MISC Miscellaneous Nonemployee Compensation Perfected';
          break;
        case 'form1096':
          await workflowService.executeForm1096Transmittal();
          logMsg = 'Form 1096 aggregate transmittal perfect. Dispatching 112 forms.';
          recordDesc = '[AUTOMATION] Form 1096 Annual Summary & Transmittal Compiled & Dispatched';
          break;
        case 'nexusreconciliation':
          await workflowService.executeNexusReconciliation();
          logMsg = 'Nexus wire compliance matching complete. ISO 20022 lock verified.';
          recordDesc = '[AUTOMATION] Nexus Wire Ledger Reconciliation & ISO 20022 Compliance Lock Perfected';
          break;
      }

      // 1. Add record directly to localStorage to keep Filing & Tax Console in perfect sync
      const saved = localStorage.getItem('filing_console_records_v2');
      let filingsList = [];
      if (saved) {
        try { filingsList = JSON.parse(saved); } catch (e) {}
      }
      
      const newFiling = {
        id: `AUTO-${job.protocol}-${Math.floor(Math.random() * 90000) + 10000}`,
        protocol: job.protocol,
        status: 'SUCCESS',
        description: recordDesc,
        timestamp: new Date().toISOString().replace('T', ' ').split('.')[0]
      };
      
      localStorage.setItem('filing_console_records_v2', JSON.stringify([newFiling, ...filingsList]));

      // 2. Update job status to EXECUTED
      setJobs(prev => prev.map(j => {
        if (j.id === job.id) {
          return {
            ...j,
            status: 'EXECUTED',
            lastRun: new Date().toISOString().split('T')[0]
          };
        }
        return j;
      }));

      addSchedulerLog(`Success: ${logMsg}`, 'success');
      triggerToast(`${job.name} executed successfully!`, 'success');

      // 3. Notify parent to refresh filing records
      if (onFilingTriggered) {
        onFilingTriggered();
      }

      if (onTrigger) {
        await onTrigger(job.type);
      }

    } catch (err) {
      addSchedulerLog(`Execution failed for ${job.name}. Error boundary caught transaction.`, 'warn');
      triggerToast(`Filing execution failed for ${job.name}`, 'error');
    }
  };

  // Fast forward simulated calendar date & auto-trigger schedules
  const handleFastForwardSimulatedDate = (days: number) => {
    const nextDate = new Date(simulatedDate);
    nextDate.setDate(nextDate.getDate() + days);
    setSimulatedDate(nextDate);
    
    const formattedNext = nextDate.toISOString().split('T')[0];
    addSchedulerLog(`Simulated timeline adaureliusd by +${days} days to ${formattedNext}`, 'info');
    triggerToast(`Time adaureliusd to ${formattedNext}`, 'info');

    // Identify pending jobs whose schedule is on or before nextDate
    const jobsToTrigger = jobs.filter(j => j.status === 'PENDING' && j.targetDate <= formattedNext);
    
    if (jobsToTrigger.length > 0) {
      addSchedulerLog(`Timeline trigger active! Auto-executing ${jobsToTrigger.length} scheduled jobs...`, 'success');
      jobsToTrigger.forEach(job => {
        executeJob(job);
      });
    } else {
      addSchedulerLog('No active compliance deadlines reached during this jump.', 'info');
    }
  };

  // Reset all jobs back to pending
  const handleResetSchedules = () => {
    setJobs(prev => prev.map(j => ({ ...j, status: 'PENDING', lastRun: null })));
    setSimulatedDate(new Date(2026, 6, 3));
    addSchedulerLog('Chronology & job status database reset to July 3, 2026 initial pending hooks.', 'info');
    triggerToast('All schedules reset successfully');
  };

  // Add custom scheduled job
  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJob.name.trim()) return;

    const id = `SCHED-CUSTOM-${Math.floor(Math.random() * 9000) + 1000}`;
    const newScheduledJob: ScheduledJob = {
      ...newJob,
      id,
      status: 'PENDING',
      lastRun: null
    };

    setJobs(prev => [newScheduledJob, ...prev]);
    setShowForm(false);
    addSchedulerLog(`New schedule hook created: ${newScheduledJob.name} set for ${newScheduledJob.targetDate} ${newScheduledJob.targetTime}`, 'success');
    triggerToast(`Filing Scheduled for ${newScheduledJob.targetDate}`);
  };

  // Delete scheduled job
  const handleDeleteJob = (id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
    addSchedulerLog(`Removed schedule hook ID: ${id}`, 'warn');
    triggerToast('Schedule removed');
  };

  // Helper arrays for calendar generation
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  // Custom interactive 35-day grid for July 2026
  const getDaysInMonthGrid = () => {
    const startOffset = 3; // July 2026 starts on Wednesday, so offset is 3 days
    const daysInMonth = 31;
    const grid = [];
    
    // Previous month spacer days
    for (let i = 27 + startOffset; i <= 30; i++) {
      grid.push({ day: i, month: 5, year: 2026, spacer: true });
    }
    // July days
    for (let i = 1; i <= daysInMonth; i++) {
      grid.push({ day: i, month: 6, year: 2026, spacer: false });
    }
    // Next month filler
    for (let i = 1; grid.length < 35; i++) {
      grid.push({ day: i, month: 7, year: 2026, spacer: true });
    }
    return grid;
  };

  const daysGrid = getDaysInMonthGrid();

  return (
    <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl space-y-10 relative overflow-hidden">
      
      {/* High-contrast Header with metadata branding */}
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-rose-500/10 text-rose-600 border border-rose-500/20 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-mono">
              Compliance Scheduler Daemon
            </span>
            <span className="bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-mono">
              mTLS Sec-Auth v1.3
            </span>
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900 font-sans mt-2">
            Automated Filing Chronology
          </h2>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest font-sans mt-1">
            Sovereign S-Corp and Trust Regulatory Reporting Scheduler
          </p>
        </div>

        {/* Time Travel Fast Forward Simulator Container */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-3xl flex items-center gap-4">
          <div className="text-right">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block font-mono">Simulated Current Date</span>
            <span className="text-sm font-black text-slate-950 font-mono">
              {simulatedDate.toISOString().split('T')[0]}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleFastForwardSimulatedDate(1)}
              className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5"
            >
              <FastForward size={12} /> +1 Day
            </button>
            <button
              onClick={() => handleFastForwardSimulatedDate(7)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
            >
              <FastForward size={12} /> +1 Week
            </button>
            <button
              onClick={handleResetSchedules}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 rounded-xl transition-all"
              title="Reset Schedules to Pending and Date to July 3, 2026"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Left is Calendar & Custom Form, Right is Active Schedule hooks & daemon logs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Column: Interactive July 2026 Grid */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-950 uppercase tracking-widest flex items-center gap-2">
                <CalendarIcon size={14} className="text-indigo-600" />
                July 2026 Compliance Grid
              </h3>
              <span className="text-[10px] font-bold text-slate-500 font-mono">Select a day to view or schedule</span>
            </div>

            {/* Days of week */}
            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[9px] font-black text-slate-400 uppercase tracking-wider">
              <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>

            {/* July 2026 Month Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {daysGrid.map((cell, idx) => {
                const dayStr = `${cell.year}-${String(cell.month + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
                const isSelected = selectedCalendarDate === dayStr;
                const dateJobs = jobs.filter(j => j.targetDate === dayStr);
                const hasPending = dateJobs.some(j => j.status === 'PENDING');
                const hasExecuted = dateJobs.some(j => j.status === 'EXECUTED');
                const isToday = dayStr === '2026-07-03';
                
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedCalendarDate(dayStr)}
                    className={`h-11 rounded-xl relative flex flex-col items-center justify-center font-mono text-xs transition-all border ${
                      cell.spacer ? 'text-slate-300 border-transparent hover:border-slate-200 bg-transparent' : 
                      isSelected ? 'bg-indigo-600 border-indigo-600 text-white font-black scale-105 shadow-md shadow-indigo-600/10' :
                      isToday ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-black' :
                      'bg-white border-slate-150 text-slate-800 hover:border-indigo-400'
                    }`}
                  >
                    <span>{cell.day}</span>
                    
                    {/* Visual markers for scheduled jobs on that date */}
                    <div className="absolute bottom-1.5 flex gap-0.5 justify-center">
                      {hasPending && (
                        <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-rose-500 animate-pulse'}`} />
                      )}
                      {hasExecuted && (
                        <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-emerald-500'}`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Schedule Creator Form */}
          <div className="bg-slate-900 text-white p-6 rounded-[2rem] border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono">Target: {selectedCalendarDate}</span>
              </div>
              <button 
                onClick={() => setShowForm(!showAddForm)}
                className="text-[10px] font-black uppercase tracking-widest text-indigo-300 hover:text-indigo-200 font-mono flex items-center gap-1"
              >
                {showAddForm ? 'Minimize Form' : 'Add Custom Schedule +'}
              </button>
            </div>

            {showAddForm ? (
              <form onSubmit={handleAddJob} className="space-y-4 font-mono text-[10px]">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Job Name / Description</label>
                  <input
                    type="text"
                    required
                    value={newJob.name}
                    onChange={e => setNewJob(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Q3 Pass-Through Estimate Form"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono text-xs focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Trigger Report</label>
                    <select
                      value={newJob.type}
                      onChange={e => {
                        const type = e.target.value as any;
                        let protocol: any = 'TFX';
                        if (type === 'form1099sa' || type === 'form1099patr' || type === 'form1099oid' || type === 'form1096') protocol = 'TAS';
                        if (type === 'form1099s') protocol = 'FAST';
                        if (type === 'nexusreconciliation') protocol = 'RECON';
                        setNewJob(prev => ({ ...prev, type, protocol }));
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                    >
                      <option value="form1099sa">Form 1099-SA (HSA)</option>
                      <option value="form1099s">Form 1099-S (Real Estate)</option>
                      <option value="form1099r">Form 1099-R (Pension)</option>
                      <option value="form1099patr">Form 1099-PATR (Coop)</option>
                      <option value="form1099q">Form 1099-Q (Education)</option>
                      <option value="form1099oid">Form 1099-OID (Treasury)</option>
                      <option value="form1099misc">Form 1099-MISC (Misc)</option>
                      <option value="form1096">Form 1096 (Transmittal)</option>
                      <option value="nexusreconciliation">Nexus Reconciliation</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Protocol</label>
                    <select
                      value={newJob.protocol}
                      onChange={e => setNewJob(prev => ({ ...prev, protocol: e.target.value as any }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                    >
                      <option value="TFX">TFX Protocol</option>
                      <option value="TAS">TAS Protocol</option>
                      <option value="FAST">FAST Protocol</option>
                      <option value="RECON">RECON Protocol</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Target Date</label>
                    <input
                      type="date"
                      required
                      value={newJob.targetDate}
                      onChange={e => setNewJob(prev => ({ ...prev, targetDate: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Target Time (mTLS Cron)</label>
                    <input
                      type="time"
                      required
                      value={newJob.targetTime}
                      onChange={e => setNewJob(prev => ({ ...prev, targetTime: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1 space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Frequency</label>
                    <select
                      value={newJob.frequency}
                      onChange={e => setNewJob(prev => ({ ...prev, frequency: e.target.value as any }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono focus:outline-none"
                    >
                      <option value="Once">Once</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Annually">Annually</option>
                      <option value="Continuous">Continuous</option>
                    </select>
                  </div>
                  <div className="col-span-1 space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Recipients</label>
                    <input
                      type="number"
                      value={newJob.recipients}
                      onChange={e => setNewJob(prev => ({ ...prev, recipients: parseInt(e.target.value) || 1 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono focus:outline-none"
                    />
                  </div>
                  <div className="col-span-1 space-y-1">
                    <label className="text-[9px] uppercase font-black text-slate-400 tracking-wider">Value ($)</label>
                    <input
                      type="number"
                      value={newJob.value}
                      onChange={e => setNewJob(prev => ({ ...prev, value: parseFloat(e.target.value) || 0 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-mono uppercase font-black tracking-widest text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
                >
                  <Plus size={14} /> Hook Schedule
                </button>
              </form>
            ) : (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2">
                <span className="text-[9px] uppercase font-black text-slate-400 tracking-wider font-mono">Date Inspection Panel</span>
                {jobs.filter(j => j.targetDate === selectedCalendarDate).length > 0 ? (
                  <div className="space-y-2">
                    {jobs.filter(j => j.targetDate === selectedCalendarDate).map(j => (
                      <div key={j.id} className="flex items-center justify-between gap-2 p-2 bg-slate-900 border border-slate-800 rounded-lg">
                        <div className="truncate">
                          <p className="text-white font-mono font-bold truncate text-[10px]">{j.name}</p>
                          <p className="text-slate-400 font-mono text-[8px] uppercase">{j.protocol} Protocol</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono ${j.status === 'EXECUTED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400 animate-pulse'}`}>
                          {j.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[9px] text-slate-500 italic">No automated compliance schedules configured for {selectedCalendarDate}. Click "Add Custom Schedule" above to link a report.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Schedule List + Audit Trail Terminal */}
        <div className="xl:col-span-7 space-y-6 flex flex-col justify-between">
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <ListTodo size={14} className="text-indigo-600" />
                Active Schedule Hooks ({jobs.length})
              </h3>
              
              <div className="flex gap-2">
                <span className="text-[8px] font-mono bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded uppercase font-black">
                  {jobs.filter(j => j.status === 'PENDING').length} Pending
                </span>
                <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded uppercase font-black">
                  {jobs.filter(j => j.status === 'EXECUTED').length} Executed
                </span>
              </div>
            </div>

            {/* List of active schedules with Run Now button */}
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 border border-slate-100 p-2 rounded-[2rem] bg-slate-50/50">
              {jobs.map(job => (
                <div 
                  key={job.id} 
                  className={`p-4 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-4 ${
                    job.status === 'EXECUTED' 
                    ? 'bg-emerald-500/5 border-emerald-100/50' 
                    : 'bg-white border-slate-150 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-[250px] flex-1">
                    <div className={`p-3 rounded-xl ${job.status === 'EXECUTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-50 text-indigo-700'}`}>
                      <FileText size={16} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded ${
                          job.protocol === 'TAS' ? 'bg-indigo-100 text-indigo-700' :
                          job.protocol === 'FAST' ? 'bg-cyan-100 text-cyan-700' :
                          job.protocol === 'RECON' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {job.protocol}
                        </span>
                        <span className="text-[9px] font-mono font-black text-slate-400">{job.id}</span>
                        <span className="text-[9px] font-mono text-slate-500">({job.frequency})</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">{job.name}</h4>
                      <p className="text-[9px] text-slate-500 font-bold font-mono">
                        Target: {job.targetDate} at {job.targetTime} • {job.recipients} Rec • ${(job.value).toLocaleString()} Val
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Execution status tag */}
                    <div>
                      {job.status === 'EXECUTED' ? (
                        <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-wider flex items-center gap-1">
                          <Check size={10} /> Executed
                        </span>
                      ) : (
                        <span className="bg-rose-500/10 text-rose-500 border border-rose-500/20 px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-wider animate-pulse block">
                          Pending
                        </span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      {job.status !== 'EXECUTED' && (
                        <button
                          onClick={() => executeJob(job)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center gap-1"
                          title="Trigger and run now"
                        >
                          <PlayCircle size={12} /> Run
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title="Cancel scheduled trigger"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Cron Auditor logs console */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px] font-mono font-black uppercase tracking-wider text-slate-400">
              <span>Scheduler Auditor Logs (Daemon stream)</span>
              <span className="text-emerald-500 animate-pulse flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ONLINE
              </span>
            </div>
            
            <div className="bg-slate-950 text-slate-200 p-4 rounded-2xl border border-slate-800 font-mono text-[10px] h-[120px] overflow-y-auto space-y-1.5 selection:bg-indigo-500/30">
              {schedulerLogs.map((l, idx) => (
                <div key={idx} className="flex gap-3 leading-relaxed">
                  <span className="text-slate-500 select-none">[{l.time}]</span>
                  <span className={
                    l.type === 'success' ? 'text-emerald-400' :
                    l.type === 'warn' ? 'text-amber-400' : 'text-indigo-300'
                  }>
                    {l.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}

export default ComplianceScheduler;
