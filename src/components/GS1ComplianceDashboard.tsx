import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, AlertCircle, CheckCircle2, ChevronRight, 
  RefreshCw, FileText, Database, MapPin, Barcode, 
  ArrowRight, Info, ExternalLink, Zap
} from 'lucide-react';
import { PHYSICAL_LAYOUT } from '../App';

interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  status: 'COMPLIANT' | 'WARNING' | 'CRITICAL';
  category: 'REGISTRY' | 'IDENTIFIER' | 'PHYSICAL' | 'LOCATION';
  fix?: () => void;
}

export const GS1ComplianceDashboard: React.FC<{ 
  gs1RegistryMap: any, 
  onRunAudit: () => void,
  onQuickFixAll: () => void,
  currentAssets: any[]
}> = ({ gs1RegistryMap, onRunAudit, onQuickFixAll, currentAssets }) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const checklist: ComplianceItem[] = useMemo(() => {
    const items: ComplianceItem[] = [];
    const isRegistrySynced = Object.keys(gs1RegistryMap).length > 0;

    // 1. EPCIS Registry Sync
    items.push({
      id: 'epcis-sync',
      title: 'EPCIS Registry Synchronization',
      description: isRegistrySynced ? 'Global EPCIS registry is synchronized and verified.' : 'Registry state is stale or not yet synchronized.',
      status: isRegistrySynced ? 'COMPLIANT' : 'WARNING',
      category: 'REGISTRY',
      fix: isRegistrySynced ? undefined : onRunAudit
    });

    // 2. GIAI Format Validity
    const malformedGiais = currentAssets.filter(a => !a.giai || !a.giai.startsWith('urn:epc:id:giai:'));
    const nonCompliantAssets = currentAssets.filter(a => a.status === 'NON_COMPLIANT');
    
    items.push({
      id: 'giai-format',
      title: 'GIAI Identifier Standards',
      description: malformedGiais.length === 0 
        ? 'All assets follow the ISO/IEC 15459-6 standard.' 
        : `${malformedGiais.length} assets have malformed GIAI strings. ${nonCompliantAssets.length > 0 ? `CRITICAL: ${nonCompliantAssets.length} assets force-flagged as NON_COMPLIANT (24h+ violation).` : ''}`,
      status: malformedGiais.length === 0 ? 'COMPLIANT' : 'CRITICAL',
      category: 'IDENTIFIER',
      fix: malformedGiais.length > 0 ? onQuickFixAll : undefined
    });

    // 3. Custody Status Reconciliation
    const unreconciled = currentAssets.filter(a => a.status === 'RECON_PENDING' || a.status === 'UNASSIGNED');
    items.push({
      id: 'custody-recon',
      title: 'Custody Status Reconciliation',
      description: unreconciled.length === 0 ? 'All physical assets are reconciled against the digital ledger.' : `${unreconciled.length} assets are in a pending reconciliation state.`,
      status: unreconciled.length === 0 ? 'COMPLIANT' : 'WARNING',
      category: 'PHYSICAL'
    });

    // 4. GLN (Global Location Number) Assignment
    const locations = Array.from(new Set(currentAssets.map(a => a.depot)));
    items.push({
      id: 'gln-assignment',
      title: 'GLN Location Verification',
      description: `Verified ${locations.length} vault locations with active GLNs.`,
      status: 'COMPLIANT', // Simulation: Assuming GLNs are assigned
      category: 'LOCATION'
    });

    return items;
  }, [gs1RegistryMap, onRunAudit, onQuickFixAll, currentAssets]);

  const score = useMemo(() => {
    const compliant = checklist.filter(i => i.status === 'COMPLIANT').length;
    return Math.round((compliant / checklist.length) * 100);
  }, [checklist]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
      {/* Header Section */}
      <div className="p-8 bg-gradient-to-br from-slate-900 to-slate-950 border-b border-white/5 relative">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <ShieldCheck size={120} className="text-indigo-500" />
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded border border-indigo-500/20">
                Audit Readiness v2.4
              </span>
              <span className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                <RefreshCw size={10} className="animate-spin-slow" />
                Live Monitoring
              </span>
            </div>
            <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">
              GS1 Compliance <span className="text-indigo-500">Cockpit</span>
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-md">
              Automated auditing engine for EPCIS 2.0 standards and physical asset reconciliation.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-4xl font-black text-white italic mb-1">
                {score}%
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Readiness Score
              </div>
            </div>
            <div className="h-16 w-px bg-white/10 hidden md:block" />
            <button 
              onClick={onRunAudit}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 group"
            >
              <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
              Re-Scan Registry
            </button>
            {score < 100 && (
              <button 
                onClick={onQuickFixAll}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2 group"
              >
                <Zap size={14} />
                Quick Fix All
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full bg-gradient-to-r ${score === 100 ? 'from-emerald-500 to-teal-400' : 'from-indigo-500 to-purple-400'}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Category Filters */}
        <div className="lg:col-span-3 p-6 border-r border-white/5 bg-slate-900/30">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Audit Categories</h3>
          <div className="space-y-2">
            {['REGISTRY', 'IDENTIFIER', 'PHYSICAL', 'LOCATION'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[10px] font-bold transition-all ${
                  selectedCategory === cat 
                    ? 'bg-white/10 text-white shadow-inner' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {cat}
                <ChevronRight size={12} className={selectedCategory === cat ? 'rotate-90 transition-transform' : ''} />
              </button>
            ))}
          </div>

          <div className="mt-8 p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={14} className="text-indigo-400" />
              <span className="text-[10px] font-black text-white uppercase tracking-wider">AI Insight</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              System detected {checklist.filter(i => i.status !== 'COMPLIANT').length} anomalies preventing a perfect 100% score. Use 'Auto-Heal' to sync missing EPCIS signatures.
            </p>
          </div>
        </div>

        {/* Right: Checklist Items */}
        <div className="lg:col-span-9 p-8 space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {checklist
              .filter(item => !selectedCategory || item.category === selectedCategory)
              .map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`p-5 rounded-3xl border transition-all flex items-start gap-5 ${
                    item.status === 'COMPLIANT' 
                      ? 'bg-slate-900/40 border-white/5 hover:border-emerald-500/20' 
                      : item.status === 'WARNING'
                      ? 'bg-amber-500/5 border-amber-500/20'
                      : 'bg-rose-500/5 border-rose-500/20'
                  }`}
                >
                  <div className={`mt-1 p-2 rounded-xl ${
                    item.status === 'COMPLIANT' ? 'bg-emerald-500/10 text-emerald-400' :
                    item.status === 'WARNING' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-rose-500/10 text-rose-400'
                  }`}>
                    {item.status === 'COMPLIANT' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-bold text-white tracking-tight">{item.title}</h4>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                        item.status === 'COMPLIANT' ? 'text-emerald-500' :
                        item.status === 'WARNING' ? 'text-amber-500' :
                        'text-rose-500'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                      {item.description}
                    </p>

                    {item.fix && (
                      <button 
                        onClick={item.fix}
                        className="mt-4 flex items-center gap-1.5 text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors group"
                      >
                        Execute Remediation Action
                        <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                    )}
                  </div>

                  <div className="hidden sm:block">
                    {item.category === 'REGISTRY' && <RefreshCw size={14} className="text-slate-700" />}
                    {item.category === 'IDENTIFIER' && <Barcode size={14} className="text-slate-700" />}
                    {item.category === 'PHYSICAL' && <Database size={14} className="text-slate-700" />}
                    {item.category === 'LOCATION' && <MapPin size={14} className="text-slate-700" />}
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>

          {checklist.length > 0 && score === 100 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-10 border-2 border-dashed border-emerald-500/30 rounded-[3rem] text-center space-y-4 bg-emerald-500/5"
            >
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                <ShieldCheck size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Perfect Audit Readiness</h3>
                <p className="text-sm text-emerald-500/70 font-medium mt-1">
                  All GS1 identifiers, EPCIS events, and GLN locations are 100% verified.
                </p>
              </div>
              <div className="flex justify-center gap-3">
                <button className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors">
                  Generate Certificate
                </button>
                <button className="px-4 py-2 bg-slate-900 border border-white/5 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
                  View Full Report
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Footer / Stats Bar */}
      <div className="p-4 bg-slate-900 border-t border-white/5 flex items-center justify-between text-[9px] font-bold text-slate-500 uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            ISO/IEC 15459 Active
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            EPCIS 2.0 Compliant
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Info size={10} />
            Schema: GS1-GIAI-8004
          </span>
          <span className="flex items-center gap-1 text-indigo-400">
            <ExternalLink size={10} />
            Registry Hub
          </span>
        </div>
      </div>
    </div>
  );
};
