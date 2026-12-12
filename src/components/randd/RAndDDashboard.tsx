import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calculator, FileText, Briefcase, Zap, TrendingUp, AlertTriangle } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  status: string;
  qualActivities: number;
  estCredit: number;
}

export function RAndDDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/randd/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data.projects);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-white p-10">Loading R&D Tax Engine...</div>;

  return (
    <div className="p-6 bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-3">
          <Calculator className="text-indigo-400 w-8 h-8" />
          R&D Tax Credit Manager
        </h2>
        <button className="bg-indigo-600 px-4 py-2 rounded-xl text-xs font-bold text-white uppercase hover:bg-indigo-500">
          + New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(p => (
          <div key={p.id} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="font-bold text-lg">{p.name}</h3>
            <p className="text-xs text-slate-400">Status: {p.status}</p>
            <div className="flex justify-between items-center text-sm">
                <span className="text-indigo-400">Qualifying Activities: {p.qualActivities}</span>
                <span className="font-bold">${p.estCredit.toLocaleString()} Est. Credit</span>
            </div>
            <button className="text-xs text-indigo-300 font-mono hover:text-white">View Details &rarr;</button>
          </div>
        ))}
      </div>
    </div>
  );
}
