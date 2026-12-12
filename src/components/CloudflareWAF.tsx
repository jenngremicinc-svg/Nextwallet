import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  Network, 
  Terminal, 
  Cpu, 
  Lock, 
  Activity,
  AlertTriangle,
  Globe,
  Settings2,
  Table as TableIcon,
  ChevronRight,
  Plus,
  HelpCircle,
  ExternalLink,
  Smartphone,
  Server
} from 'lucide-react';

interface WAFRule {
  id: string;
  name: string;
  expression: string;
  action: 'BLOCK' | 'CHALLENGE' | 'LOG' | 'MANAGED_CHALLENGE';
  enabled: boolean;
  tier: 'Free' | 'Pro' | 'Business' | 'Enterprise';
}

export default function CloudflareWAF() {
  const [activeTab, setActiveTab] = useState<'RULES' | 'STRATEGY' | 'WIZARD'>('RULES');
  const [selectedPlan, setSelectedPlan] = useState<'Free' | 'Pro' | 'Business' | 'Enterprise'>('Free');

  const customRules: WAFRule[] = [
    { 
      id: 'rule-1', 
      name: 'Bot Score Protection', 
      expression: 'cf.bot_management.score lt 30', 
      action: 'MANAGED_CHALLENGE', 
      enabled: true,
      tier: 'Pro'
    },
    { 
      id: 'rule-2', 
      name: 'Session Rate Limiting', 
      expression: 'http.request.uri.path contains "/api" and cf.bot_management.score lt 10', 
      action: 'BLOCK', 
      enabled: true,
      tier: 'Pro'
    },
    { 
      id: 'rule-3', 
      name: 'JA3 Fingerprint Filter', 
      expression: 'cf.bot_management.ja3_hash eq "88152e90..."', 
      action: 'LOG', 
      enabled: false,
      tier: 'Enterprise'
    },
    { 
      id: 'rule-4', 
      name: 'Geo-API Lockdown', 
      expression: 'ip.geoip.country eq "US" and http.request.uri.path contains "/api"', 
      action: 'MANAGED_CHALLENGE', 
      enabled: true,
      tier: 'Free'
    }
  ];

  const comparisonData = [
    { method: 'mTLS (client certs)', cgnat: 'Yes', ipRotation: 'Yes', deviceSpecific: 'Yes', complexity: 'Medium' },
    { method: 'Zero Trust Access + Service Tokens', cgnat: 'Yes', ipRotation: 'Yes', deviceSpecific: 'Yes', complexity: 'Low' },
    { method: 'WAF Bot Score / Session rules', cgnat: 'Yes', ipRotation: 'Yes', deviceSpecific: 'No', complexity: 'Low' },
    { method: 'IP Whitelist', cgnat: 'No', ipRotation: 'No', deviceSpecific: 'No', complexity: 'Low' },
  ];

  return (
    <div className="space-y-6 pb-20" id="cloudflare-waf-orchestrator">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Cloudflare WAF Orchestrator</h2>
          <p className="text-xs text-slate-500 font-mono mt-1 italic uppercase">Custom Rules, Bot Management & Cellular Device Security Strategy</p>
        </div>
        <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
          {(['RULES', 'STRATEGY', 'WIZARD'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase font-mono transition-all ${
                activeTab === tab ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'RULES' && (
          <motion.div
            key="rules"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
                        <ShieldAlert size={18} />
                      </div>
                      <h3 className="text-sm font-black text-white uppercase font-mono tracking-widest">Active Custom Rules</h3>
                    </div>
                    <button className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase font-mono hover:bg-indigo-400 transition-all">
                      <Plus size={14} /> Create Rule
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {customRules.map(rule => (
                      <div key={rule.id} className="p-6 hover:bg-slate-950/50 transition-colors group">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <span className={`w-2 h-2 rounded-full ${rule.enabled ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`} />
                            <h4 className="text-xs font-black text-white uppercase font-mono tracking-wider">{rule.name}</h4>
                            <span className={`text-[8px] px-2 py-0.5 rounded-full font-mono font-bold ${
                              rule.action === 'BLOCK' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' :
                              rule.action === 'CHALLENGE' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                              'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                            }`}>
                              {rule.action}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-slate-500 font-mono uppercase bg-slate-800 px-2 py-1 rounded-md">{rule.tier} Tier</span>
                            <Settings2 size={14} className="text-slate-600 cursor-pointer hover:text-white transition-colors" />
                          </div>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl font-mono text-[11px] text-indigo-300 overflow-x-auto">
                          {rule.expression}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/20 p-6 rounded-3xl flex items-start gap-4">
                  <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-500">
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-amber-500 uppercase font-mono mb-1">Testing Protocol Advisory</h4>
                    <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
                      Always test rules with <span className="text-amber-400 font-bold">Managed Challenge</span> or <span className="text-amber-400 font-bold">Log</span> actions before switching to <span className="text-rose-500 font-bold">Block</span>. 
                      CGNAT environments often cause false positives for static behavioral signals.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <Smartphone size={14} className="text-indigo-400" /> Cellular Guard Comparison
                  </h3>
                  <div className="space-y-3">
                    {comparisonData.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                        <p className="text-[10px] font-black text-white uppercase font-mono">{item.method}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <p className="text-[8px] text-slate-500 uppercase font-mono">CGNAT / IP Rotation</p>
                            <p className={`text-[9px] font-mono font-bold ${item.cgnat === 'Yes' ? 'text-emerald-500' : 'text-rose-500'}`}>{item.cgnat}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[8px] text-slate-500 uppercase font-mono">Complexity</p>
                            <p className="text-[9px] font-mono text-indigo-400 font-bold uppercase">{item.complexity}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-indigo-500/5 border border-indigo-500/20 p-6 rounded-3xl space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
                      <Terminal size={16} />
                    </div>
                    <h3 className="text-[10px] font-black text-white uppercase font-mono">Plan Feature Limits</h3>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: 'Log Action (Test Mode)', tier: 'Enterprise' },
                      { label: 'JA3/JA4 Fingerprinting', tier: 'Enterprise+' },
                      { label: 'Custom Block Responses', tier: 'Pro+' },
                      { label: 'Managed Challenge', tier: 'Free' },
                    ].map((feature, i) => (
                      <div key={i} className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-500">{feature.label}</span>
                        <span className="text-indigo-400 font-bold uppercase">{feature.tier}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'STRATEGY' && (
          <motion.div
            key="strategy"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 space-y-10"
          >
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <div className="inline-flex p-4 bg-indigo-500/10 rounded-3xl text-indigo-400 mb-2">
                <Network size={48} />
              </div>
              <h3 className="text-3xl font-black text-white tracking-tighter uppercase italic">Choose Your Defensive Posture</h3>
              <p className="text-sm text-slate-500 font-mono uppercase tracking-wide">Select the method that best fits your device ecosystem and Cloudflare plan.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { 
                  title: 'mTLS Protection', 
                  icon: Lock, 
                  desc: 'Hardware-bound client certificates. Best for high-security IoT.',
                  cgnat: true, 
                  complexity: 'High',
                  plan: 'Enterprise'
                },
                { 
                  title: 'Zero Trust', 
                  icon: ShieldCheck, 
                  desc: 'Service tokens via Cloudflare Access. Easiest setup.',
                  cgnat: true, 
                  complexity: 'Low',
                  plan: 'Free+'
                },
                { 
                  title: 'Behavioral WAF', 
                  icon: Zap, 
                  desc: 'Bot scores and session-aware rules. No client setup needed.',
                  cgnat: true, 
                  complexity: 'Medium',
                  plan: 'Pro+'
                },
                { 
                  title: 'Static IP', 
                  icon: Globe, 
                  desc: 'Legacy allowlisting. Ineffective for cellular/CGNAT.',
                  cgnat: false, 
                  complexity: 'Low',
                  plan: 'Free'
                }
              ].map((strategy, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 p-6 rounded-[2rem] space-y-4 hover:border-indigo-500/50 transition-all cursor-pointer group">
                  <div className="p-3 bg-slate-900 rounded-2xl text-slate-500 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-all w-fit">
                    <strategy.icon size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase italic mb-1">{strategy.title}</h4>
                    <p className="text-[10px] text-slate-500 font-mono uppercase leading-relaxed">{strategy.desc}</p>
                  </div>
                  <div className="space-y-2 pt-4 border-t border-slate-900">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-slate-600">PLAN</span>
                      <span className="text-indigo-400 font-bold">{strategy.plan}</span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-slate-600">COMPLEXITY</span>
                      <span className="text-slate-400">{strategy.complexity}</span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-slate-600">CGNAT READY</span>
                      <span className={strategy.cgnat ? 'text-emerald-500' : 'text-rose-500'}>{strategy.cgnat ? 'YES' : 'NO'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'WIZARD' && (
          <motion.div
            key="wizard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] space-y-8">
              <div className="space-y-2">
                <h3 className="text-xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                  <HelpCircle className="text-indigo-400" size={24} /> Configuration Requirement Audit
                </h3>
                <p className="text-xs text-slate-500 font-mono uppercase">Answer these to unlock the correct dashboard direct links.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">1. Hosting Domain / Zone</label>
                  <input 
                    type="text" 
                    placeholder="e.g. api.yourdomain.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white outline-none focus:border-indigo-500/50 font-mono transition-all"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">2. Cloudflare Plan Tier</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['Free', 'Pro', 'Business', 'Enterprise'] as const).map(tier => (
                      <button
                        key={tier}
                        onClick={() => setSelectedPlan(tier)}
                        className={`py-3 rounded-xl text-[10px] font-black uppercase font-mono border transition-all ${
                          selectedPlan === tier ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-950 border-slate-800 text-slate-600 hover:text-slate-400'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">3. mTLS Capability</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all text-left">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-white uppercase font-mono">Have CA Cert</p>
                        <p className="text-[8px] text-slate-600 uppercase font-mono">Ready to upload</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-800" />
                    </button>
                    <button className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all text-left">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-white uppercase font-mono">Need Guidance</p>
                        <p className="text-[8px] text-slate-600 uppercase font-mono">Gen instructions</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-800" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button className="w-full py-4 bg-emerald-500 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all active:scale-[0.98]">
                  Initialize Deployment Script
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-indigo-500/5 border border-indigo-500/20 p-8 rounded-[3rem] space-y-6">
                <h3 className="text-sm font-black text-white uppercase italic tracking-wider flex items-center gap-3">
                  <ExternalLink className="text-indigo-400" size={18} /> Quick Dashboard Access
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'WAF Custom Rules', path: 'Security > WAF > Custom rules', color: 'text-indigo-400' },
                    { label: 'Zero Trust Gateway', path: 'Access > Applications', color: 'text-emerald-400' },
                    { label: 'Client Certificates', path: 'SSL/TLS > Client Certificates', color: 'text-amber-400' },
                    { label: 'Bot Management', path: 'Security > Bots', color: 'text-rose-400' },
                  ].map((link, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800/50 rounded-2xl group hover:border-indigo-500/30 transition-all cursor-pointer">
                      <div>
                        <p className={`text-[11px] font-black uppercase font-mono ${link.color}`}>{link.label}</p>
                        <p className="text-[9px] text-slate-600 font-mono mt-0.5">{link.path}</p>
                      </div>
                      <ExternalLink size={14} className="text-slate-700 group-hover:text-white transition-colors" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] space-y-4">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Expert Support</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-indigo-400">
                    <Server size={24} />
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-white uppercase font-mono italic">Edge Network Consultant</p>
                    <p className="text-[9px] text-slate-600 font-mono uppercase">Provide your domain to link API configuration.</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
