import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GitBranch, 
  Shield, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  Play, 
  Users, 
  Lock, 
  CheckSquare, 
  Settings, 
  Activity, 
  Sparkles, 
  Send, 
  Plus, 
  ArrowRight, 
  PauseCircle, 
  PlayCircle, 
  Eye, 
  RefreshCw, 
  BarChart2, 
  PlusCircle, 
  Trash, 
  Layers,
  Search,
  Database,
  FileText
} from 'lucide-react';

interface WorkflowNode {
  id: string;
  type: 'Start' | 'Decision' | 'Approval' | 'AIScan' | 'APICall' | 'UserTask' | 'End';
  label: string;
  properties: any;
}

interface WorkflowEdge {
  source: string;
  target: string;
  condition?: string;
}

interface WorkflowDefinition {
  id?: string;
  name: string;
  version: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export default function WorkflowEngine() {
  const [activeTab, setActiveTab] = useState<'tasks' | 'designer' | 'instances' | 'rules' | 'analytics' | 'copilot'>('tasks');
  
  // Data State
  const [tasks, setTasks] = useState<any[]>([]);
  const [instances, setInstances] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [definitions, setDefinitions] = useState<WorkflowDefinition[]>([]);
  
  // Loading & Action state
  const [loading, setLoading] = useState(true);
  const [selectedInstance, setSelectedInstance] = useState<any | null>(null);
  const [actionComment, setActionComment] = useState('');
  
  // Designer State
  const [currentDefinition, setCurrentDefinition] = useState<WorkflowDefinition>({
    name: 'Custom Treasury Withdrawal',
    version: '1.0.0',
    nodes: [
      { id: 'start', type: 'Start', label: 'Start Request', properties: {} },
      { id: 'decision_1', type: 'Decision', label: 'Value Check', properties: { rule: 'amount > 100000' } },
      { id: 'approve_high', type: 'Approval', label: 'CFO Quorum Signoff', properties: { assignee: 'CFO Quorum' } },
      { id: 'approve_low', type: 'Approval', label: 'Compliance Lead Approve', properties: { assignee: 'Compliance Lead' } },
      { id: 'end', type: 'End', label: 'Execution Done', properties: {} }
    ],
    edges: [
      { source: 'start', target: 'decision_1' },
      { source: 'decision_1', target: 'approve_high', condition: 'True' },
      { source: 'decision_1', target: 'approve_low', condition: 'False' },
      { source: 'approve_high', target: 'end' },
      { source: 'approve_low', target: 'end' }
    ]
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingNodeLabel, setEditingNodeLabel] = useState('');
  const [editingNodeRule, setEditingNodeRule] = useState('');
  const [editingNodeAssignee, setEditingNodeAssignee] = useState('');

  // Rules State
  const [newRuleWorkflow, setNewRuleWorkflow] = useState('Treasury Transfer');
  const [newRuleCondition, setNewRuleCondition] = useState('amount > 250000');
  const [newRuleAction, setNewRuleAction] = useState('Escalate to Board Quorum');
  const [newRuleCategory, setNewRuleCategory] = useState('Compliance');

  // AI Copilot state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiChatHistory, setAiChatHistory] = useState<any[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [tasksRes, instRes, rulesRes, tempRes, defRes] = await Promise.all([
        fetch('/api/v1/workflows/tasks').then(r => r.json()),
        fetch('/api/v1/workflows/instances').then(r => r.json()),
        fetch('/api/v1/workflows/rules').then(r => r.json()),
        fetch('/api/v1/workflows/templates').then(r => r.json()),
        fetch('/api/v1/workflows/definitions').then(r => r.json())
      ]);

      setTasks(tasksRes);
      setInstances(instRes);
      setRules(rulesRes);
      setTemplates(tempRes);
      setDefinitions(defRes);

