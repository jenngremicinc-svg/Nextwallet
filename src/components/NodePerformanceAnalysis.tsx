import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Activity, 
  ShieldAlert, 
  Zap, 
  Clock, 
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Mail,
  Sliders,
  Settings2,
  CheckCircle2,
  Plus,
  Trash2,
  Globe
} from 'lucide-react';
import { NodeMapWidget } from './NodeMapWidget';

interface PerformanceData {
  time: string;
  latency: number;
  uptime: number;
  load: number;
  failureRisk: number;
}

interface NodePerformanceAnalysisProps {
  nodes: any[];
  onUpdateThreshold: (nodeId: string, threshold: number) => void;
  alertRules: any[];
  onAddRule: (rule: any) => void;
  onRemoveRule: (id: string) => void;
  onToggleRule: (id: string) => void;
}

export default function NodePerformanceAnalysis({ 
  nodes, 
  onUpdateThreshold,
  alertRules,
  onAddRule,
  onRemoveRule,
  onToggleRule
}: NodePerformanceAnalysisProps) {
  const selectedNode = nodes[0] || {};
  const history = selectedNode.latencyHistory || [];

  const [showRuleModal, setShowRuleModal] = React.useState(false);
  const [newRuleName, setNewRuleName] = React.useState('Critical Overload');
  const [ruleLatency, setRuleLatency] = React.useState(150);
  const [ruleLoad, setRuleLoad] = React.useState(80);
  const [ruleCondition, setRuleCondition] = React.useState<'AND' | 'OR'>('AND');

  const handleAddRule = () => {
    onAddRule({
      id: Math.random().toString(36).substr(2, 9),
      name: newRuleName,
      latency: ruleLatency,
      load: ruleLoad,
      condition: ruleCondition,
      enabled: true
    });
    setShowRuleModal(false);
  };

  // Generate pseudo-historical data based on node latency history
  const chartData = useMemo(() => {
    return history.map((val: number, i: number) => ({
      time: `${i}m ago`,
      latency: val,
      uptime: 99.8 + (Math.random() * 0.2),
      load: 20 + (Math.random() * 30),
      failureRisk: Math.max(0, (val / 500) * 100 + (Math.random() * 5))
    }));
  }, [history]);

  const barData = useMemo(() => {
    return nodes.map(node => {
      const loadVal = parseInt(node.load) || 0;
      // Simulate CPU usage slightly offset from load
      const cpuVal = Math.min(100, loadVal + (Math.random() * 20 - 10));
      return {
        name: node.id,
        load: loadVal,
        cpu: cpuVal,
        total: loadVal + cpuVal
      };
    });
  }, [nodes]);

  const stats = useMemo(() => {
    const avgLatency = history.reduce((a: number, b: number) => a + b, 0) / (history.length || 1);
    const maxLatency = Math.max(...history, 0);
    const reliability = 99.95 - (maxLatency > 300 ? 0.05 : 0);
    return { avgLatency, maxLatency, reliability };
  }, [history]);

  const [selectedNodeIds, setSelectedNodeIds] = React.useState<string[]>([]);
  const [isRebooting, setIsRebooting] = React.useState(false);
  const [rebootProgress, setRebootProgress] = React.useState(0);

  const toggleNodeSelection = (id: string) => {
    setSelectedNodeIds(prev => 
      prev.includes(id) ? prev.filter(nodeId => nodeId !== id) : [...prev, id]
    );
  };

  const selectAllHighLatency = () => {
    const highLatencyIds = nodes
      .filter(n => (parseInt(n.latency) || 0) > (n.latencyThreshold || 50))
      .map(n => n.id);
    setSelectedNodeIds(highLatencyIds);
  };

  const handleBulkReboot = () => {
    if (selectedNodeIds.length === 0) return;
    setIsRebooting(true);
    setRebootProgress(0);
    
    const interval = setInterval(() => {
      setRebootProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsRebooting(false);
            setSelectedNodeIds([]);
          }, 1000);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  const [emailStatus, setEmailStatus] = React.useState<'idle' | 'sending' | 'sent'>('idle');

  const triggerReport = () => {
    setEmailStatus('sending');
    setTimeout(() => setEmailStatus('sent'), 1500);
    setTimeout(() => setEmailStatus('idle'), 4000);
  };

  return (
    <div className="space-y-6 pb-20" id="node-performance-analysis">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
              <Activity size={18} />
            </div>
            <span className="flex items-center gap-1 text-[10px] font-black text-emerald-500 uppercase font-mono">
              <ArrowUpRight size={10} /> 0.2%
            </span>
          </div>
          <p className="text-[10px] text-slate-500 uppercase font-mono mt-3">Avg Cluster Latency</p>
          <p className="text-2xl font-black text-white font-mono mt-1">{stats.avgLatency.toFixed(1)}<span className="text-xs text-slate-500 ml-1">ms</span></p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
              <Zap size={18} />
            </div>
            <span className="flex items-center gap-1 text-[10px] font-black text-indigo-500 uppercase font-mono">
              STABLE
            </span>
          </div>
          <p className="text-[10px] text-slate-500 uppercase font-mono mt-3">Cluster Reliability</p>
          <p className="text-2xl font-black text-white font-mono mt-1">{stats.reliability.toFixed(2)}<span className="text-xs text-slate-500 ml-1">%</span></p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500">
              <ShieldAlert size={18} />
            </div>
            <span className="flex items-center gap-1 text-[10px] font-black text-rose-500 uppercase font-mono">
              <ArrowDownRight size={10} /> LOW
            </span>
          </div>
          <p className="text-[10px] text-slate-500 uppercase font-mono mt-3">Mean Failure Time</p>
          <p className="text-2xl font-black text-white font-mono mt-1">428<span className="text-xs text-slate-500 ml-1">hrs</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Latency History Chart */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <TrendingUp size={16} className="text-indigo-400" /> Latency & Risk Trends
            </h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                <span className="text-[10px] text-slate-500 font-mono uppercase">Latency</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-rose-500 rounded-full" />
                <span className="text-[10px] text-slate-500 font-mono uppercase">Risk</span>
              </div>
            </div>
          </div>

          <ResponsiveContainer width="100%" height="85%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#475569" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                reversed
              />
              <YAxis 
                stroke="#475569" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => `${value}ms`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                itemStyle={{ fontSize: '10px', textTransform: 'uppercase', fontFamily: 'monospace' }}
                labelStyle={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}
              />
              <Area 
                type="monotone" 
                dataKey="latency" 
                stroke="#6366f1" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorLatency)" 
              />
              <Area 
                type="monotone" 
                dataKey="failureRisk" 
                stroke="#f43f5e" 
                strokeWidth={2}
                strokeDasharray="5 5"
                fillOpacity={1} 
                fill="url(#colorRisk)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Real-time CPU/Load Stacked Bar Chart */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <BarChart3 size={16} className="text-emerald-400" /> Real-time Node Resources
            </h3>
          </div>

          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#475569" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
              />
              <YAxis 
                stroke="#475569" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                itemStyle={{ fontSize: '10px', textTransform: 'uppercase', fontFamily: 'monospace' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontFamily: 'monospace', paddingTop: '20px' }} />
              <Bar dataKey="load" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} barSize={30} />
              <Bar dataKey="cpu" stackId="a" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Geographic Map Widget */}
        <div className="xl:col-span-2 h-[450px]">
          <NodeMapWidget nodes={nodes} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Threshold Configuration */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500">
                <Sliders size={18} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase font-mono tracking-wider">Per-Node Alert Triggers</h4>
                <p className="text-[10px] text-slate-500 font-mono italic">Calibrate sensitive latency thresholds for edge clusters.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {selectedNodeIds.length > 0 && (
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={handleBulkReboot}
                  disabled={isRebooting}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase font-mono transition-all flex items-center gap-2 ${
                    isRebooting 
                      ? 'bg-rose-500 text-white animate-pulse' 
                      : 'bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20'
                  }`}
                >
                  <Zap size={14} className={isRebooting ? 'animate-spin' : ''} />
                  {isRebooting ? `Rebooting (${rebootProgress}%)` : `Reboot Selected (${selectedNodeIds.length})`}
                </motion.button>
              )}
              <button 
                onClick={selectAllHighLatency}
                className="px-3 py-2 text-[9px] font-black text-slate-500 hover:text-white uppercase font-mono border border-slate-800 rounded-lg transition-colors"
              >
                Select High Latency
              </button>
            </div>
          </div>
          
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {nodes.map(node => {
              const currentLatency = parseInt(node.latency) || 0;
              const threshold = node.latencyThreshold || 50;
              const isOverThreshold = currentLatency > threshold;
              const isSelected = selectedNodeIds.includes(node.id);
              const isBeingRebooted = isRebooting && isSelected;

              return (
                <div 
                  key={node.id} 
                  className={`p-4 rounded-2xl space-y-3 transition-all duration-500 border relative overflow-hidden ${
                    isBeingRebooted
                      ? 'bg-rose-500/5 border-rose-500/40'
                      : isOverThreshold 
                        ? 'animate-[pulse-red_2s_ease-in-out_infinite] border-rose-500/50' 
                        : isSelected
                          ? 'bg-indigo-500/5 border-indigo-500/40'
                          : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  {isOverThreshold && !isBeingRebooted && (
                    <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none">
                      <div className="absolute top-2 right-2 text-rose-500/20">
                        <ShieldAlert size={48} strokeWidth={1} />
                      </div>
                    </div>
                  )}
                  
                  {isBeingRebooted && (
                    <div className="absolute inset-0 bg-rose-500/10 backdrop-blur-[1px] flex items-center justify-center z-10">
                      <div className="flex flex-col items-center gap-2">
                        <Activity size={24} className="text-rose-500 animate-spin" />
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest font-mono">Rebooting...</span>
                        <div className="w-32 h-1 bg-slate-900 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-rose-500" 
                            initial={{ width: 0 }}
                            animate={{ width: `${rebootProgress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleNodeSelection(node.id)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          isSelected 
                            ? 'bg-indigo-500 border-indigo-500 text-white' 
                            : 'bg-slate-900 border-slate-700 text-transparent hover:border-slate-500'
                        }`}
                      >
                        <CheckCircle2 size={12} />
                      </button>
                      <div className="flex flex-col">
                        <span className="text-[11px] font-black text-white font-mono uppercase leading-tight">{node.id}</span>
                        {isOverThreshold && (
                          <span className="text-[8px] font-black text-rose-500 uppercase mt-0.5">
                            Critical Latency Breach
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-indigo-400 font-mono font-bold">{threshold}ms limit</span>
                      <span className={`text-[9px] font-mono font-bold ${isOverThreshold ? 'text-rose-500' : 'text-slate-500'}`}>
                        Current: {node.latency}
                      </span>
                    </div>
                  </div>
                  <input 
                    type="range"
                    min="10"
                    max="500"
                    step="10"
                    value={threshold}
                    onChange={(e) => onUpdateThreshold(node.id, parseInt(e.target.value))}
                    className={`w-full h-1 rounded-lg appearance-none cursor-pointer transition-all ${
                      isOverThreshold ? 'bg-rose-900 accent-rose-500' : 'bg-slate-800 accent-indigo-500'
                    }`}
                  />
                  <div className="flex justify-between text-[8px] text-slate-600 font-mono uppercase">
                    <span>Sensitive (10ms)</span>
                    <span>Relaxed (500ms)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Multi-Metric Alert Configuration */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl col-span-1 xl:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500">
                <Settings2 size={18} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase font-mono tracking-wider">Adaureliusd Alerting Rules</h4>
                <p className="text-[10px] text-slate-500 font-mono italic">Combine multiple metrics for high-fidelity incident triggers.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowRuleModal(true)}
              className="px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-xl transition-all flex items-center gap-2 text-[10px] font-black uppercase font-mono"
            >
              <Plus size={14} /> Create Complex Rule
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alertRules.length === 0 ? (
              <div className="col-span-full py-12 text-center border border-dashed border-slate-800 rounded-2xl">
                <p className="text-[10px] text-slate-600 font-mono uppercase">No adaureliusd rules configured.</p>
              </div>
            ) : (
              alertRules.map(rule => (
                <div key={rule.id} className={`p-4 rounded-2xl border ${rule.enabled ? 'bg-slate-950 border-indigo-500/30' : 'bg-slate-950/50 border-slate-800 opacity-60'} space-y-3 transition-all`}>
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-white font-mono uppercase">{rule.name}</span>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onToggleRule(rule.id)}
                        className={`p-1.5 rounded-lg transition-colors ${rule.enabled ? 'text-indigo-400 bg-indigo-400/10' : 'text-slate-600 bg-slate-900'}`}
                      >
                        <Zap size={12} />
                      </button>
                      <button 
                        onClick={() => onRemoveRule(rule.id)}
                        className="p-1.5 text-slate-600 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="px-2 py-1 bg-slate-900 rounded-md text-[9px] font-mono text-slate-400">
                      LATENCY &gt; {rule.latency}ms
                    </div>
                    <div className="px-2 py-1 bg-slate-800 rounded-md text-[9px] font-mono text-indigo-400 font-bold">
                      {rule.condition}
                    </div>
                    <div className="px-2 py-1 bg-slate-900 rounded-md text-[9px] font-mono text-slate-400">
                      LOAD &gt; {rule.load}%
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Weekly Reporting Feature */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500">
                <Mail size={18} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase font-mono tracking-wider">Executive Reporting</h4>
                <p className="text-[10px] text-slate-500 font-mono italic">Automated uptime & maintenance summaries.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-slate-600">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-white uppercase font-mono">Last Report: July 1, 2026</p>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">Total Downtime: 0.04% • Maintenance: 12.4h</p>
                </div>
              </div>

              <div className="p-4 border border-dashed border-slate-800 rounded-2xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Report Interval</span>
                  <span className="text-[10px] text-indigo-400 font-mono uppercase">Weekly (Sunday 00:00)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Admin Recipient</span>
                  <span className="text-[10px] text-indigo-400 font-mono uppercase italic">sysadmin@vault.sentinel</span>
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={triggerReport}
            disabled={emailStatus !== 'idle'}
            className={`mt-6 w-full py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
              emailStatus === 'sent' 
                ? 'bg-emerald-500 text-white' 
                : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/20 active:scale-95'
            }`}
          >
            {emailStatus === 'idle' && <><Mail size={16} /> Trigger Weekly Summary Now</>}
            {emailStatus === 'sending' && <><Activity size={16} className="animate-spin" /> Compiling Telemetry...</>}
            {emailStatus === 'sent' && <><CheckCircle2 size={16} /> Report Dispatched Successfully</>}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showRuleModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-3xl w-full max-w-md shadow-2xl space-y-4"
            >
              <h4 className="text-md font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                <ShieldAlert size={18} className="text-rose-500" /> Configure Logic Trigger
              </h4>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Rule Name</label>
                  <input 
                    type="text" 
                    value={newRuleName}
                    onChange={e => setNewRuleName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Latency &gt; (ms)</label>
                    <input 
                      type="number" 
                      value={ruleLatency}
                      onChange={e => setRuleLatency(parseInt(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Load &gt; (%)</label>
                    <input 
                      type="number" 
                      value={ruleLoad}
                      onChange={e => setRuleLoad(parseInt(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Logic Gate</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setRuleCondition('AND')}
                      className={`py-2 rounded-xl text-[10px] font-black uppercase font-mono border transition-all ${ruleCondition === 'AND' ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                    >
                      AND (Both)
                    </button>
                    <button 
                      onClick={() => setRuleCondition('OR')}
                      className={`py-2 rounded-xl text-[10px] font-black uppercase font-mono border transition-all ${ruleCondition === 'OR' ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                    >
                      OR (Either)
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowRuleModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-800 text-slate-400 rounded-2xl text-xs font-black uppercase hover:bg-slate-700 transition-all"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={handleAddRule}
                    className="flex-1 px-4 py-3 bg-rose-500 text-white rounded-2xl text-xs font-black uppercase shadow-lg shadow-rose-500/20 hover:bg-rose-400 transition-all"
                  >
                    Commit Rule
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
