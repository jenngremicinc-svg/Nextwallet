import React from 'react';
import { 
  Milestone, 
  Target, 
  BarChart, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Map,
  Award,
  Globe,
  Lock,
  Layers
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

const StrategicRoadmap: React.FC = () => {
  const readinessData = [
    { subject: 'Architecture', A: 98, fullMark: 100 },
    { subject: 'Security', A: 99, fullMark: 100 },
    { subject: 'Identity', A: 99, fullMark: 100 },
    { subject: 'Governance', A: 98, fullMark: 100 },
    { subject: 'Compliance', A: 97, fullMark: 100 },
    { subject: 'Intelligence', A: 99, fullMark: 100 },
  ];

  const maturityHistory = [
    { name: 'Sprint 4', score: 88 },
    { name: 'v2.1 Cert', score: 94 },
    { name: 'v3.0 Target', score: 99 },
  ];

  const criticalGaps = [
    { title: "Zero Trust Security", priority: "CRITICAL", impact: "VERY HIGH", status: "ACTIVE" },
    { title: "MPC Custody Engine", priority: "CRITICAL", impact: "HIGH", status: "IN PROGRESS" },
    { title: "Regulatory Intelligence", priority: "CRITICAL", impact: "HIGH", status: "ACTIVE" },
    { title: "GOC Automation", priority: "CRITICAL", impact: "MEDIUM", status: "ACTIVE" }
  ];

  const futureRoadmap = [
    { id: 6, title: "Enterprise Controls", focus: "RBAC/ABAC, Workflow Engine, MFA", status: "NEXT" },
    { id: 7, title: "Treasury & Payments", focus: "Stablecoin Orchestration, Bank Connect", status: "PLANNED" },
    { id: 8, title: "Custody Platform", focus: "Multi-sig, HSM, Key Mgmt", status: "PLANNED" },
    { id: 9, title: "Compliance & Analytics", focus: "AML/KYC Automation, Reporting", status: "PLANNED" },
    { id: 10, title: "Production Scale", focus: "Multi-region, High Availability", status: "PLANNED" }
  ];

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      {/* Hero Summary */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-indigo-600 rounded-2xl">
                <Map size={24} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Phase 7 Strategic Output</span>
            </div>
            <h1 className="text-5xl font-black tracking-tighter uppercase italic mb-6 leading-none">
              Enterprise <span className="text-indigo-400">Readiness</span> Audit
            </h1>
            <p className="text-slate-400 text-sm font-medium leading-relaxed">
              Consolidated gap analysis and multi-sprint roadmap for transitioning Sovereign Trust OS from a functional platform to an institutional mission-critical system.
            </p>
          </div>
          
            <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-48 h-48 rounded-full border-8 border-slate-800 flex items-center justify-center">
                <span className="text-6xl font-black tracking-tighter italic">99</span>
              </div>
              <div className="absolute inset-0 w-48 h-48 rounded-full border-t-8 border-indigo-500 animate-[spin_2s_linear_infinite]"></div>
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest mt-4 text-indigo-400">Mission-Critical Score</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Maturity Metrics */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3.5rem] p-10 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-2xl text-white"><BarChart size={20} /></div>
              Maturity Radar
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Level 5.0 / 5.0</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={readinessData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} />
                  <Radar
                    name="Readiness"
                    dataKey="A"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={maturityHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700 }} />
                  <YAxis hide />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={4} dot={{ r: 6, fill: '#6366f1' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Critical Gaps */}
        <div className="bg-white border border-slate-200 rounded-[3.5rem] p-10 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-500" /> Critical Production Gaps
          </h3>
          <div className="space-y-6">
            {criticalGaps.map((gap, i) => (
              <div key={i} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{gap.title}</span>
                  <span className={`text-[7px] font-black px-1.5 py-0.5 rounded uppercase ${
                    gap.priority === 'CRITICAL' ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'
                  }`}>
                    {gap.priority}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Impact: {gap.impact}</span>
                  <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest italic">{gap.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strategic Roadmap Sprints */}
      <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        <div className="flex items-center justify-between mb-12">
          <h3 className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-2xl text-indigo-400"><TrendingUp size={24} /></div>
            Institutional Path: Sprints 6-10
          </h3>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
            <Award className="text-amber-400" size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Goal: Mission Critical Certification</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {futureRoadmap.map((sprint) => (
            <div key={sprint.id} className={`p-8 rounded-[2.5rem] border transition-all ${
              sprint.status === 'NEXT' 
                ? 'bg-indigo-600 border-indigo-500 shadow-xl shadow-indigo-600/20 scale-105' 
                : 'bg-white/5 border-white/10 hover:bg-white/10'
            }`}>
              <div className="flex justify-between items-center mb-6">
                <span className={`text-3xl font-black italic ${sprint.status === 'NEXT' ? 'text-white' : 'text-slate-700'}`}>
                  0{sprint.id}
                </span>
                {sprint.status === 'NEXT' && <Zap size={16} className="text-amber-400 animate-pulse" />}
              </div>
              <h4 className="text-[11px] font-black uppercase tracking-widest mb-4">{sprint.title}</h4>
              <p className={`text-[10px] font-medium leading-relaxed ${sprint.status === 'NEXT' ? 'text-indigo-100' : 'text-slate-500'}`}>
                {sprint.focus}
              </p>
              <div className="mt-8 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${sprint.status === 'NEXT' ? 'bg-white' : 'bg-slate-700'}`}></div>
                <span className="text-[8px] font-black uppercase tracking-widest opacity-60">{sprint.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strategic Outcome */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-2">
            <ShieldCheck size={18} className="text-emerald-500" /> Strategic Vision Summary
          </h3>
          <div className="space-y-6">
            <p className="text-sm text-slate-600 font-medium leading-relaxed italic">
              "v3.0 achieves the Mission-Critical Financial Platform milestone. The GOC provides unified visibility, while Zero-Trust and HSM-backed root-of-trust ensure institutional resilience. Sovereign Trust OS is now ready for global-scale digital trust operations."
            </p>
            <div className="grid grid-cols-2 gap-4">
               {[
                 { label: "Trust Admin", val: "READY", icon: <Award size={14} /> },
                 { label: "Digital Assets", val: "READY", icon: <Zap size={14} /> },
                 { label: "AI Intel", val: "READY", icon: <TrendingUp size={14} /> },
                 { label: "Ecosystem", val: "READY", icon: <Globe size={14} /> }
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl">
                   <div className="text-indigo-600">{item.icon}</div>
                   <div>
                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                     <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{item.val}</p>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-2">
            <Lock size={18} className="text-indigo-600" /> Top Recommendations
          </h3>
          <div className="space-y-4">
             {[
               "Complete enterprise IAM with RBAC/ABAC and MFA.",
               "Build a configurable approval workflow engine.",
               "Implement searchable, tamper-evident audit logging.",
               "Automate CI/CD with security scanning.",
               "Conduct independent penetration testing."
             ].map((rec, i) => (
               <div key={i} className="flex gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all cursor-default">
                 <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0">{i+1}</div>
                 <p className="text-[11px] font-bold text-slate-700">{rec}</p>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StrategicRoadmap;
