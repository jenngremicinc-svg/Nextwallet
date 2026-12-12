import React, { useState } from 'react';
import { FileText, Download, CheckCircle, RefreshCw, FileSpreadsheet, Send } from 'lucide-react';
import { motion } from 'motion/react';

const taxTasks: any[] = [];

export default function TaxDataAggregator() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="text-emerald-500" size={24} />
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-widest">End-of-Year Tax Aggregation</h2>
            <p className="text-xs text-slate-400 font-mono">Automated consolidation of 1041, K-1, and 1099 data packets for CPA handoff</p>
          </div>
        </div>
        <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center gap-2">
          <RefreshCw size={14} /> Run Global Aggregation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Total Trust Entities</p>
          <p className="text-2xl font-mono text-white">412</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">K-1s Generated</p>
          <p className="text-2xl font-mono text-emerald-400">1,845</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Missing W-9/W-8s</p>
          <p className="text-2xl font-mono text-rose-400">23</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">CPA Sync Status</p>
          <p className="text-2xl font-mono text-blue-400">ACTIVE</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="bg-slate-950 p-4 border-b border-slate-800">
          <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">Active Aggregation Jobs</h3>
        </div>
        <div className="divide-y divide-slate-800/50">
          {taxTasks.map(task => (
            <div key={task.id} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-slate-950 rounded border border-slate-800">
                  <FileText className="text-slate-400" size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{task.trust}</h4>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] font-mono text-indigo-400">{task.id}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{task.type}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 w-1/2">
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                    <span className={task.status === 'READY' ? 'text-emerald-400' : task.status === 'PENDING_DOCS' ? 'text-rose-400' : 'text-amber-400'}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <span className="text-slate-500">{task.completion}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${task.completion}%` }}
                      className={`h-full ${task.status === 'READY' ? 'bg-emerald-500' : task.status === 'PENDING_DOCS' ? 'bg-rose-500' : 'bg-amber-500'}`}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button disabled={task.status !== 'READY'} className={`p-2 rounded transition-colors ${task.status === 'READY' ? 'text-slate-300 hover:text-emerald-400 hover:bg-slate-800' : 'text-slate-700 cursor-not-allowed'}`}>
                    <Download size={16} />
                  </button>
                  <button disabled={task.status !== 'READY'} className={`p-2 rounded transition-colors ${task.status === 'READY' ? 'text-slate-300 hover:text-blue-400 hover:bg-slate-800' : 'text-slate-700 cursor-not-allowed'}`}>
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
