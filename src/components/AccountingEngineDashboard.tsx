import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
    LayoutDashboard, 
    BookOpen, 
    ListTree, 
    FileText, 
    Building, 
    Coins, 
    Briefcase, 
    RefreshCcw, 
    BarChart3, 
    ShieldCheck,
    Bot,
    Wallet
} from 'lucide-react';

// Placeholder sub-components
const ModulePlaceholder = ({ title }: { title: string }) => (
    <div className="text-center py-20 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
        <p>{title} module is under development.</p>
    </div>
);

export default function AccountingEngineDashboard() {
  const [activeTab, setActiveTab] = useState('Overview');

  const tabs = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'General Ledger', icon: BookOpen },
    { name: 'Chart of Accounts', icon: ListTree },
    { name: 'Journal Entries', icon: FileText },
    { name: 'Trust Ledgers', icon: Building },
    { name: 'Treasury', icon: Coins },
    { name: 'Wallets', icon: Wallet },
    { name: 'Vault Assets', icon: Briefcase },
    { name: 'Reconciliation', icon: RefreshCcw },
    { name: 'Reports', icon: BarChart3 },
    { name: 'Audit Log', icon: ShieldCheck },
  ];

  const renderContent = () => {
    switch (activeTab) {
        case 'General Ledger': return <ModulePlaceholder title="General Ledger" />;
        case 'Chart of Accounts': return <ModulePlaceholder title="Chart of Accounts" />;
        case 'Journal Entries': return <ModulePlaceholder title="Journal Entries" />;
        case 'Trust Ledgers': return <ModulePlaceholder title="Trust Ledgers" />;
        default: return <ModulePlaceholder title={activeTab} />;
    }
  }

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 p-6">
      <nav className="w-64 bg-slate-950 p-4 rounded-xl border border-slate-800 mr-6 overflow-y-auto">
        <h2 className="text-xl font-black uppercase tracking-tighter mb-6 text-indigo-400">BITAS Accounting</h2>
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
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600/20 text-emerald-400 rounded-lg text-xs font-black uppercase border border-emerald-500/30">
                <Bot size={16} />
                Ask AI Copilot
            </button>
        </div>
        
        {renderContent()}
      </main>
    </div>
  );
}
