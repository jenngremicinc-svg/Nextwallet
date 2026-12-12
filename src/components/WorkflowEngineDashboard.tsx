import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
    LayoutDashboard, 
    CheckSquare, 
    GitBranch, 
    AlertTriangle, 
    FileText, 
    Settings,
    PlusCircle
} from 'lucide-react';

const ModulePlaceholder = ({ title }: { title: string }) => (
    <div className="text-center py-20 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
        <p>{title} module is under development.</p>
    </div>
);

export default function WorkflowEngineDashboard() {
  const [activeTab, setActiveTab] = useState('My Tasks');
  const [tasks, setTasks] = useState<any[]>([]);
  const [workflows, setWorkflows] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/v1/workflows/tasks')
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(console.error);

    fetch('/api/v1/workflows/instances')
        .then(res => res.json())
        .then(data => setWorkflows(data))
        .catch(console.error);
  }, []);

  const tabs = [
    { name: 'My Tasks', icon: CheckSquare },
    { name: 'Pending Approvals', icon: GitBranch },
    { name: 'Active Workflows', icon: LayoutDashboard },
    { name: 'Workflow Templates', icon: FileText },
    { name: 'Rules Engine', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
        case 'Workflow Templates': return <ModulePlaceholder title="Workflow Templates" />;
        case 'Rules Engine': return <ModulePlaceholder title="Rules Engine" />;
        case 'Active Workflows': return (
            <div className="space-y-4">
                {workflows.map(wf => (
                    <div key={wf.id} className="p-4 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-slate-200">{wf.name}</h3>
                            <p className="text-xs text-slate-500">Status: {wf.status}</p>
                        </div>
                    </div>
                ))}
            </div>
        );
        case 'My Tasks': return (
            <div className="space-y-4">
                {tasks.map(task => (
                    <div key={task.id} className="p-4 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-slate-200">{task.title}</h3>
                            <p className="text-xs text-slate-500">{task.description}</p>
                        </div>
                        <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs font-black uppercase">{task.status}</span>
                    </div>
                ))}
            </div>
        );
        default: return <ModulePlaceholder title={activeTab} />;
    }
  }

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 p-6">
      <nav className="w-64 bg-slate-950 p-4 rounded-xl border border-slate-800 mr-6 overflow-y-auto">
        <h2 className="text-xl font-black uppercase tracking-tighter mb-6 text-indigo-400">Workflow Engine</h2>
        <div className="space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${activeTab === tab.name ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-400 hover:bg-slate-900'}`}
            >
              <tab.icon size={18} />
              {tab.name}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 bg-slate-950 p-8 rounded-xl border border-slate-800 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-black uppercase tracking-tighter">{activeTab}</h1>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase border border-indigo-500">
                <PlusCircle size={16} />
                New {activeTab === 'Workflow Templates' ? 'Template' : 'Workflow'}
            </button>
        </div>
        
        {renderContent()}
      </main>
    </div>
  );
}
