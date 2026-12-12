import ReleaseReport from './ReleaseReport';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { safeStringify } from '../utils/safeJson';
import { 
  Bot, BrainCircuit, ShieldAlert, ShieldCheck, Zap, X, Send, 
  Loader2, RefreshCcw, Activity, Globe, Key, Database, FileText, 
  Sliders, AlertTriangle, ExternalLink, HelpCircle, Check, Play
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  links?: Array<{ title: string; uri: string }>;
}

interface DiagnosticsData {
  success: boolean;
  readinessScore: number;
  status: string;
  envCheck: {
    GEMINI_API_KEY: boolean;
    ASSEMBLY_API_KEY: boolean;
    MOOV_SECRET_KEY: boolean;
    INCREASE_API_KEY: boolean;
    CLOUDFLARE_API_TOKEN: boolean;
    NUITEE_API_KEY: boolean;
    GATEWAY_WEBHOOK_SECRET: boolean;
  };
  database: {
    active: boolean;
    provider: string;
  };
  filesCheck: {
    firebaseConfig: boolean;
    firestoreRules: boolean;
    envExample: boolean;
    productionBuild: boolean;
  };
  anomalies: {
    activeCount: number;
    list: Array<{ id: string; type: string; severity: string; description: string }>;
    pendingSuggestionsCount: number;
    suggestions: any[];
  };
  issues: string[];
  timestamp: string;
}

