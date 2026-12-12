import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Activity, Server, Clock, Signal } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

interface InfrastructureHealthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const fiservData = Array.from({ length: 24 }).map((_, i) => ({
  time: i,
  latency: 45 + Math.random() * 20 + (i === 12 ? 150 : 0), // Small spike
}));

const unitData = Array.from({ length: 24 }).map((_, i) => ({
  time: i,
  latency: 30 + Math.random() * 15 + (i === 8 ? 80 : 0),
}));

export default function InfrastructureHealthModal({ isOpen, onClose }: InfrastructureHealthModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
            <div className="flex items-center gap-3">
              <Activity className="text-emerald-500" size={20} />
              <div>
                <h2 className="text-lg font-black text-white uppercase tracking-widest">System Health Dashboard</h2>
                <p className="text-xs text-slate-400 mt-1">Infrastructure Metrics & API Connection Stability</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Fiserv API Health */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Server size={16} className="text-indigo-400" />
                    <h3 className="text-sm font-black text-white uppercase tracking-widest">Fiserv API</h3>
                  </div>
                  <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">
                    99.99% Uptime
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Latency</p>
                    <p className="text-lg font-mono text-white flex items-center gap-2">
                      <Signal size={14} className="text-emerald-500" /> 52ms
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Last Sync</p>
                    <p className="text-sm font-mono text-white flex items-center gap-2 mt-1">
                      <Clock size={12} className="text-slate-400" /> Just now
                    </p>
                  </div>
                </div>

                <div className="h-16 mt-2">
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-2">24h Connection Stability</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fiservData}>
                      <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                      <Line type="monotone" dataKey="latency" stroke="#6366f1" strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Unit API Health */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Server size={16} className="text-indigo-400" />
                    <h3 className="text-sm font-black text-white uppercase tracking-widest">Unit API</h3>
                  </div>
                  <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">
                    99.99% Uptime
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Latency</p>
                    <p className="text-lg font-mono text-white flex items-center gap-2">
                      <Signal size={14} className="text-emerald-500" /> 34ms
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Last Sync</p>
                    <p className="text-sm font-mono text-white flex items-center gap-2 mt-1">
                      <Clock size={12} className="text-slate-400" /> 2s ago
                    </p>
                  </div>
                </div>

                <div className="h-16 mt-2">
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-2">24h Connection Stability</p>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={unitData}>
                      <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                      <Line type="monotone" dataKey="latency" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4">
               <p className="text-xs text-indigo-300 leading-relaxed font-mono">
                  All systems operating nominally. TLS 1.3 handshakes resolving correctly across primary and secondary banking gateways. No packet loss detected.
               </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
