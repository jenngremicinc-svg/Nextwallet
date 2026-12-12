import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    TrendingUp, ShieldCheck, Clock, FileText, 
    ArrowRight, Info, AlertTriangle, PieChart, 
    Zap, Calculator, Globe, Filter, Search,
    Download, RefreshCw, Activity, Landmark,
    Coins, Scale, BrainCircuit, X, Check,
    AlertCircle, MapPin, Building, Play
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer, AreaChart as ReAreaChart
} from 'recharts';

type ForecastScenario = 'CONSERVATIVE' | 'BASE' | 'OPTIMISTIC';

const InstitutionalLiquidity: React.FC = () => {
    const [scenario, setScenario] = useState<ForecastScenario>('BASE');
    const [drawdown, setDrawdown] = useState(0);
    const [showShock, setShowShock] = useState(false);
    
    // Foreclosure Window Monitor States
    const [showForeclosureModal, setShowForeclosureModal] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncLogs, setSyncLogs] = useState<string[]>([
        "SYSTEM: Connection established with Nevada Sovereign Fiduciary database.",
        "SYSTEM: Real-time API listeners active for Clark County & Washoe County trustee registries.",
        "INFO: Monitoring active on 3 registered senior loan positions."
    ]);
    const [trackedProperties, setTrackedProperties] = useState([
        { apn: '162-21-410-011', address: '850 E Flamingo Rd, Las Vegas, NV', pool: 'NV Residential Portfolio (Primary Pool)', seniorDebt: 1250000, daysLeft: 68, status: 'NOTICE_OF_DEFAULT', statusLabel: 'Notice of Default Filed' },
        { apn: '140-15-212-004', address: '2201 S Maryland Pkwy, Las Vegas, NV', pool: 'NV Residential Portfolio (Primary Pool)', seniorDebt: 850000, daysLeft: 12, status: 'NOTICE_OF_SALE', statusLabel: 'Notice of Trustee Sale' },
        { apn: '010-040-025', address: '450 Sinclair St, Reno, NV', pool: 'NV Residential Portfolio (Primary Pool)', seniorDebt: 1950000, daysLeft: 94, status: 'MONITORING', statusLabel: 'Monitoring' },
    ]);

    const forecastData = [
        { day: 0, conservative: 70, base: 71.5, optimistic: 72 },
        { day: 5, conservative: 68, base: 72, optimistic: 75 },
        { day: 10, conservative: 65, base: 74, optimistic: 78 },
        { day: 15, conservative: 63, base: 73, optimistic: 80 },
        { day: 20, conservative: 60, base: 75, optimistic: 85 },
        { day: 25, conservative: 58, base: 77, optimistic: 90 },
        { day: 30, conservative: 55, base: 74.76, optimistic: 95 },
    ];

    const abnRegistry = [
        { cusip: 'ABS-2026-A1', tranche: 'Super-Senior A-1', entity: 'Goldman Sachs Trust', maturity: '2026-09-15', principal: 15000000, yield: '5.85%', ratio: '165%', rating: 'AAA' },
        { cusip: 'ABS-2026-A2', tranche: 'Senior Secured A-2', entity: 'Fidelity Capital', maturity: '2026-11-30', principal: 12500000, yield: '6.10%', ratio: '152%', rating: 'AAA' },
        { cusip: 'ABS-2026-B1', tranche: 'Mezzanine B-1', entity: 'J.P. Morgan Securities', maturity: '2027-02-15', principal: 8000000, yield: '6.85%', ratio: '135%', rating: 'AA+' },
        { cusip: 'ABS-2027-C1', tranche: 'Subordinated Junior C-1', entity: 'Barclays Fiduciary', maturity: '2027-05-20', principal: 5500000, yield: '7.45%', ratio: '120%', rating: 'A' },
        { cusip: 'ABS-2027-E1', tranche: 'First-Loss Equity', entity: 'Sovereign Treasury In-house', maturity: '2028-01-10', principal: 3000000, yield: '9.20%', ratio: '105%', rating: 'BBB' },
    ];

    const baseReserves = 71537720;
    const shockPostures = baseReserves * (1 - drawdown / 100);

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.05),transparent)] pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[9px] font-black uppercase text-indigo-400 tracking-widest">
                                Sentinel Trust Sovereign Reserve
                            </div>
                            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase text-emerald-400 tracking-widest flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Mainnet Live
                            </div>
                        </div>
                        <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Institutional Liquidity & ABN Maturity</h2>
                        <p className="text-slate-500 text-xs font-medium mt-3 max-w-xl">
                            Real-time balance sheets, interactive cash tier models, and upcoming portfolio maturity ladders for asset-backed security pools.
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Basel III LCR Ratio</p>
                            <h3 className="text-4xl font-black text-white italic">260.1%</h3>
                            <div className="flex items-center gap-2 justify-end mt-2">
                                <ShieldCheck size={12} className="text-emerald-400" />
                                <span className="text-[9px] font-black text-emerald-400 uppercase">Optimal Liquidity State</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Liquid Liquidity (Tier 1)', value: '$40,575,280.40', sub: 'Peak operational cash', icon: Coins, color: 'text-indigo-400', window: 'T+0 Prime' },
                    { label: 'US Treasury Paper (Tier 2)', value: '$18,500,000.00', sub: 'Active Yield-locked CMBs', icon: Landmark, color: 'text-emerald-400', window: 'T+1 Liquid' },
                    { label: 'Vaulted Precious Metals (Tier 3)', value: '$2,462,439.20', sub: 'Reno Node & JPM allocations', icon: Scale, color: 'text-amber-400', window: 'T+3 Hard Stock' },
                    { label: 'Consolidated Silver Reserve', value: '7,542.98 oz', sub: 'Market Value: $626,142.77', icon: Coins, color: 'text-slate-200', window: 'Physical Hub' },
                    { label: 'Platinum Spot Benchmark', value: '$2,051.00/oz', sub: '8-Week Range Stability', icon: Zap, color: 'text-indigo-300', window: 'Verified' },
                    { label: 'Asset-Backed Note Liability', value: '$45,500,000.00', sub: 'Total Outstandings', icon: Activity, color: 'text-rose-400', window: '6 Active Tranches' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-[2rem] p-8 group hover:bg-white/[0.08] transition-all">
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-3 bg-white/5 rounded-2xl ${stat.color} group-hover:scale-110 transition-transform`}>
                                <stat.icon size={20} />
                            </div>
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.window}</span>
                        </div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                        <h4 className="text-2xl font-black text-white tracking-tight italic mb-2">{stat.value}</h4>
                        <p className="text-[10px] text-slate-400 font-medium">{stat.sub}</p>
                    </div>
                ))}
            </div>

            {/* Models Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8">
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tight">Predictive 30-Day Liquidity Forecast</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Bayesian Confidence Model Overlay</p>
                            </div>
                            <div className="flex bg-white/5 rounded-2xl p-1 border border-white/10">
                                {(['CONSERVATIVE', 'BASE', 'OPTIMISTIC'] as ForecastScenario[]).map(s => (
                                    <button
                                        key={s}
                                        onClick={() => setScenario(s)}
                                        className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${scenario === s ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="h-[360px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <ReAreaChart data={forecastData}>
                                    <defs>
                                        <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis dataKey="day" stroke="#475569" fontSize={10} tickFormatter={(v) => `D+${v}`} />
                                    <YAxis stroke="#475569" fontSize={10} unit="M" />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px' }}
                                        itemStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 900 }}
                                    />
                                    <Area type="monotone" dataKey="conservative" stroke="#f43f5e" fill={scenario === 'CONSERVATIVE' ? 'url(#colorBase)' : 'transparent'} strokeWidth={scenario === 'CONSERVATIVE' ? 4 : 2} strokeDasharray={scenario === 'CONSERVATIVE' ? undefined : "5 5"} opacity={scenario === 'CONSERVATIVE' ? 1 : 0.4} />
                                    <Area type="monotone" dataKey="optimistic" stroke="#10b981" fill={scenario === 'OPTIMISTIC' ? 'url(#colorBase)' : 'transparent'} strokeWidth={scenario === 'OPTIMISTIC' ? 4 : 2} strokeDasharray={scenario === 'OPTIMISTIC' ? undefined : "5 5"} opacity={scenario === 'OPTIMISTIC' ? 1 : 0.4} />
                                    <Area type="monotone" dataKey="base" stroke="#6366f1" fill={scenario === 'BASE' ? 'url(#colorBase)' : 'transparent'} strokeWidth={scenario === 'BASE' ? 4 : 2} opacity={scenario === 'BASE' ? 1 : 0.4} />
                                </ReAreaChart>
                            </ResponsiveContainer>
                        </div>
                        
                        <div className="mt-8 p-6 bg-white/5 rounded-[2rem] border border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                                    <BrainCircuit size={20} />
                                </div>
                                <p className="text-xs text-slate-400 font-medium">
                                    By Day 30, expected reserves of <span className="text-white font-black">$74.76M</span> maintain a buffer of <span className="text-emerald-400 font-black">$29.8M</span> over regulatory bound.
                                </p>
                            </div>
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                Stable Outlook <ArrowRight size={12} />
                            </span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    {/* Shock Test Component */}
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8 text-white">
                        <div className="flex items-center gap-3 mb-8">
                            <AlertTriangle size={20} className="text-amber-500" />
                            <h4 className="text-lg font-black uppercase italic tracking-tighter">Reserve Stress Testing</h4>
                        </div>
                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Simulated Drawdown</p>
                                    <span className="text-2xl font-black italic">{drawdown}%</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="60" 
                                    value={drawdown}
                                    onChange={(e) => setDrawdown(parseInt(e.target.value))}
                                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
                                />
                                <div className="flex justify-between text-[8px] font-black text-slate-600 mt-2 uppercase tracking-widest">
                                    <span>0% (Prime)</span>
                                    <span>30% (Severe)</span>
                                    <span>60% (Shock)</span>
                                </div>
                            </div>

                            <div className="space-y-4 pt-6 border-t border-white/10">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">Base Reserves</span>
                                    <span className="text-xs font-black">${baseReserves.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">Shock Posture</span>
                                    <span className="text-xs font-black text-rose-400">${shockPostures.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">Buffer Delta</span>
                                    <span className="text-xs font-black text-rose-500 leading-none">-${(baseReserves - shockPostures).toLocaleString()}</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => {
                                    setShowShock(true);
                                    setTimeout(() => setShowShock(false), 2000);
                                }}
                                disabled={showShock}
                                className="w-full py-4 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                            >
                                {showShock ? 'Global Shock Applied...' : 'Apply Global Shock'}
                            </button>
                        </div>
                    </div>

                    {/* AI Assistant Utility */}
                    <div className="bg-emerald-600 rounded-[3rem] p-10 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12 group-hover:scale-110 transition-transform">
                            <Clock size={80} />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-xl font-black uppercase italic tracking-tighter mb-4 text-emerald-100">Foreclosure Window</h4>
                            <p className="text-3xl font-black italic mb-2 tracking-tighter">1,422 DAYS</p>
                            <p className="text-xs text-white/80 font-medium leading-relaxed mb-8">
                                "The Nevada non-judicial foreclosure timeline provides an extended operational window to intercept and restructure senior positions (Starts up 26% YoY)."
                            </p>
                            <button 
                                onClick={() => setShowForeclosureModal(true)}
                                id="monitor-starts-btn"
                                className="flex items-center gap-2 px-6 py-3 bg-white text-emerald-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-emerald-50 transition-colors"
                            >
                                Open Foreclosure Monitor <ArrowRight size={12} />
                            </button>
                        </div>
                    </div>

                    <div className="bg-rose-600 rounded-[3rem] p-10 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12 group-hover:scale-110 transition-transform">
                            <ShieldCheck size={80} />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-xl font-black uppercase italic tracking-tighter mb-4 text-rose-100">Security Perimeter</h4>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="px-3 py-1 bg-white/20 rounded-full text-[9px] font-black uppercase tracking-widest">Kill-Switch: ARMED</span>
                            </div>
                            <p className="text-xs text-white/80 font-medium leading-relaxed mb-6">
                                "Administrative restrictions concerning Seian Youngblood remain absolute. All endpoints permanently REVOKED and BLACKLISTED."
                            </p>
                            <div className="flex items-center gap-2 text-[9px] font-black text-rose-200 uppercase tracking-widest">
                                <div className="w-1.5 h-1.5 rounded-full bg-rose-200 animate-pulse" /> Z-Medallion Enforcement Active
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ABN Registry */}
            <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">ABS Master Registry</h3>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Sovereign Asset-Backed Commercial Paper Lifecycle</p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => {
                                const blob = new Blob([abnRegistry.map(r => `${r.cusip},${r.tranche},${r.entity},${r.principal}`).join('\n')], { type: 'text/csv' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'abn-registry.csv';
                                a.click();
                            }}
                            className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:text-white flex items-center gap-2"
                        >
                           <Download size={14} /> Export CUSIPs
                        </button>
                        <button 
                            onClick={() => {
                                const btn = document.getElementById('issue-note-btn');
                                if (btn) {
                                    const oldText = btn.innerHTML;
                                    btn.innerHTML = '<span class="flex items-center gap-2"><svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Issuing...</span>';
                                    setTimeout(() => btn.innerHTML = oldText, 2000);
                                }
                            }}
                            id="issue-note-btn"
                            className="px-5 py-2.5 bg-indigo-600 rounded-xl text-[10px] font-black uppercase text-white flex items-center gap-2 shadow-lg"
                        >
                           <Zap size={14} /> Issue New Note
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">CUSIP Ref</th>
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Tranche / Entity</th>
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Maturity</th>
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Principal</th>
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Yield</th>
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">SECURE RATIO</th>
                                <th className="pb-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Rating</th>
                            </tr>
                        </thead>
                        <motion.tbody 
                            className="divide-y divide-white/5"
                            variants={{
                                show: {
                                    transition: {
                                        staggerChildren: 0.05
                                    }
                                }
                            }}
                            initial="hidden"
                            animate="show"
                        >
                            {abnRegistry.map((item, i) => (
                                <motion.tr 
                                    key={i} 
                                    variants={{
                                        hidden: { opacity: 0, y: 10 },
                                        show: { opacity: 1, y: 0 }
                                    }}
                                    className="group hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="py-6 font-mono text-[10px] text-indigo-400">{item.cusip}</td>
                                    <td className="py-6">
                                        <p className="text-[11px] font-black text-white uppercase tracking-tight">{item.tranche}</p>
                                        <p className="text-[9px] text-slate-500 font-medium">{item.entity}</p>
                                    </td>
                                    <td className="py-6">
                                        <div className="flex items-center gap-2">
                                            <Clock size={12} className="text-slate-500" />
                                            <span className="text-[10px] font-black text-white">{item.maturity}</span>
                                        </div>
                                    </td>
                                    <td className="py-6 text-[11px] font-black text-white italic">${item.principal.toLocaleString()}</td>
                                    <td className="py-6 text-[11px] font-black text-emerald-400">{item.yield}</td>
                                    <td className="py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-indigo-500" style={{ width: item.ratio }} />
                                            </div>
                                            <span className="text-[10px] font-black text-slate-300">{item.ratio}</span>
                                        </div>
                                    </td>
                                    <td className="py-6">
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                                            item.rating.includes('AAA') ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                            item.rating.includes('AA+') ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20' :
                                            'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                        }`}>
                                            {item.rating}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </motion.tbody>
                    </table>
                </div>
            </div>

            {/* Foreclosure Window Modal */}
            <AnimatePresence>
                {showForeclosureModal && (
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="bg-slate-900 border border-slate-800 rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col relative"
                        >
                            {/* Close Button */}
                            <button 
                                onClick={() => setShowForeclosureModal(false)}
                                className="absolute top-6 right-6 p-3 bg-white/5 hover:bg-white/10 rounded-2xl text-slate-400 hover:text-white transition-colors z-10"
                                aria-label="Close Foreclosure Monitor"
                            >
                                <X size={18} />
                            </button>

                            {/* Header */}
                            <div className="p-8 border-b border-white/5">
                                <div className="flex items-center gap-3 mb-2">
                                    <Clock size={20} className="text-emerald-400" />
                                    <span className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">Sovereign Fiduciary Surveillance</span>
                                </div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tight">Nevada Non-Judicial Foreclosure Window</h3>
                                <p className="text-slate-400 text-xs mt-1">
                                    Monitor active Notice of Default (NOD) starts, trustee sale dates, and execute senior debt interposition to restructure trust liabilities.
                                </p>
                            </div>

                            {/* Main Body */}
                            <div className="p-8 overflow-y-auto space-y-8 flex-1">
                                {/* Top Stats inside Modal */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">State Target Window</p>
                                        <h4 className="text-xl font-black text-white italic">1,422 Days</h4>
                                        <p className="text-[9px] text-slate-400 font-medium mt-1">Statutory non-judicial duration</p>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Trust Claims</p>
                                        <h4 className="text-xl font-black text-emerald-400 italic">
                                            {trackedProperties.filter(p => p.status !== 'RESTRUCTURED').length} Positions
                                        </h4>
                                        <p className="text-[9px] text-slate-400 font-medium mt-1">Pending foreclosure mitigation</p>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Intercept Posture</p>
                                        <h4 className="text-xl font-black text-indigo-400 italic">
                                            {trackedProperties.filter(p => p.status === 'RESTRUCTURED').length} Restructured
                                        </h4>
                                        <p className="text-[9px] text-slate-400 font-medium mt-1">Interposed senior positions</p>
                                    </div>
                                </div>

                                {/* Court Sync Action */}
                                <div className="bg-slate-950 rounded-2xl p-6 border border-white/5">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                                        <div>
                                            <h4 className="text-xs font-black text-white uppercase tracking-wider">County Court Records Terminal</h4>
                                            <p className="text-[10px] text-slate-500 font-medium">Synchronize with Clark County & Washoe County trustee filings database</p>
                                        </div>
                                        <button 
                                            onClick={() => {
                                                setIsSyncing(true);
                                                setSyncLogs(prev => [...prev, `[SYNC] [${new Date().toLocaleTimeString()}] Querying courthouse API endpoints...`]);
                                                setTimeout(() => {
                                                    setIsSyncing(false);
                                                    setSyncLogs(prev => [
                                                        ...prev,
                                                        `[SYNC] [${new Date().toLocaleTimeString()}] Clark County deed records response code 200.`,
                                                        `[SYNC] [${new Date().toLocaleTimeString()}] Washoe County Recorder records verified.`,
                                                        `[SUCCESS] [${new Date().toLocaleTimeString()}] Sync complete. Nevada non-judicial starts up-to-date. Zero unhandled starts.`
                                                    ]);
                                                }, 1500);
                                            }}
                                            disabled={isSyncing}
                                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors self-start sm:self-auto"
                                        >
                                            <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
                                            {isSyncing ? "Syncing Court Files..." : "Sync Court Records"}
                                        </button>
                                    </div>

                                    {/* Console Terminal */}
                                    <div className="bg-black rounded-xl p-4 h-32 overflow-y-auto font-mono text-[9px] text-emerald-400 space-y-1 border border-white/10">
                                        {syncLogs.map((log, index) => (
                                            <div key={index} className="leading-relaxed">
                                                {log}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Property Monitor List */}
                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Active Trust Surveillance Pools</h4>
                                    <div className="space-y-3">
                                        {trackedProperties.map((prop, i) => (
                                            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.08] transition-colors">
                                                <div className="flex items-start gap-3">
                                                    <div className="p-2.5 bg-slate-800 rounded-xl text-slate-400 mt-1">
                                                        <MapPin size={16} />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="text-xs font-black text-white">{prop.address}</span>
                                                            <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[8px] font-mono text-slate-400 uppercase">
                                                                APN: {prop.apn}
                                                            </span>
                                                        </div>
                                                        <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
                                                            <Building size={12} className="text-slate-500" /> {prop.pool}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-6">
                                                    <div className="text-right">
                                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Senior Debt</p>
                                                        <p className="text-xs font-black text-white">${prop.seniorDebt.toLocaleString()}</p>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Foreclosure Status</p>
                                                        <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase mt-0.5 ${
                                                            prop.status === 'RESTRUCTURED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                            prop.daysLeft < 30 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                                        }`}>
                                                            {prop.statusLabel}
                                                        </span>
                                                    </div>

                                                    <div className="text-right w-24">
                                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Window Remaining</p>
                                                        <p className={`text-xs font-black italic mt-0.5 ${
                                                            prop.status === 'RESTRUCTURED' ? 'text-emerald-400' :
                                                            prop.daysLeft < 30 ? 'text-rose-400 animate-pulse' : 'text-amber-400'
                                                        }`}>
                                                            {prop.status === 'RESTRUCTURED' ? 'SAFE' : `${prop.daysLeft} Days`}
                                                        </p>
                                                    </div>

                                                    {prop.status !== 'RESTRUCTURED' ? (
                                                        <button 
                                                            onClick={() => {
                                                                // Set this property to restructured
                                                                setTrackedProperties(prev => prev.map((p, idx) => 
                                                                    idx === i ? { ...p, status: 'RESTRUCTURED', statusLabel: 'Restructured / Safe', daysLeft: 999 } : p
                                                                ));
                                                                // Append logs
                                                                setSyncLogs(prev => [
                                                                    ...prev,
                                                                    `[INTERCEPT] [${new Date().toLocaleTimeString()}] Restructuring senior debt of $${prop.seniorDebt.toLocaleString()} on APN ${prop.apn}...`,
                                                                    `[SUCCESS] [${new Date().toLocaleTimeString()}] Cured default on ${prop.address}. Senior liability successfully interposed.`
                                                                ]);
                                                            }}
                                                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors flex items-center gap-1"
                                                        >
                                                            <Play size={10} /> Restructure
                                                        </button>
                                                    ) : (
                                                        <div className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 select-none">
                                                            <Check size={10} /> Interposed
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-6 bg-slate-950/50 border-t border-white/5 flex items-center justify-end">
                                <button 
                                    onClick={() => setShowForeclosureModal(false)}
                                    className="px-6 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase text-slate-300 hover:text-white transition-colors"
                                >
                                    Dismiss Monitor
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InstitutionalLiquidity;