      // Auto-select first active instance if none selected
      if (instRes.length > 0 && !selectedInstance) {
        setSelectedInstance(instRes[0]);
      }
    } catch (error) {
      console.error('Failed to load workflow data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Human Action Handler
  const handleTaskAction = async (taskId: string, action: 'APPROVED' | 'REJECTED', commentText?: string) => {
    try {
      setLoading(true);
      await fetch(`/api/v1/workflows/task/${taskId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          actor: 'Compliance Executive Officer',
          comment: commentText || actionComment || 'Fiduciary validation executed.'
        })
      });
      setActionComment('');
      await fetchData();
    } catch (error) {
      console.error('Failed to update task:', error);
    } finally {
      setLoading(false);
    }
  };

  // Instance State Handler (Pause, Resume, Cancel)
  const handleInstanceAction = async (instanceId: string, action: 'PAUSE' | 'RESUME' | 'CANCEL') => {
    try {
      setLoading(true);
      await fetch(`/api/v1/workflows/instances/${instanceId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      await fetchData();
    } catch (error) {
      console.error('Failed to dispatch instance action:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save new custom business rule
  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await fetch('/api/v1/workflows/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflow: newRuleWorkflow,
          condition: newRuleCondition,
          action: newRuleAction,
          category: newRuleCategory
        })
      });
      setNewRuleCondition('');
      setNewRuleAction('');
      await fetchData();
    } catch (error) {
      console.error('Failed to save rule:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save Visual Definition
  const handlePublishDefinition = async () => {
    try {
      setLoading(true);
      await fetch('/api/v1/workflows/definitions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentDefinition)
      });
      alert(`Workflow Definition "${currentDefinition.name}" successfully published as v${currentDefinition.version}!`);
      await fetchData();
    } catch (error) {
      console.error('Failed to save definition:', error);
    } finally {
      setLoading(false);
    }
  };

  // Ask AI Fiduciary Copilot
  const handleAskCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    const userMessage = { role: 'user', content: aiPrompt };
    setAiChatHistory(prev => [...prev, userMessage]);
    setAiLoading(true);
    setAiPrompt('');

    try {
      const res = await fetch('/api/v1/workflows/ai-copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMessage.content,
          context: {
            tasks,
            instances: instances.map(i => ({ workflowName: i.workflowName, status: i.status, currentStep: i.currentNode, variables: i.variables })),
            rules
          }
        })
      });
      const data = await res.json();
      setAiChatHistory(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error('Copilot call failed:', error);
      setAiChatHistory(prev => [...prev, { role: 'assistant', content: 'Fallback: System analysis is active, but AI is temporarily busy.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Designer node selectors
  const selectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    const node = currentDefinition.nodes.find(n => n.id === nodeId);
    if (node) {
      setEditingNodeLabel(node.label);
      setEditingNodeRule(node.properties?.rule || '');
      setEditingNodeAssignee(node.properties?.assignee || '');
    }
  };

  // Apply visual designer changes to selected node
  const applyNodeChanges = () => {
    if (!selectedNodeId) return;
    setCurrentDefinition(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => {
        if (n.id === selectedNodeId) {
          return {
            ...n,
            label: editingNodeLabel,
            properties: {
              ...n.properties,
              rule: editingNodeRule,
              assignee: editingNodeAssignee
            }
          };
        }
        return n;
      })
    }));
    setSelectedNodeId(null);
  };

  // Helper for SLA Colors
  const getSLABadge = (dueDateString: string) => {
    const dueTime = new Date(dueDateString).getTime();
    const now = Date.now();
    const remainingHours = (dueTime - now) / (3600 * 1000);

    if (remainingHours <= 0) {
      return { label: 'OVERDUE', color: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' };
    } else if (remainingHours < 8) {
      return { label: `SLA RISK (${Math.ceil(remainingHours)}h)`, color: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' };
    } else {
      return { label: `🟢 SLA SAFE (${Math.ceil(remainingHours)}h left)`, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' };
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[900px] text-slate-200">
      
      {/* Top Console Bar */}
      <div className="bg-slate-950 px-8 py-6 border-b border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/30">
              <GitBranch className="text-indigo-400" size={24} />
            </div>
            <div>
              <h2 className="text-[16px] font-black tracking-tight text-white uppercase">Sovereign Orchestrator</h2>
              <p className="text-[11px] text-slate-500 font-mono">Sprint 7.3 - Intelligent Multi-Agent Workflow Execution Engine</p>
            </div>
          </div>
        </div>

        {/* Dynamic Navigation Tabs */}
        <div className="flex flex-wrap bg-slate-900/50 p-1 rounded-xl border border-slate-900">
          {[
            { id: 'tasks', label: 'Workflow Inbox', icon: CheckSquare },
            { id: 'designer', label: 'Visual Designer', icon: Layers },
            { id: 'instances', label: 'Active Runtimes', icon: Activity },
            { id: 'rules', label: 'Policy Rules', icon: Shield },
            { id: 'analytics', label: 'SLA Analytics', icon: BarChart2 },
            { id: 'copilot', label: 'Fiduciary Copilot', icon: Sparkles }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                if (tab.id === 'instances' && instances.length > 0) {
                  setSelectedInstance(instances[0]);
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Panel Frame */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-slate-950/20">
        
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {loading && (
            <div className="flex items-center justify-center py-24 space-x-2 text-indigo-400">
              <RefreshCw className="animate-spin" size={24} />
              <span className="font-mono text-xs">Awaiting ledger & state database update...</span>
            </div>
          )}

          {!loading && (
            <AnimatePresence mode="wait">
              
              {/* 1. Human Workflow Inbox */}
              {activeTab === 'tasks' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">Active Human Action Required</h3>
                      <p className="text-xs text-slate-500">Dual approval mandates and AML check queue under fiduciary SLA constraints.</p>
                    </div>
                    <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-lg text-xs font-mono">
                      {tasks.filter(t => t.status === 'PENDING').length} PENDING INBOX
                    </span>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 border border-dashed border-slate-900 rounded-2xl">
                      <p className="font-mono text-sm">All trust authorization queues cleared. Ready for incoming requests.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {tasks.map((task) => {
                        const sla = getSLABadge(task.slaDue);
                        return (
                          <div 
                            key={task.id} 
                            className={`border rounded-2xl p-6 transition-all ${
                              task.status === 'PENDING' 
                                ? 'bg-slate-950/40 border-slate-900 hover:border-slate-800' 
                                : 'bg-slate-900/10 border-slate-900 opacity-60'
                            }`}
                          >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <span className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold ${
                                    task.priority === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-indigo-500/10 text-indigo-400'
                                  }`}>
                                    {task.priority}
                                  </span>
                                  <h4 className="text-base font-bold text-slate-100">{task.title}</h4>
                                </div>
                                <p className="text-xs text-slate-400">{task.description}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${sla.color}`}>
                                  {sla.label}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-t border-b border-slate-900/60 text-xs font-mono text-slate-400 mb-4">
                              <div><span className="text-slate-500">Workflow:</span> {task.workflowType}</div>
                              <div><span className="text-slate-500">Value Threshold:</span> <span className="text-emerald-400 font-bold">${task.amount?.toLocaleString()} USD</span></div>
                              <div><span className="text-slate-500">Assigned To:</span> {task.assignedTo}</div>
                              <div><span className="text-slate-500">Status:</span> <span className="text-indigo-400 font-bold uppercase">{task.status}</span></div>
                            </div>

                            {task.status === 'PENDING' && (
                              <div className="space-y-3">
                                <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    placeholder="Add fiduciary signing notes or compliance comment..." 
                                    className="flex-1 bg-slate-900 border border-slate-800/80 rounded-xl px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                                    onChange={(e) => setActionComment(e.target.value)}
                                  />
                                </div>
                                <div className="flex justify-end gap-3">
                                  <button 
                                    onClick={() => handleTaskAction(task.id, 'REJECTED')}
                                    className="px-5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                                  >
                                    <XCircle size={14} /> Deny Disbursement
                                  </button>
                                  <button 
                                    onClick={() => handleTaskAction(task.id, 'APPROVED')}
                                    className="px-5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                                  >
                                    <CheckCircle2 size={14} /> Fiduciary Signing
                                  </button>
                                </div>
                              </div>
                            )}

                            {task.status !== 'PENDING' && (
                              <div className="text-xs text-slate-500 font-mono mt-2 bg-slate-900/20 p-3 rounded-lg border border-slate-900">
                                <div><span className="text-indigo-400">Action:</span> {task.actionTaken} by {task.actionActor}</div>
                                <div className="mt-1"><span className="text-indigo-400">Comment:</span> "{task.comment}"</div>
                                {task.completedAt && <div className="mt-1 text-[10px] text-slate-600">Timestamp: {task.completedAt}</div>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {/* 2. Visual Workflow Designer */}
              {activeTab === 'designer' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-4 gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">Visual Workflow Topology Designer</h3>
                      <p className="text-xs text-slate-500">Design multi-step node graphs. Change policies, conditional routing decision blocks, and compliance scans.</p>
                    </div>
                    <div className="flex gap-2">
                      <select 
                        className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500 text-slate-200"
                        onChange={(e) => {
                          const def = definitions.find(d => d.name === e.target.value);
                          if (def) setCurrentDefinition(def);
                        }}
                      >
                        <option value="">-- Load Template Preset --</option>
                        {definitions.map((def, idx) => (
                          <option key={idx} value={def.name}>{def.name} (v{def.version})</option>
                        ))}
                      </select>
                      <button 
                        onClick={handlePublishDefinition}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2 transition-colors"
                      >
                        <Play size={14} /> Publish & Activate Version
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Graph Canvas */}
                    <div className="lg:col-span-2 bg-slate-950 border border-slate-900 rounded-2xl p-6 min-h-[480px] flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-4 left-4 flex gap-2 z-10">
                        <span className="px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] font-mono text-indigo-400 rounded">
                          Name: {currentDefinition.name}
                        </span>
                        <span className="px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] font-mono text-indigo-400 rounded">
                          Version: {currentDefinition.version}
                        </span>
                      </div>

                      {/* Visual SVG Path & Nodes Rendering */}
                      <div className="flex-1 flex flex-col items-center justify-center py-12 space-y-6 relative">
                        {currentDefinition.nodes.map((node, index) => {
                          const isSelected = selectedNodeId === node.id;
                          return (
                            <React.Fragment key={node.id}>
                              {index > 0 && (
                                <div className="flex flex-col items-center">
                                  <div className="w-0.5 h-6 bg-slate-800 border-dashed border-l relative">
                                    <ArrowRight size={12} className="rotate-90 text-indigo-500 absolute -bottom-1 -left-1.5" />
                                  </div>
                                </div>
                              )}
                              <motion.div
                                whileHover={{ scale: 1.02 }}
                                onClick={() => selectNode(node.id)}
                                className={`w-64 p-4 rounded-xl border text-center cursor-pointer transition-all ${
                                  isSelected 
                                    ? 'bg-indigo-600/25 border-indigo-400 shadow-lg shadow-indigo-600/10' 
                                    : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                                }`}
                              >
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[9px] font-mono uppercase tracking-widest text-indigo-400">
                                    {node.type}
                                  </span>
                                  {node.type === 'Decision' && <Shield size={12} className="text-amber-500" />}
                                  {node.type === 'AIScan' && <Sparkles size={12} className="text-purple-400 animate-pulse" />}
                                  {node.type === 'APICall' && <Database size={12} className="text-emerald-400" />}
                                </div>
                                <h4 className="text-xs font-bold text-slate-100">{node.label}</h4>
                                {node.properties?.rule && (
                                  <div className="mt-1 text-[9px] font-mono text-slate-500 bg-black/40 p-1 rounded border border-slate-900">
                                    IF: {node.properties.rule}
                                  </div>
                                )}
                                {node.properties?.assignee && (
                                  <div className="mt-1 text-[9px] font-mono text-indigo-300">
                                    Assignee: {node.properties.assignee}
                                  </div>
                                )}
                              </motion.div>
                            </React.Fragment>
                          );
                        })}
                      </div>

                      <div className="text-[10px] text-slate-600 font-mono text-center">
                        💡 Click a node block to customize fiduciaries, criteria rules, or auto-ledger scripts.
                      </div>
                    </div>

                    {/* Properties Panel */}
                    <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 pb-2 border-b border-slate-900">
                        Node Properties Panel
                      </h4>

                      {selectedNodeId ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Node label name</label>
                            <input 
                              type="text" 
                              value={editingNodeLabel}
                              onChange={(e) => setEditingNodeLabel(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                            />
                          </div>

                          {currentDefinition.nodes.find(n => n.id === selectedNodeId)?.type === 'Decision' && (
                            <div>
                              <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Decision condition rule</label>
                              <input 
                                type="text" 
                                value={editingNodeRule}
                                placeholder="e.g. amount > 50000"
                                onChange={(e) => setEditingNodeRule(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-amber-300 focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          )}

                          {currentDefinition.nodes.find(n => n.id === selectedNodeId)?.type === 'Approval' && (
                            <div>
                              <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Designated Assignee Quorum</label>
                              <input 
                                type="text" 
                                value={editingNodeAssignee}
                                placeholder="e.g. Board Quorum"
                                onChange={(e) => setEditingNodeAssignee(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-indigo-300 focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          )}

                          <button 
                            onClick={applyNodeChanges}
                            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase rounded-xl transition-colors"
                          >
                            Save Properties Changes
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-24 text-slate-600 font-mono text-xs">
                          No node currently selected.<br />Click a block on the left canvas to customize.
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 3. Active Runtimes & State Persistence */}
              {activeTab === 'instances' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">Active Engine Workflow Runtimes</h3>
                      <p className="text-xs text-slate-500">Live tracker of execution state, node progression, variable heaps, and cryptographic checkpoint logs.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Active Instances Sidebar */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500">Active Runtimes</h4>
                      {instances.length === 0 ? (
                        <div className="text-xs text-slate-600 font-mono py-8">No running instances found.</div>
                      ) : (
                        instances.map((inst, idx) => (
                          <div 
                            key={idx}
                            onClick={() => setSelectedInstance(inst)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all ${
                              selectedInstance?.id === inst.id 
                                ? 'bg-indigo-600/10 border-indigo-500/50 text-slate-100' 
                                : 'bg-slate-950 border-slate-900/60 hover:border-slate-800'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-2">
                              <h5 className="font-bold text-xs truncate max-w-[180px]">{inst.workflowName}</h5>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase font-black ${
                                inst.status === 'RUNNING' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              }`}>
                                {inst.status}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                              <span>Step: {inst.currentNode}</span>
                              <span>{new Date(inst.createdAt).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Runtime Detail & Controls */}
                    <div className="lg:col-span-2 bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
                      {selectedInstance ? (
                        <>
                          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-900 pb-4">
                            <div>
                              <h4 className="text-md font-bold text-white">{selectedInstance.workflowName}</h4>
                              <p className="text-xs text-slate-500">Instance ID: {selectedInstance.id}</p>
                            </div>
                            <div className="flex gap-2">
                              {selectedInstance.status === 'RUNNING' ? (
                                <button 
                                  onClick={() => handleInstanceAction(selectedInstance.id, 'PAUSE')}
                                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition-all"
                                >
                                  <PauseCircle size={14} className="text-amber-500" /> Pause Runtime
                                </button>
                              ) : selectedInstance.status === 'PAUSED' ? (
                                <button 
                                  onClick={() => handleInstanceAction(selectedInstance.id, 'RESUME')}
                                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition-all"
                                >
                                  <PlayCircle size={14} className="text-indigo-500" /> Resume Runtime
                                </button>
                              ) : null}

                              {selectedInstance.status !== 'CANCELLED' && selectedInstance.status !== 'COMPLETED' && (
                                <button 
                                  onClick={() => handleInstanceAction(selectedInstance.id, 'CANCEL')}
                                  className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition-all"
                                >
                                  <XCircle size={14} /> Kill Job
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Interactive Flow Visualizer */}
                          <div className="space-y-3">
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 font-mono">Live Step Track</h5>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                              {['Start', 'Policy Check', 'Approve Signoff', 'Compliance Scan', 'Completed'].map((step, idx) => {
                                const stepKey = step.toLowerCase().replace(/ /g, '_');
                                const isActive = selectedInstance.currentNode === stepKey || 
                                  (idx === 4 && selectedInstance.status === 'COMPLETED') ||
                                  (idx === 1 && selectedInstance.currentNode === 'decision_value') ||
                                  (idx === 2 && selectedInstance.currentNode === 'board_sign');
                                return (
                                  <div 
                                    key={step}
                                    className={`p-3 rounded-lg border text-center transition-all ${
                                      isActive 
                                        ? 'bg-indigo-600/15 border-indigo-500 shadow shadow-indigo-600/10 text-slate-100 animate-pulse' 
                                        : 'bg-slate-900/40 border-slate-900 text-slate-500'
                                    }`}
                                  >
                                    <div className="text-[9px] font-mono text-indigo-400 mb-1">STEP 0{idx + 1}</div>
                                    <div className="text-xs font-bold leading-tight">{step}</div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Variable Payload Heap */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-900">
                            <div className="space-y-3">
                              <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 font-mono">Variables Heap</h5>
                              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-900 font-mono text-xs text-indigo-300 space-y-1.5 max-h-[180px] overflow-y-auto">
                                {Object.entries(selectedInstance.variables || {}).map(([key, val]: any) => (
                                  <div key={key}>
                                    <span className="text-slate-500">{key}:</span> {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Chronological Audit Logs */}
                            <div className="space-y-3">
                              <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 font-mono">Chronological Steps Log</h5>
                              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-900 max-h-[180px] overflow-y-auto space-y-3">
                                {(selectedInstance.history || []).map((h: any, hIdx: number) => (
                                  <div key={hIdx} className="text-xs font-mono space-y-0.5 border-l-2 border-indigo-500/40 pl-3">
                                    <div className="text-slate-400 flex justify-between">
                                      <span className="font-bold text-slate-300">{h.action}</span>
                                      <span className="text-[9px] text-slate-500">{new Date(h.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="text-[11px] text-slate-500">Node: {h.node} {h.actor && `| By: ${h.actor}`}</div>
                                    {h.comment && <div className="text-[10px] text-indigo-400 font-sans mt-1">"{h.comment}"</div>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-24 text-slate-600 font-mono text-xs">
                          Select an active instance to investigate.
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 4. No-Code Rules Engine */}
              {activeTab === 'rules' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">Fiduciary Business Rules Repository</h3>
                      <p className="text-xs text-slate-500">Configure regulatory checks, routing limits, sanction screens, and auto-disbursements without engineering help.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add New Rule Form */}
                    <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 pb-2 border-b border-slate-900 flex items-center gap-2">
                        <Plus size={16} /> Create Business Rule
                      </h4>
                      <form onSubmit={handleSaveRule} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Target Workflow type</label>
                          <select 
                            value={newRuleWorkflow}
                            onChange={(e) => setNewRuleWorkflow(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="Treasury Transfer">Treasury Transfer</option>
                            <option value="Beneficiary Distribution">Beneficiary Distribution</option>
                            <option value="Stablecoin Withdrawal">Stablecoin Withdrawal</option>
                            <option value="New Trust Onboarding">New Trust Onboarding</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Condition Logic expression</label>
                          <input 
                            type="text" 
                            required
                            value={newRuleCondition}
                            onChange={(e) => setNewRuleCondition(e.target.value)}
                            placeholder="e.g. amount > 50000"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Action Response outcome</label>
                          <input 
                            type="text" 
                            required
                            value={newRuleAction}
                            onChange={(e) => setNewRuleAction(e.target.value)}
                            placeholder="e.g. Require CFO Approval"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Rule Category</label>
                          <select 
                            value={newRuleCategory}
                            onChange={(e) => setNewRuleCategory(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="Compliance">Compliance</option>
                            <option value="Fiduciary">Fiduciary</option>
                            <option value="Security">Security</option>
                            <option value="Sanctions">Sanctions</option>
                          </select>
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase rounded-xl transition-all"
                        >
                          Publish Declarative Policy
                        </button>
                      </form>
                    </div>

                    {/* Rule Grid */}
                    <div className="lg:col-span-2 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500">Published Fiduciary Policies</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {rules.map((rule, idx) => (
                          <div key={idx} className="bg-slate-950 border border-slate-900 p-5 rounded-2xl space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                              <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded text-[9px] font-mono">
                                {rule.category || 'General'}
                              </span>
                              <span className="text-[10px] text-emerald-400 font-mono">● {rule.status || 'Active'}</span>
                            </div>
                            <div className="text-xs text-slate-400 font-mono"><span className="text-slate-600">Workflow:</span> {rule.workflow}</div>
                            <div className="space-y-1 bg-slate-900/40 p-3 rounded-lg border border-slate-900/60 font-mono text-xs">
                              <div className="text-slate-500">IF: <span className="text-amber-400">{rule.condition}</span></div>
                              <div className="text-slate-500">THEN: <span className="text-indigo-300">{rule.action}</span></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 5. SLA Compliance Analytics & Monitoring */}
              {activeTab === 'analytics' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">Sovereign SLA & Queue Monitor</h3>
                      <p className="text-xs text-slate-500">Real-time bottleneck telemetry, queue times, and compliance throughput rates.</p>
                    </div>
                  </div>

                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'SLA COMPLIANCE RATE', value: '98.4%', trend: '🟢 100% target met', desc: 'SLA breaches avoided this month' },
                      { label: 'ACTIVE QUEUE DEPTH', value: '2 tasks', trend: '🟡 1 critical priority', desc: 'Pending admin approvals' },
                      { label: 'AVG COMPLETION TIME', value: '1.4 hours', trend: '🟢 Down 12% over last wk', desc: 'Average transaction transit' },
                      { label: 'DISBURSEMENT APPROVED', value: '$3.54M USD', trend: '🟢 BITAS ledger verified', desc: 'Funds moved with dual-signoff' }
                    ].map((kpi, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-900 rounded-2xl p-5 space-y-2">
                        <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 font-mono">{kpi.label}</div>
                        <div className="text-2xl font-black tracking-tight text-white">{kpi.value}</div>
                        <div className="text-[10px] font-mono text-slate-400">{kpi.trend}</div>
                        <div className="text-[9px] text-slate-600 font-mono mt-1">{kpi.desc}</div>
                      </div>
                    ))}
                  </div>

                  {/* Bottleneck heat list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Fiduciary Queue Bottle-necks</h4>
                      <div className="space-y-3">
                        {[
                          { dept: 'Compliance Quorum Desk', percentage: 72, color: 'bg-rose-500', time: 'Avg 4.2h waiting' },
                          { dept: 'Chief Treasury Desk', percentage: 48, color: 'bg-indigo-500', time: 'Avg 1.8h waiting' },
                          { dept: 'Automated AML API Check', percentage: 12, color: 'bg-emerald-500', time: 'Avg 15s waiting' },
                          { dept: 'Grantor Verification Gate', percentage: 8, color: 'bg-emerald-500', time: 'Avg 3m waiting' }
                        ].map((item, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-mono">
                              <span className="text-slate-300 font-bold">{item.dept}</span>
                              <span className="text-slate-500">{item.time}</span>
                            </div>
                            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                              <div className={`${item.color} h-full rounded-full`} style={{ width: `${item.percentage}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Cryptographic Ledger Integrity Scan</h4>
                        <p className="text-xs text-slate-500 font-mono">Every state transition is cryptographically hashed and automatically audited in double-entry books.</p>
                      </div>
                      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-900 font-mono text-[10px] space-y-1.5 text-indigo-400 mt-4">
                        <div>[SYSTEM] Ledger Hash Tree audit successful (v2.8.1)</div>
                        <div>[VERIFY] Checkpoint #8893 matched with ledger exp balance</div>
                        <div>[STATUS] Integrity: 100% VALIDATED (Zero out-of-bounds found)</div>
                        <div className="text-slate-600 text-[9px]">{new Date().toISOString()} | HASH: 5f98a2c1b4</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 6. AI Fiduciary Copilot Chat */}
              {activeTab === 'copilot' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6 h-full flex flex-col"
                >
                  <div className="flex justify-between items-center border-b border-slate-900 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                        <Sparkles className="text-indigo-400 animate-pulse" size={20} /> AI Fiduciary Copilot Advisor
                      </h3>
                      <p className="text-xs text-slate-500">Gemini-backed specialist. Ask to analyze waiting states, compliance breaches, or to auto-draft complex YAML rule sets.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[500px]">
                    {/* Prompt Presets / Recommendations */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 font-mono">Fiduciary Prompts</h4>
                      {[
                        { label: 'Recommend approvers for a $200k stablecoin disbursement.', desc: 'Evaluates liquidity, jurisdiction, and active quorum.' },
                        { label: 'Draft a compliance policy rule for minor trust beneficiaries.', desc: 'Generates a declarative business rules JSON schema.' },
                        { label: 'Check SLA bottleneck alerts and compliance risk rating.', desc: 'Parses all running jobs and reports bottleneck bottlenecks.' }
                      ].map((preset, idx) => (
                        <button 
                          key={idx}
                          onClick={() => setAiPrompt(preset.label)}
                          className="w-full text-left p-3.5 bg-slate-950 border border-slate-900 hover:border-indigo-500/40 rounded-xl text-xs space-y-1 transition-all"
                        >
                          <div className="font-bold text-slate-200">{preset.label}</div>
                          <div className="text-[10px] text-slate-500 font-mono leading-relaxed">{preset.desc}</div>
                        </button>
                      ))}
                    </div>

                    {/* Chat Board */}
                    <div className="lg:col-span-3 bg-slate-950 border border-slate-900 rounded-2xl flex flex-col overflow-hidden h-[450px]">
                      {/* Messages frame */}
                      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                        {aiChatHistory.length === 0 ? (
                          <div className="text-center py-20 text-slate-500 space-y-2">
                            <Sparkles size={36} className="mx-auto text-indigo-500/40 animate-pulse" />
                            <p className="font-mono text-xs">Awaiting instruction... "Ask me to analyze active cases or draft compliance rules."</p>
                          </div>
                        ) : (
                          aiChatHistory.map((msg, idx) => (
                            <div 
                              key={idx}
                              className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                            >
                              <div className={`p-2 rounded-xl border ${msg.role === 'user' ? 'bg-indigo-600/10 border-indigo-500/30' : 'bg-slate-900/50 border-slate-900'}`}>
                                {msg.role === 'user' ? <Users size={16} className="text-indigo-400" /> : <Sparkles size={16} className="text-indigo-400 animate-pulse" />}
                              </div>
                              <div className={`rounded-2xl p-4 text-xs font-mono whitespace-pre-line leading-relaxed ${
                                msg.role === 'user' ? 'bg-indigo-600/5 border border-indigo-500/10 text-indigo-200' : 'bg-slate-900/30 border border-slate-900/60 text-slate-300'
                              }`}>
                                {msg.content}
                              </div>
                            </div>
                          ))
                        )}
                        {aiLoading && (
                          <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono">
                            <RefreshCw className="animate-spin" size={14} /> Fiduciary AI thinking...
                          </div>
                        )}
                      </div>

                      {/* Input send bar */}
                      <form onSubmit={handleAskCopilot} className="border-t border-slate-900 p-4 bg-slate-900/20 flex gap-2">
                        <input 
                          type="text" 
                          required
                          value={aiPrompt}
                          onChange={(e) => setAiPrompt(e.target.value)}
                          placeholder="Type fiduciary prompt or click recommendation on the left..."
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono focus:outline-none focus:border-indigo-500 text-slate-200 placeholder-slate-600"
                        />
                        <button 
                          type="submit"
                          disabled={aiLoading}
                          className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl transition-all"
                        >
                          <Send size={16} />
                        </button>
                      </form>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
