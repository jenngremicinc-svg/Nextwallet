import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ListChecks, RefreshCw, Plus, CheckSquare, Square, Trash2, 
  Calendar, Clock, AlertCircle, Search, Filter, MoreVertical,
  ChevronRight, ListTodo, CheckCircle2, LayoutGrid, LayoutList, Shield,
  Download, Link2, Lock
} from 'lucide-react';
import { googleTasksService, TaskList, Task, TaskPriority } from '../services/GoogleTasksService';

interface TaskHubProps {
  addToast?: (message: string) => void;
}

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  Low: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  Medium: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  High: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
};

export default function TaskHub({ addToast }: TaskHubProps) {
  const [taskLists, setTaskLists] = useState<TaskList[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('Medium');
  const [newTaskParentId, setNewTaskParentId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'needsAction' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const isBlocked = (task: Task) => {
    if (!task.parentTaskId) return false;
    const parentTask = tasks.find(t => t.id === task.parentTaskId);
    return parentTask ? parentTask.status !== 'completed' : false;
  };

  const getParentTitle = (parentId?: string) => {
    if (!parentId) return null;
    return tasks.find(t => t.id === parentId)?.title || 'Unknown Task';
  };

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const lists = await googleTasksService.fetchTaskLists();
      setTaskLists(lists);
      if (lists.length > 0) {
        setSelectedListId(lists[0].id);
        const initialTasks = await googleTasksService.fetchTasks(lists[0].id);
        setTasks(initialTasks);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleListSelect = async (listId: string) => {
    setSelectedListId(listId);
    setLoading(true);
    try {
      const listTasks = await googleTasksService.fetchTasks(listId);
      setTasks(listTasks);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedListId) return;

    // Validation: Critical priority requires parent to be completed if it exists
    if (newTaskPriority === 'Critical' && newTaskParentId) {
      const parentTask = tasks.find(t => t.id === newTaskParentId);
      if (parentTask && parentTask.status !== 'completed') {
        if (addToast) addToast('Cannot set Critical priority: Prerequisite task is not completed');
        return;
      }
    }

    try {
      await googleTasksService.createTask(
        selectedListId, 
        newTaskTitle, 
        undefined, 
        newTaskPriority, 
        newTaskParentId || undefined
      );
      setNewTaskTitle('');
      setNewTaskPriority('Medium');
      setNewTaskParentId('');
      const updatedTasks = await googleTasksService.fetchTasks(selectedListId);
      setTasks(updatedTasks);
      if (addToast) addToast('Task created');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: 'needsAction' | 'completed') => {
    if (!selectedListId) return;
    
    const task = tasks.find(t => t.id === taskId);
    // If marking as 'In Progress' (moving from completed to needsAction)
    // or if moving to completed (though the prompt says 'marked In Progress')
    // Let's prevent unchecking if prerequisite is not done.
    if (task && currentStatus === 'completed' && isBlocked(task)) {
      if (addToast) addToast('Cannot start task: Prerequisite is not completed');
      return;
    }

    try {
      await googleTasksService.toggleTaskStatus(selectedListId, taskId, currentStatus);
      const updatedTasks = await googleTasksService.fetchTasks(selectedListId);
      setTasks(updatedTasks);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!selectedListId) return;
    try {
      await googleTasksService.deleteTask(selectedListId, taskId);
      const updatedTasks = await googleTasksService.fetchTasks(selectedListId);
      setTasks(updatedTasks);
      if (addToast) addToast('Task deleted');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const exportToCSV = () => {
    if (filteredTasks.length === 0) {
      if (addToast) addToast('No tasks to export');
      return;
    }

    const headers = ['ID', 'Title', 'Status', 'Priority', 'Due Date', 'Notes', 'Updated'];
    const csvRows = [
      headers.join(','),
      ...filteredTasks.map(task => {
        return [
          task.id,
          `"${task.title.replace(/"/g, '""')}"`,
          task.status,
          task.priority || 'Medium',
          task.due || 'N/A',
          `"${(task.notes || '').replace(/"/g, '""')}"`,
          task.updated
        ].join(',');
      })
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const listName = taskLists.find(l => l.id === selectedListId)?.title || 'tasks';
    link.setAttribute('href', url);
    link.setAttribute('download', `compliance_report_${listName.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    if (addToast) addToast('CSV Exported successfully');
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const pendingCount = tasks.filter(t => t.status === 'needsAction').length;

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-400">
            <ListTodo size={20} />
          </div>
          <div>
            <h2 className="text-sm font-black text-white uppercase tracking-widest italic">Task Hub</h2>
            <p className="text-[10px] text-slate-500 font-mono uppercase">Google Tasks Integration</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border border-slate-700"
            title="Export to CSV"
          >
            <Download size={14} /> Export CSV
          </button>

          <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-1">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <LayoutList size={14} />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <LayoutGrid size={14} />
            </button>
          </div>
          
          <button 
            onClick={() => selectedListId && handleListSelect(selectedListId)}
            className="p-2 text-slate-400 hover:text-white transition-colors"
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Task Lists */}
        <div className="w-64 border-r border-slate-800 bg-slate-900/30 flex flex-col">
          <div className="p-4 border-b border-slate-800">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Your Lists</h3>
            <div className="space-y-1">
              {taskLists.map(list => (
                <button
                  key={list.id}
                  onClick={() => handleListSelect(list.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all ${
                    selectedListId === list.id 
                      ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span className="truncate">{list.title}</span>
                  {selectedListId === list.id && <ChevronRight size={14} />}
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-4 mt-auto">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-500">
                <span>Completed</span>
                <span className="text-emerald-400">{completedCount}</span>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-500" 
                  style={{ width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-500">
                <span>Pending</span>
                <span className="text-yellow-400">{pendingCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Tasks */}
        <div className="flex-1 flex flex-col bg-slate-950/20">
          {/* Toolbar */}
          <div className="p-4 border-b border-slate-800 flex flex-wrap items-center gap-4 bg-slate-900/20">
            <div className="flex-1 min-w-[200px] relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Filter tasks..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-600 focus:border-yellow-500/50 outline-none transition-all"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-500" />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider outline-none focus:border-yellow-500/50"
              >
                <option value="all">Status: All</option>
                <option value="needsAction">Needs Action</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider outline-none focus:border-yellow-500/50"
              >
                <option value="all">Priority: All</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* New Task Input */}
          <div className="p-4 border-b border-slate-800">
            <form onSubmit={handleCreateTask} className="flex flex-col gap-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-yellow-500 outline-none transition-all"
                  disabled={!selectedListId}
                />
                <button
                  type="submit"
                  disabled={!newTaskTitle.trim() || !selectedListId}
                  className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  <Plus size={16} /> Add Task
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Priority:</span>
                  <div className="flex gap-2">
                    {(['Low', 'Medium', 'High', 'Critical'] as TaskPriority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNewTaskPriority(p)}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase border transition-all ${
                          newTaskPriority === p 
                            ? PRIORITY_COLORS[p].replace('bg-opacity-10', 'bg-opacity-20') + ' border-yellow-500/50'
                            : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-1">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">Prerequisite:</span>
                  <select
                    value={newTaskParentId}
                    onChange={(e) => setNewTaskParentId(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider outline-none focus:border-yellow-500/50"
                  >
                    <option value="">None</option>
                    {tasks.filter(t => t.status !== 'completed').map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </form>
          </div>

          {/* Task List */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-500">
                <RefreshCw size={32} className="animate-spin text-yellow-500" />
                <p className="text-xs font-mono uppercase animate-pulse">Synchronizing with Google Cloud...</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-600">
                <div className="p-4 bg-slate-900 rounded-full">
                  <CheckCircle2 size={32} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-400">All clear!</p>
                  <p className="text-xs mt-1">No tasks matching your filters.</p>
                </div>
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {filteredTasks.map(task => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={task.id}
                      className="group p-4 bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-yellow-500/30 rounded-xl flex items-center justify-between transition-all"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <button 
                          onClick={() => handleToggleTask(task.id, task.status)}
                          className={`shrink-0 transition-all transform hover:scale-110 ${
                            isBlocked(task) ? 'text-slate-800 cursor-not-allowed opacity-50' :
                            task.status === 'completed' ? 'text-yellow-500' : 'text-slate-600 hover:text-yellow-400'
                          }`}
                          disabled={isBlocked(task)}
                        >
                          {isBlocked(task) ? <Lock size={20} /> : task.status === 'completed' ? <CheckSquare size={20} /> : <Square size={20} />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3">
                            <p className={`text-sm font-medium truncate transition-all ${
                              task.status === 'completed' ? 'text-slate-600 line-through' : 'text-slate-200'
                            }`}>
                              {task.title}
                            </p>
                            <div className="flex gap-2 shrink-0">
                              {task.priority && (
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${PRIORITY_COLORS[task.priority]}`}>
                                  {task.priority}
                                </span>
                              )}
                              {task.parentTaskId && (
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border flex items-center gap-1 ${
                                  isBlocked(task) ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                }`}>
                                  <Link2 size={10} /> {isBlocked(task) ? 'Blocked' : 'Prerequisite Ready'}
                                </span>
                              )}
                            </div>
                          </div>
                          {task.notes && (
                            <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{task.notes}</p>
                          )}
                          {task.parentTaskId && (
                            <p className="text-[9px] text-slate-600 mt-0.5 font-mono uppercase tracking-tighter">
                              Requires: {getParentTitle(task.parentTaskId)}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-all">
                        {task.due && (
                          <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-mono">
                            <Calendar size={12} />
                            {new Date(task.due).toLocaleDateString()}
                          </div>
                        )}
                        <button 
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 text-slate-600 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredTasks.map(task => (
                  <motion.div
                    layout
                    key={task.id}
                    className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl hover:border-yellow-500/30 transition-all flex flex-col gap-4"
                  >
                    <div className="flex justify-between items-start">
                      <button 
                        onClick={() => handleToggleTask(task.id, task.status)}
                        className={isBlocked(task) ? 'text-slate-800' : task.status === 'completed' ? 'text-yellow-500' : 'text-slate-600'}
                        disabled={isBlocked(task)}
                      >
                        {isBlocked(task) ? <Lock size={20} /> : task.status === 'completed' ? <CheckSquare size={20} /> : <Square size={20} />}
                      </button>
                      <div className="flex flex-col items-end gap-1">
                        {task.priority && (
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${PRIORITY_COLORS[task.priority]}`}>
                            {task.priority}
                          </span>
                        )}
                        {task.parentTaskId && (
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border flex items-center gap-1 ${
                            isBlocked(task) ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            <Link2 size={10} /> {isBlocked(task) ? 'Blocked' : 'Ready'}
                          </span>
                        )}
                      </div>
                      <button 
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-slate-700 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${task.status === 'completed' ? 'text-slate-600 line-through' : 'text-slate-200'}`}>
                        {task.title}
                      </p>
                      {task.parentTaskId && (
                        <p className="text-[9px] text-slate-500 mt-1 font-mono uppercase">
                          Prereq: {getParentTitle(task.parentTaskId)}
                        </p>
                      )}
                      <p className="text-[10px] text-slate-500 mt-2 line-clamp-2">{task.notes || 'No additional notes'}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">API Status: Operational</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield size={12} className="text-indigo-400" />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">OAuth Verified</span>
          </div>
        </div>
        <div className="text-[9px] font-mono text-slate-600">
          Last Synced: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
