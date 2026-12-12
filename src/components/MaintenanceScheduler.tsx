import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Server, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export interface MaintenanceWindow {
  id: string;
  nodeId: string;
  startTime: Date;
  endTime: Date;
  reason: string;
}

interface MaintenanceSchedulerProps {
  nodes: any[];
  scheduledWindows: MaintenanceWindow[];
  onAddWindow: (window: MaintenanceWindow) => void;
  onRemoveWindow: (id: string) => void;
}

export default function MaintenanceScheduler({ nodes, scheduledWindows, onAddWindow, onRemoveWindow }: MaintenanceSchedulerProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNodeId, setNewNodeId] = useState(nodes[0]?.id || '');
  const [newReason, setNewReason] = useState('Routine Patching');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStart || !newEnd) return;

    onAddWindow({
      id: Math.random().toString(36).substr(2, 9),
      nodeId: newNodeId,
      startTime: new Date(newStart),
      endTime: new Date(newEnd),
      reason: newReason
    });
    setShowAddModal(false);
  };

  const isWindowActive = (window: MaintenanceWindow) => {
    const now = new Date();
    return now >= window.startTime && now <= window.endTime;
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 space-y-6" id="maintenance-scheduler">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <CalendarIcon size={16} className="text-indigo-400" /> Maintenance Scheduler
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-1 italic">
            Pre-authorize downtime windows to suppress automated emergency triggers.
          </p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="p-2 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-xl transition-all active:scale-95"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {scheduledWindows.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-800 rounded-2xl">
            <p className="text-[10px] text-slate-500 font-mono uppercase">No maintenance windows scheduled.</p>
          </div>
        ) : (
          scheduledWindows.map(window => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              key={window.id}
              className={`p-4 rounded-2xl border ${isWindowActive(window) ? 'bg-amber-500/5 border-amber-500/30' : 'bg-slate-950 border-slate-800'} flex justify-between items-center gap-4`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isWindowActive(window) ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-900 text-slate-500'}`}>
                  <Server size={14} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black text-white font-mono uppercase">{window.nodeId}</span>
                    {isWindowActive(window) && (
                      <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1 h-1 bg-amber-500 rounded-full animate-ping" /> ACTIVE WINDOW
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[9px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1"><Clock size={10} /> {window.startTime.toLocaleString()}</span>
                    <ChevronRight size={10} />
                    <span>{window.endTime.toLocaleTimeString()}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans italic">{window.reason}</p>
                </div>
              </div>
              <button 
                onClick={() => onRemoveWindow(window.id)}
                className="p-2 hover:bg-rose-500/10 text-slate-600 hover:text-rose-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-3xl w-full max-w-md shadow-2xl space-y-4"
            >
              <h4 className="text-md font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                <CalendarIcon size={18} className="text-indigo-400" /> Schedule Maintenance
              </h4>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Target Node</label>
                  <select 
                    value={newNodeId}
                    onChange={e => setNewNodeId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                  >
                    {nodes.map(n => <option key={n.id} value={n.id}>{n.id} ({n.status})</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Start Time</label>
                    <input 
                      type="datetime-local" 
                      value={newStart}
                      onChange={e => setNewStart(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase font-mono">End Time</label>
                    <input 
                      type="datetime-local" 
                      value={newEnd}
                      onChange={e => setNewEnd(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Maintenance Scope</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Security Patching v2.4"
                    value={newReason}
                    onChange={e => setNewReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-800 text-slate-400 rounded-2xl text-xs font-black uppercase hover:bg-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-3 bg-indigo-500 text-white rounded-2xl text-xs font-black uppercase shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-all"
                  >
                    Authorize Window
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