export const SelfHealingAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'diagnostics' | 'chat' | 'release_report'>('diagnostics');
  const [diagnostics, setDiagnostics] = useState<DiagnosticsData | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isApplyingSolution, setIsApplyingSolution] = useState<string | null>(null);
  const [solutionMessage, setSolutionMessage] = useState<string | null>(null);
  
  // Chat States
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      text: 'Hello! I am your Sentinel Solution Finder. I can run deep system diagnostic audits, resolve system anomalies, and utilize search-grounding to answer integration questions. How can I help you achieve 100% live production today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [enableSearch, setEnableSearch] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchDiagnostics = async () => {
    setIsInspecting(true);
    try {
      const response = await fetch('/api/production/check-diagnostics');
      const data = await response.json();
      if (data.success) {
        setDiagnostics(data);
      }
    } catch (err) {
      console.error('Error fetching production diagnostics:', err);
    } finally {
      setIsInspecting(false);
    }
  };

  useEffect(() => {
    fetchDiagnostics();
    // Refresh diagnostics every 15 seconds while open
    const interval = setInterval(() => {
      if (isOpen) {
        fetchDiagnostics();
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmitChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/diagnose-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: safeStringify({
          message: userMsg,
          history: messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
          })),
          diagnostics: diagnostics,
          enableSearch: enableSearch
        })
      });
      const data = await response.json();
      if (data.success) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: data.response,
          links: data.webLinks || undefined
        }]);
      } else {
        throw new Error(data.message || 'Error from diagnose-chat API');
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: `Error analyzing request: ${err.message || 'Connection lost'}.` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const applySolution = async (actionType: string, anomalyType?: string) => {
    setIsApplyingSolution(actionType);
    setSolutionMessage(null);
    try {
      const response = await fetch('/api/production/apply-solution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: safeStringify({ 
          actionType,
          data: anomalyType ? { type: anomalyType } : undefined
        })
      });
      const data = await response.json();
      if (data.success) {
        setSolutionMessage(data.message);
        // Refresh diagnostics instantly
        await fetchDiagnostics();
      } else {
        setSolutionMessage(`Failed: ${data.error}`);
      }
    } catch (err: any) {
      setSolutionMessage(`Error: ${err.message}`);
    } finally {
      setIsApplyingSolution(null);
    }
  };

  return (
    <>
      {/* Floating System Doctor Trigger Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`relative group p-4 rounded-full shadow-2xl flex items-center justify-center transition-all active:scale-90 ${
            isOpen 
              ? 'bg-rose-600 hover:bg-rose-500 text-white' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
          id="btn-self-healing-assistant-trigger"
        >
          {isOpen ? (
            <X size={24} className="transform rotate-0 scale-100 transition-transform" />
          ) : (
            <>
              <BrainCircuit size={24} className="animate-pulse" />
              {/* Active anomaly alert badge */}
              {diagnostics && diagnostics.anomalies.activeCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 text-[9px] font-black items-center justify-center text-white">
                    {diagnostics.anomalies.activeCount}
                  </span>
                </span>
              )}
            </>
          )}
          
          <span className="absolute right-16 scale-0 group-hover:scale-100 transition-all bg-slate-900 border border-slate-800 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg text-slate-200 pointer-events-none whitespace-nowrap shadow-xl">
            System Doctor & Solution Finder
          </span>
        </button>
      </div>

      {/* Main Assistant Panel Slider */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-6 bottom-28 right-6 z-40 w-[420px] bg-slate-950/95 border border-slate-800 rounded-[2.5rem] shadow-2xl shadow-indigo-500/10 flex flex-col overflow-hidden backdrop-blur-md"
            id="panel-self-healing-assistant"
          >
            {/* Header Area */}
            <div className="p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                  <BrainCircuit className="text-indigo-400" size={20} />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider italic">Sentinel Solution Doctor</h3>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest italic">Live Healing Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchDiagnostics}
                  disabled={isInspecting}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  title="Run Diagnostics"
                >
                  <RefreshCcw size={14} className={isInspecting ? 'animate-spin' : ''} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Quick Stats Panel */}
            {diagnostics && (
              <div className="px-5 py-4 bg-slate-900/50 border-b border-slate-800/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Production Readiness Index</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    diagnostics.readinessScore === 100 ? 'text-emerald-400' : 
                    diagnostics.readinessScore >= 80 ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {diagnostics.status}
                  </span>
                </div>
                
                {/* Readiness Progress Bar */}
                <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${diagnostics.readinessScore}%` }}
                    className={`h-full rounded-full ${
                      diagnostics.readinessScore === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' :
                      diagnostics.readinessScore >= 80 ? 'bg-gradient-to-r from-amber-500 to-orange-400' :
                      'bg-gradient-to-r from-rose-500 to-red-500'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-slate-400">
                  <div className="flex items-center gap-1">
                    <Database size={10} className={diagnostics.database.active ? 'text-emerald-400' : 'text-rose-400'} />
                    <span>DB: {diagnostics.database.active ? 'Connected' : 'Offline'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ShieldAlert size={10} className={diagnostics.anomalies.activeCount > 0 ? 'text-rose-400' : 'text-emerald-400'} />
                    <span>Anomalies: {diagnostics.anomalies.activeCount} active</span>
                  </div>
                </div>
              </div>
            )}

            {/* Nav Tabs */}
            <div className="flex border-b border-slate-800 bg-slate-950/50 p-2 gap-1">
              <button
                onClick={() => setActiveTab('diagnostics')}
                className={`flex-1 py-2 text-center text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeTab === 'diagnostics'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                Production Diagnostics
              </button>
              <button
                onClick={() => setActiveTab('release_report')}
                className={`flex-1 py-2 text-center text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeTab === 'release_report'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                Release Report
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 text-center text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeTab === 'chat'
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                AI Solution Chat
              </button>
            </div>

            {/* Dynamic Content Panel */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
              {activeTab === 'release_report' && (
                <div className="space-y-4">
                   <ReleaseReport />
                </div>
              )}
              
              {activeTab === 'diagnostics' && (
                <div className="space-y-4">
                  {/* solution notification banner */}
                  {solutionMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-start gap-2.5 text-[11px] font-medium text-emerald-300"
                    >
                      <ShieldCheck className="shrink-0 text-emerald-400 mt-0.5" size={16} />
                      <div>
                        <span className="font-bold uppercase text-[9px] tracking-wider block text-emerald-400 mb-0.5">HEALING COMPLETED</span>
                        {solutionMessage}
                      </div>
                    </motion.div>
                  )}

                  {/* ACTIVE ANOMALIES & SOLUTIONS */}
                  {diagnostics && diagnostics.anomalies.activeCount > 0 ? (
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                        <AlertTriangle size={12} /> Active Failures ({diagnostics.anomalies.activeCount})
                      </h4>
                      <div className="space-y-2.5">
                        {diagnostics.anomalies.list.map((anom) => (
                          <div key={anom.id} className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-2xl space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <span className="font-mono text-[8px] px-1.5 py-0.5 bg-rose-500/20 text-rose-300 rounded uppercase">
                                  {anom.type}
                                </span>
                                <p className="text-[11px] font-bold text-slate-200 mt-1.5 leading-tight">{anom.description}</p>
                              </div>
                            </div>

                            <button
                              onClick={() => applySolution('RESOLVE_ANOMALIES')}
                              disabled={isApplyingSolution !== null}
                              className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer shadow-lg shadow-rose-950/50"
                            >
                              {isApplyingSolution === 'RESOLVE_ANOMALIES' ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Zap size={12} />
                              )}
                              <span>Apply Correction & Seal Leak</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex flex-col items-center text-center gap-2.5 py-8">
                      <div className="p-3 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-emerald-400">
                        <ShieldCheck size={28} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-wider">All Systems Nominal</h4>
                        <p className="text-[10px] text-slate-400 mt-1">Zero anomalies or system failures in the detection queue.</p>
                      </div>
                    </div>
                  )}

                  {/* CHECKLIST OF READINESS */}
                  {diagnostics && (
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        System Configuration Matrix
                      </h4>
                      
                      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3 font-mono text-[10px]">
                        
                        {/* API keys checklist */}
                        <div>
                          <span className="block text-[8px] font-black text-slate-500 uppercase tracking-wider mb-2">API Connections</span>
                          <div className="grid grid-cols-1 gap-2">
                            {Object.entries(diagnostics.envCheck).map(([key, isConfigured]) => (
                              <div key={key} className="flex justify-between items-center bg-slate-950/50 px-3 py-2 rounded-xl border border-slate-800/80">
                                <span className="text-slate-400 text-[9px]">{key}</span>
                                {isConfigured ? (
                                  <span className="text-emerald-400 flex items-center gap-1 font-bold text-[9px]"><Check size={10} /> LIVE</span>
                                ) : (
                                  <span className="text-rose-400 font-bold text-[9px]">MISSING</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Files and DB */}
                        <div className="pt-2 border-t border-slate-800/80">
                          <span className="block text-[8px] font-black text-slate-500 uppercase tracking-wider mb-2">Security & Layout</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-slate-950/50 px-3 py-2 rounded-xl border border-slate-800/80 flex justify-between items-center">
                              <span>Database</span>
                              <span className={diagnostics.database.active ? 'text-emerald-400' : 'text-rose-400'}>
                                {diagnostics.database.active ? 'ACTIVE' : 'OFFLINE'}
                              </span>
                            </div>
                            <div className="bg-slate-950/50 px-3 py-2 rounded-xl border border-slate-800/80 flex justify-between items-center">
                              <span>Config-Rules</span>
                              <span className={diagnostics.filesCheck.firestoreRules ? 'text-emerald-400' : 'text-rose-400'}>
                                {diagnostics.filesCheck.firestoreRules ? 'COMPLIANT' : 'MISSING'}
                              </span>
                            </div>
                            <div className="bg-slate-950/50 px-3 py-2 rounded-xl border border-slate-800/80 flex justify-between items-center col-span-2">
                              <span>Bundle Build</span>
                              <span className={diagnostics.filesCheck.productionBuild ? 'text-emerald-400' : 'text-rose-400'}>
                                {diagnostics.filesCheck.productionBuild ? 'COMPILED (100% LIVE)' : 'COMPILE REQ'}
                              </span>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* SIMULATE & ACTIONS */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Developer Operations Toolkit
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => applySolution('MOCK_PRODUCTION_INTEGRATION')}
                        disabled={isApplyingSolution !== null}
                        className="py-3 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 hover:border-slate-700 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sliders size={16} className="text-indigo-400" />
                        <span>Force Sandbox Bypass</span>
                      </button>

                      <button
                        onClick={() => applySolution('INITIALIZE_FIREBASE_COLLECTIONS')}
                        disabled={isApplyingSolution !== null}
                        className="py-3 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 hover:border-slate-700 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Database size={16} className="text-teal-400" />
                        <span>Init Geo Registers</span>
                      </button>

                      <button
                        onClick={() => applySolution('SIMULATE_ANOMALY', 'LATENCY_SPIKE')}
                        disabled={isApplyingSolution !== null}
                        className="col-span-2 py-2.5 bg-slate-900/40 hover:bg-rose-950/10 text-rose-400/80 hover:text-rose-400 border border-rose-500/10 hover:border-rose-500/30 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play size={10} />
                        <span>Simulate Gateway Latency Spike Anomaly</span>
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {activeTab === 'chat' && (
                <div className="flex flex-col h-full space-y-4">
                  {/* Conversation feed */}
                  <div className="flex-1 space-y-3 pb-4">
                    {messages.map((m, i) => (
                      <div 
                        key={i} 
                        className={`flex flex-col max-w-[85%] ${
                          m.role === 'user' ? 'self-end ml-auto' : 'self-start mr-auto'
                        }`}
                      >
                        <div className={`p-3 rounded-2xl text-[11px] leading-relaxed shadow-sm ${
                          m.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-none' 
                            : 'bg-slate-900 text-slate-100 border border-slate-800 rounded-tl-none'
                        }`}>
                          {m.text}
                          
                          {/* Grounding web links */}
                          {m.links && m.links.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-slate-800 space-y-1.5">
                              <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Grounding Citations</span>
                              <div className="flex flex-wrap gap-1.5">
                                {m.links.map((link, idx) => (
                                  <a
                                    key={idx}
                                    href={link.uri}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[9px] text-indigo-400 hover:text-indigo-300 font-bold transition-all"
                                  >
                                    <span>{link.title}</span>
                                    <ExternalLink size={8} />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-slate-900/50 border border-slate-800/50 px-3.5 py-2 rounded-2xl w-fit self-start font-bold">
                        <Loader2 size={12} className="animate-spin text-indigo-400" />
                        <span>Consulting Gemini live databases & web grounding...</span>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleSubmitChat} className="border-t border-slate-800 pt-3 space-y-2 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <input 
                        value={input} 
                        onChange={e => setInput(e.target.value)} 
                        className="flex-1 bg-slate-900 text-white rounded-xl px-3.5 py-2.5 text-[11px] border border-slate-800 focus:border-indigo-500 focus:outline-none placeholder-slate-500 font-medium"
                        placeholder="Ask how to fix production, or research API specs..."
                        disabled={isLoading}
                      />
                      <button 
                        type="submit" 
                        disabled={!input.trim() || isLoading}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Send size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between px-1.5 py-0.5">
                      <label className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enableSearch}
                          onChange={e => setEnableSearch(e.target.checked)}
                          className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-0 focus:ring-offset-0 h-3 w-3 cursor-pointer"
                        />
                        <Globe size={10} className="text-slate-400" />
                        <span>Active Web Search Grounding</span>
                      </label>
                      
                      <span className="text-[8px] font-mono text-slate-500 uppercase">Powered by Gemini 3.5</span>
                    </div>
                  </form>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
