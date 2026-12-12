import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  deleteDoc, 
  getDocs, 
  doc 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  Terminal, ShieldCheck, ShieldAlert, RefreshCw, Trash2, 
  Play, Eye, EyeOff, Search, Info, Check, Server, Database, 
  Sparkles, Cpu, Code, ArrowRight, AlertTriangle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { safeStringify } from '../lib/json';

interface WebhookLog {
  id: string;
  eventId: string;
  eventType: string;
  payload: any;
  par: string | null;
  brand: string;
  last4: string;
  amount: number;
  currency: string;
  status: string;
  timestamp: string;
}

export default function WebhookActivity() {
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  // Subscribe to real-time webhook events in Firestore
  useEffect(() => {
    const q = query(
      collection(db, 'intercepted_webhooks'), 
      orderBy('timestamp', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: WebhookLog[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          eventId: data.eventId || '',
          eventType: data.eventType || '',
          payload: data.payload || null,
          par: data.par || null,
          brand: data.brand || 'unknown',
          last4: data.last4 || 'unknown',
          amount: data.amount || 0,
          currency: data.currency || 'USD',
          status: data.status || 'Intercepted',
          timestamp: data.timestamp || new Date().toISOString()
        });
      });
      setLogs(items);
      setLoading(false);
    }, (error) => {
      console.error("Firestore listen error: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handlePurgeLogs = async () => {
    if (!window.confirm("Are you sure you want to purge all intercepted webhook logs?")) {
      return;
    }
    try {
      const querySnapshot = await getDocs(collection(db, "intercepted_webhooks"));
      for (const d of querySnapshot.docs) {
        await deleteDoc(doc(db, "intercepted_webhooks", d.id));
      }
    } catch (error) {
      console.error("Error purging logs: ", error);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.eventId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.par && log.par.toLowerCase().includes(searchTerm.toLowerCase())) ||
      log.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.brand.toLowerCase().includes(searchTerm.toLowerCase());
      
    if (filterType === 'all') return matchesSearch;
    if (filterType === 'par') return matchesSearch && log.par !== null;
    if (filterType === 'warning') return matchesSearch && log.status.toLowerCase().includes('warning');
    return matchesSearch;
  });

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount / 100);
  };

  return (
    <div id="webhook-activity-panel" className="space-y-8">
      {/* Overview Card */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
            <Terminal className="text-indigo-400 w-8 h-8 animate-pulse" /> Live Webhook Activity Hub
          </h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
            Strictly Live Payment Orchestration Interceptor & PAR Registry Mapping
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handlePurgeLogs}
            disabled={logs.length === 0}
            className="px-4 py-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-500/20 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 size={13} /> Clear Stream History
          </button>
          <div className="px-4 py-2 bg-indigo-950/50 border border-indigo-500/30 rounded-xl text-[10px] text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Strictly Live Listening
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: List of Intercepted Webhooks (Full Width) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-indigo-400" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">Live Payload Interception Stream</h3>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[9px] font-mono">
                  {filteredLogs.length} Active
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                {/* Search Bar */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search Logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500/50 w-full sm:w-44 transition-all"
                  />
                </div>
                {/* Filter Selector */}
                <select 
                  value={filterType} 
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500/50 transition-all cursor-pointer"
                >
                  <option value="all">All Webhooks</option>
                  <option value="par">With PAR String</option>
                  <option value="warning">Warnings Only</option>
                </select>
              </div>
            </div>

            {/* Live Status Message Card */}
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0 mt-0.5">
                  <Server size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Production Webhook Consumer Online</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Currently listening to strictly real-time incoming events. Handshake authentications and HMAC signatures are verified automatically at the root gateway.
                  </p>
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 font-mono text-[9px] text-slate-400 select-all shrink-0">
                POST /v1/webhooks/payment-orchestration
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center flex flex-col items-center gap-3">
                <RefreshCw size={24} className="animate-spin text-slate-600" />
                <span className="text-xs text-slate-500 font-mono">Connecting live stream...</span>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="py-20 text-center border border-slate-800 border-dashed rounded-xl flex flex-col items-center justify-center p-6 bg-slate-950/20">
                <ShieldCheck className="w-8 h-8 text-emerald-500 mb-3 animate-pulse" />
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">No Incoming Events Logged Yet</span>
                <p className="text-[10px] text-slate-500 mt-1 max-w-sm">
                  Send actual transaction webhooks from your live payment provider to the gateway. Secure parsing, Mastercard PAR mapping, and real-time ledger bindings will reflect here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {filteredLogs.map((log) => {
                    const isExpanded = expandedLogId === log.id;
                    const hasPar = log.par !== null;
                    const isWarning = log.status.toLowerCase().includes('warning');

                    return (
                      <motion.div 
                        key={log.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`border rounded-xl overflow-hidden transition-all duration-200 ${
                          isExpanded 
                            ? 'bg-slate-900 border-indigo-500/30 shadow-lg shadow-indigo-500/5' 
                            : isWarning 
                              ? 'bg-amber-950/10 border-amber-500/20 hover:border-amber-500/40' 
                              : hasPar 
                                ? 'bg-indigo-950/5 border-indigo-950/40 hover:border-indigo-500/20' 
                                : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* Header card info */}
                        <div 
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 cursor-pointer select-none"
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg mt-0.5 ${
                              isWarning 
                                ? 'bg-amber-500/10 text-amber-500' 
                                : hasPar 
                                  ? 'bg-emerald-500/10 text-emerald-400' 
                                  : 'bg-slate-800 text-slate-400'
                            }`}>
                              {isWarning ? <AlertTriangle size={15} /> : <ShieldCheck size={15} />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono font-bold text-slate-200">{log.eventId}</span>
                                <span className="text-[10px] font-mono text-slate-500">
                                  {new Date(log.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                              <div className="text-[10px] font-black uppercase text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                                <span className="text-indigo-400">{log.eventType}</span>
                                <span>•</span>
                                <span className="capitalize">{log.brand} (*{log.last4})</span>
                                <span>•</span>
                                <span className="text-slate-500">{formatAmount(log.amount, log.currency)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end border-t border-slate-800 md:border-t-0 pt-2 md:pt-0">
                            {/* PAR String Highlight */}
                            {hasPar ? (
                              <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-[10px] font-mono flex items-center gap-1.5 animate-pulse">
                                <Sparkles size={11} />
                                <span className="font-bold">PAR:</span> 
                                <span>{log.par!.substring(0, 4)}...{log.par!.slice(-4)}</span>
                              </div>
                            ) : isWarning ? (
                              <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-500 text-[10px] font-mono flex items-center gap-1">
                                <AlertTriangle size={11} />
                                <span>No PAR Found</span>
                              </div>
                            ) : (
                              <div className="px-3 py-1 bg-slate-800 text-slate-400 rounded-lg text-[10px] font-mono">
                                Intercepted
                              </div>
                            )}

                            {isExpanded ? <EyeOff size={14} className="text-slate-400" /> : <Eye size={14} className="text-slate-500" />}
                          </div>
                        </div>

                        {/* Collapsible raw details */}
                        {isExpanded && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-800 bg-slate-950/60 font-mono text-xs">
                            <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-900">
                              <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-1">
                                <Cpu size={12} className="text-indigo-400" /> Webhook Internal Extraction State
                              </span>
                              <span className="text-[9px] text-slate-500">
                                DB_REF: {log.id}
                              </span>
                            </div>

                            <div className="space-y-3">
                              {/* Extraction summary */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800/40">
                                <div>
                                  <div className="text-[9px] text-slate-500 uppercase">Gateway Action Status</div>
                                  <div className={`text-xs font-bold mt-1 ${isWarning ? 'text-amber-400' : hasPar ? 'text-emerald-400' : 'text-indigo-400'}`}>
                                    {log.status}
                                  </div>
                                </div>
                                {hasPar && (
                                  <div>
                                    <div className="text-[9px] text-slate-500 uppercase">Payment Account Reference (PAR)</div>
                                    <div className="text-xs font-bold text-white mt-1 break-all select-all selection:bg-indigo-500 selection:text-white">
                                      {log.par}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Raw JSON Payload */}
                              <div>
                                <div className="text-[9px] text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                                  <Code size={11} /> Raw Intercepted JSON Payload
                                </div>
                                <pre className="bg-slate-950 border border-slate-900 rounded-lg p-3 text-[10px] text-slate-400 overflow-x-auto max-h-[300px]">
                                  {safeStringify(log.payload, null)}
                                </pre>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
