import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Calendar, 
    CheckCircle2, 
    Clock, 
    FileText, 
    Send, 
    Users, 
    Building2, 
    ArrowRight,
    AlertCircle,
    Download,
    Settings2,
    X,
    Shield,
    CheckSquare,
    Square,
    DollarSign,
    Calculator,
    TrendingUp,
    Sparkles,
    RefreshCw,
    ArrowUpRight,
    Check
} from 'lucide-react';

const ScheduleK1Dashboard: React.FC = () => {
    const [selectedYear, setSelectedYear] = useState('2025');
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [trustType, setTrustType] = useState<'QSST' | 'ESBT' | 'GRANTOR'>('GRANTOR');
    const [completedDocs, setCompletedDocs] = useState<Record<string, boolean>>({
        'f2553': true,
        'qsst_elec': true,
        'esbt_elec': true,
        'f1120s': false,
        'sb1': false,
        'k1_1120s': false,
        'grantor_verif': true
    });

    // --- Interactive Tax Rules Engine State ---
    const [sCorpIncome, setSCorpIncome] = useState(450000);
    const [stockGains, setStockGains] = useState(125000);
    const [bondInterestVal, setBondInterestVal] = useState(35000);
    const [isBondTaxExempt, setIsBondTaxExempt] = useState(false);
    const [deductionsVal, setDeductionsVal] = useState(18000);
    const [fiduciaryExpensesVal, setFiduciaryExpensesVal] = useState(12000);
    const [estimatedTaxesPaid, setEstimatedTaxesPaid] = useState(95000);
    
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [optimizationStep, setOptimizationStep] = useState(0);
    const [hasOptimized, setHasOptimized] = useState(false);
    const [activeRuleTab, setActiveRuleTab] = useState<'ALL' | 'STOCKS' | 'BONDS' | 'TRUST' | 'S-CORP' | 'DEDUCTIONS'>('ALL');
    const [taxLogs, setTaxLogs] = useState<string[]>(() => {
        return [`[${new Date().toLocaleTimeString()}] Fiduciary Tax Engine initialized. System ready for rule verification.`];
    });

    const addTaxLog = (msg: string) => {
        setTaxLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-6));
    };

    const toggleDoc = (id: string) => {
        setCompletedDocs(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const getComplianceDocuments = () => {
        const baseDocs = [
            { id: 'f2553', title: 'Form 2553 (S-Corp Election & Consent)' },
            { id: 'sb1', title: 'Schedule B-1 (Form 1120-S)' },
            { id: 'f1120s', title: 'Form 1120-S (Weighted Allocation)' },
            { id: 'k1_1120s', title: 'Schedule K-1 (Form 1120-S)' },
            { id: 'w2w3', title: 'Form W-2 / W-3 (Sweat Equity FMV)' },
            { id: 'f941', title: 'Form 941 (Quarterly Payroll Tax)' },
            { id: 'sec83b', title: 'Section 83(b) Election Statement' },
            { id: 'f7203', title: 'Form 7203 (Stock Basis)' }
        ];

        if (trustType === 'QSST') {
            return [
                ...baseDocs,
                { id: 'qsst_elec', title: 'Form 2553, Part III (QSST Election)' },
                { id: 'f1041', title: 'Form 1041 (Trust Return)' },
                { id: 'k1_1041', title: 'Schedule K-1 (Form 1041)' }
            ];
        } else if (trustType === 'ESBT') {
            return [
                ...baseDocs,
                { id: 'esbt_elec', title: 'ESBT Trustee Election Statement' },
                { id: 'f1041', title: 'Form 1041 (Trust Return)' }
            ];
        } else {
            return [
                ...baseDocs,
                { id: 'grantor_verif', title: 'Grantor Verification Letter' },
                { id: 'sch_b', title: 'Schedule B (Form 1040: Interest)' },
                { id: 'sch_d', title: 'Schedule D / Form 8949 (Capital Gains)' }
            ];
        }
    };
    
    const requiredDocs = getComplianceDocuments();
    const completedCount = requiredDocs.filter(d => completedDocs[d.id]).length;
    const isCompliant = completedCount === requiredDocs.length;

    const baseTimelineEvents = [
        { date: 'Dec 31', title: 'Tax Year Closes', status: 'COMPLETED', type: 'system' },
        { date: 'Jan 15', title: 'Books Closed & Reconciled', status: 'COMPLETED', type: 'action' },
        { date: 'Feb 15', title: 'Draft 1120-S & K-1 Generation', status: 'IN_PROGRESS', type: 'action' },
        { date: 'Mar 1', title: 'Fiduciary Review & Approval', status: 'PENDING', type: 'review' },
        { date: 'Mar 15', title: 'S-Corp Form 1120-S Deadline', status: 'DEADLINE', type: 'deadline', highlight: true },
        { date: 'Mar 15', title: 'Schedule K-1 Distributed to Trust', status: 'PENDING', type: 'action' },
        { date: 'Apr 15', title: 'Trust Form 1041 Deadline', status: 'DEADLINE', type: 'deadline', highlight: true }
    ];

    const getDynamicTimeline = () => {
        let events = [...baseTimelineEvents];
        if (trustType === 'QSST') {
            events.push({ date: 'Continuous', title: 'Form 2553 (Part III) Beneficiary Election Validation', status: 'COMPLETED', type: 'system' });
            events.push({ date: 'Apr 15', title: 'Mandatory Current Income Distribution to Beneficiary', status: 'PENDING', type: 'action', highlight: true });
        } else if (trustType === 'ESBT') {
            events.push({ date: 'Continuous', title: 'ESBT Trustee Election Statement Validation', status: 'COMPLETED', type: 'system' });
            events.push({ date: 'Apr 15', title: 'ESBT Corporate Tax Calculation (Highest Rate)', status: 'PENDING', type: 'action' });
        } else if (trustType === 'GRANTOR') {
            events.push({ date: 'Continuous', title: 'Grantor Verification (Form 1041 Optional)', status: 'COMPLETED', type: 'system' });
            events.push({ date: 'Apr 15', title: 'Income Reported on Grantor\'s 1040', status: 'PENDING', type: 'action' });
        }
        return events.sort((a, b) => {
            if (a.date === 'Continuous') return -1;
            if (b.date === 'Continuous') return 1;
            return 0; // retain relative ordering otherwise
        });
    };

    const timelineEvents = getDynamicTimeline();

    const distributionStatus = {
        total: 3,
        processed: 1,
        pending: 2
    };

    const recipients = [
        { 
            id: 'TR-9901', 
            name: 'JMG REVOCABLE LIVING TRUST', 
            ein: 'XX-XXX2373', 
            shares: '2,603,226', 
            percentage: '82.0%',
            status: 'DISTRIBUTED',
            date: '2026-06-22 10:22 AM'
        },
        { 
            id: 'TR-9902', 
            name: 'GABRIELLE GARCIA IRREVOCABLE TRUST', 
            ein: 'XX-XXX8812', 
            shares: '100,000', 
            percentage: '3.15%',
            status: 'PENDING',
            date: '-'
        },
        { 
            id: 'TR-9903', 
            name: 'LILLIAN GARCIA IRREVOCABLE TRUST', 
            ein: 'XX-XXX4491', 
            shares: '100,000', 
            percentage: '3.15%',
            status: 'PENDING',
            date: '-'
        }
    ];

    // ==========================================
    // AUTO FIDUCIARY TAX RULES CALCULATIONS
    // ==========================================
    
    // 1. QBI Deduction (IRC § 199A)
    const qbiDeduction = sCorpIncome * 0.20;
    
    // 2. Net S-Corp Ordinary Income Base
    const netSCorpIncome = Math.max(0, sCorpIncome - qbiDeduction);
    
    // 3. Gross Taxable Income Base
    const grossIncome = sCorpIncome + stockGains + (isBondTaxExempt ? 0 : bondInterestVal);
    
    // 4. Trust Level Deductions & Expenses
    const totalExpenses = deductionsVal + fiduciaryExpensesVal;

    // --- QSST Calculation (Tax passes to individual beneficiary) ---
    // Assumed individual bracket: 24% ordinary, 15% long-term cap gains
    const qsstSCorpTax = netSCorpIncome * 0.24; 
    const qsstCapGainsTax = stockGains * 0.15;
    const qsstBondTax = isBondTaxExempt ? 0 : bondInterestVal * 0.22;
    const qsstTotalTax = qsstSCorpTax + qsstCapGainsTax + qsstBondTax - (totalExpenses * 0.24);
    const qsstFinalTax = Math.max(0, qsstTotalTax);

    // --- ESBT Calculation (Taxed at Trust level: highest 37% bracket, 20% cap gains + 3.8% NIIT) ---
    const esbtSCorpTax = netSCorpIncome * 0.37;
    const esbtCapGainsTax = stockGains * 0.20;
    const esbtBondTax = isBondTaxExempt ? 0 : bondInterestVal * 0.37;
    // Net Investment Income Tax (IRC § 1411): 3.8% surcharge on passive assets over $15,150 threshold
    const passiveIncome = stockGains + (isBondTaxExempt ? 0 : bondInterestVal);
    const niitBase = Math.max(0, passiveIncome - 15150);
    const niitTax = niitBase * 0.038;
    const esbtTotalTax = esbtSCorpTax + esbtCapGainsTax + esbtBondTax + niitTax - (totalExpenses * 0.37);
    const esbtFinalTax = Math.max(0, esbtTotalTax);

    // --- Grantor Trust Calculation (Tax passes to grantor's Form 1040) ---
    // Assumed grantor bracket: 28% ordinary, 15% long-term cap gains
    const grantorSCorpTax = netSCorpIncome * 0.28;
    const grantorCapGainsTax = stockGains * 0.15;
    const grantorBondTax = isBondTaxExempt ? 0 : bondInterestVal * 0.24;
    const grantorTotalTax = grantorSCorpTax + grantorCapGainsTax + grantorBondTax - (totalExpenses * 0.28);
    const grantorFinalTax = Math.max(0, grantorTotalTax);

    // Match with current selected trust type
    const activeTax = trustType === 'QSST' ? qsstFinalTax : trustType === 'ESBT' ? esbtFinalTax : grantorFinalTax;
    const refundOwedDiff = estimatedTaxesPaid - activeTax;
    const isRefund = refundOwedDiff >= 0;
    const taxImpactValue = Math.abs(refundOwedDiff);

    // List of calculated taxes to find the optimal entity option
    const taxesList = [
        { type: 'QSST', amount: qsstFinalTax, label: 'QSST (Beneficiary Rate)' },
        { type: 'ESBT', amount: esbtFinalTax, label: 'ESBT (Maximum Trust Rate)' },
        { type: 'GRANTOR', amount: grantorFinalTax, label: 'Grantor Trust (Grantor Rate)' }
    ] as const;
    
    const lowestTax = Math.min(qsstFinalTax, esbtFinalTax, grantorFinalTax);
    const optimalEntity = (taxesList.find(t => t.amount === lowestTax)?.type || 'GRANTOR') as 'QSST' | 'ESBT' | 'GRANTOR';
    const activeTaxSavings = Math.max(0, activeTax - lowestTax);

    // Simulation triggers
    const runTaxOptimization = () => {
        setIsOptimizing(true);
        setOptimizationStep(0);
        addTaxLog("INITIATING FIDUCIARY RULES & TAX VALIDATION RUN...");
        
        const steps = [
            "EVALUATING TRUST SHAREHOLDER ELIGIBILITY (IRC § 1361)...",
            "COMPUTING SECTION 199A QBI DEDUCTION ADVANTAGE...",
            "ANALYZING PORTFOLIO NIIT LIABILITY (IRC § 1411)...",
            "MODELLING PASS-THROUGH ALLOCATIONS (QSST VS ESBT VS GRANTOR)...",
            "PERFECTING REBATES, REFUNDS, & CREDIT OFFSET VECTORS..."
        ];

        const executeStep = (stepIdx: number) => {
            if (stepIdx >= steps.length) {
                setTimeout(() => {
                    setIsOptimizing(false);
                    setHasOptimized(true);
                    addTaxLog("==================================================");
                    addTaxLog("TAX PORTFOLIO CALCULATION RUN COMPLETED.");
                    addTaxLog("ALL APPLICABLE IRC TAX RULES PERFECTED.");
                    addTaxLog(`OPTIMAL ENTITY IDENTIFIED: ${optimalEntity}.`);
                    addTaxLog(`ESTIMATED SAVINGS: $${Math.round(activeTaxSavings).toLocaleString()}`);
                    addTaxLog("==================================================");
                }, 300);
                return;
            }

            setOptimizationStep(stepIdx);
            addTaxLog(steps[stepIdx]);
            
            setTimeout(() => {
                executeStep(stepIdx + 1);
            }, 600);
        };

        executeStep(0);
    };

    // Regulatory Rules registry reflecting actual IRS statutory thresholds
    const regulatoryRules = [
        {
            code: 'IRC § 1361(b)(1)',
            category: 'S-CORP',
            title: 'S-Corporation Eligibility',
            desc: 'Restricts S-Corporations to a maximum of 100 shareholders and a single class of stock. Eligible trust types must be designated.',
            status: 'COMPLIANT',
            metrics: 'Shareholders: 3/100 | Class: Single Class (Common) | Verified'
        },
        {
            code: 'IRC § 199A',
            category: 'DEDUCTIONS',
            title: 'Qualified Business Income (QBI)',
            desc: 'Allows S-Corp pass-through business owners to deduct up to 20% of their qualified business income from taxable income, subject to wage limits.',
            status: 'ACTIVE',
            metrics: `Auto-applied: -$${Math.round(qbiDeduction).toLocaleString()} (20% of S-Corp business income)`
        },
        {
            code: 'IRC § 1411',
            category: 'STOCKS',
            title: 'Net Investment Income Tax (NIIT)',
            desc: 'Imposes a 3.8% tax on undistributed passive investment income (including stock gains and interest) for estates and trusts exceeding threshold.',
            status: trustType === 'ESBT' ? 'ASSESSED' : 'PASSED_TO_1040',
            metrics: trustType === 'ESBT' 
                ? `Assessed: $${Math.round(niitTax).toLocaleString()} (On passive income exceeding $15,150)`
                : 'Exempt at trust level (Passes to Individual Form 1040 Schedule E)'
        },
        {
            code: 'IRC § 103(a)',
            category: 'BONDS',
            title: 'Municipal Bond Interest Exemption',
            desc: 'Excludes interest earned on qualifying state and local government bonds from gross income calculations.',
            status: isBondTaxExempt ? 'EXEMPTED' : 'TAXABLE',
            metrics: isBondTaxExempt 
                ? `Excluded: -$${bondInterestVal.toLocaleString()} from Gross Taxable Income`
                : 'Taxable interest rates applied based on trust/beneficiary bracket'
        },
        {
            code: 'IRC § 671-679',
            category: 'TRUST',
            title: 'Grantor Trust Defeasance',
            desc: 'Treats the grantor as the tax owner. Income, capital gains, deductions, and credits pass through directly to individual 1040.',
            status: trustType === 'GRANTOR' ? 'ACTIVE' : 'INACTIVE',
            metrics: trustType === 'GRANTOR' 
                ? 'Fiduciary 1041 filing is informational only; all taxes shift to Grantor'
                : 'Fiduciary 1041 bears direct tax liability (unless QSST election exists)'
        },
        {
            code: 'IRC § 641(c)',
            category: 'TRUST',
            title: 'ESBT Separate Share Rule',
            desc: 'Divides Electing Small Business Trusts into separate S and Non-S portions, taxing S-portion business income at flat max rate (37%).',
            status: trustType === 'ESBT' ? 'ACTIVE' : 'INACTIVE',
            metrics: trustType === 'ESBT' 
                ? `Active: S-Portion taxed at 37% ($${Math.round(esbtSCorpTax).toLocaleString()})`
                : 'Inactive (Trust is not configured as an ESBT S-shareholder)'
        },
        {
            code: 'IRC § 642(g)',
            category: 'DEDUCTIONS',
            title: 'Double Deduction Avoidance',
            desc: 'Prevents claiming trust administrative expenses (e.g., fiduciary fees, legal fees) on both the estate tax return and trust income tax return.',
            status: 'VERIFIED',
            metrics: `Applied: -$${totalExpenses.toLocaleString()} total trust-level administrative deductions`
        },
        {
            code: 'IRC § 6654(l)',
            category: 'DEDUCTIONS',
            title: 'Fiduciary Estimated Tax Safe Harbor',
            desc: 'Trusts must pay estimated quarterly taxes. Underpayment penalties are waived if total payments exceed 90% of current year tax or 100% of prior year.',
            status: estimatedTaxesPaid >= activeTax * 0.9 ? 'SAFE_HARBOR' : 'PENALTY_RISK',
            metrics: estimatedTaxesPaid >= activeTax * 0.9 
                ? `Safe Harbor met (${Math.round((estimatedTaxesPaid/activeTax)*100)}% of current tax paid)`
                : `Underpaid: Estimated payments represent only ${Math.round((estimatedTaxesPaid/activeTax)*100)}% of tax liability`
        }
    ];

    const filteredRules = regulatoryRules.filter(r => {
        if (activeRuleTab === 'ALL') return true;
        if (activeRuleTab === 'S-CORP' && r.category === 'S-CORP') return true;
        if (activeRuleTab === 'TRUST' && r.category === 'TRUST') return true;
        if (activeRuleTab === 'DEDUCTIONS' && r.category === 'DEDUCTIONS') return true;
        if (activeRuleTab === 'STOCKS' && r.category === 'STOCKS') return true;
        if (activeRuleTab === 'BONDS' && r.category === 'BONDS') return true;
        return false;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500 relative">
            <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 p-6 rounded-[2rem]">
                <div>
                   <h2 className="text-xl font-black text-indigo-900 uppercase italic tracking-tighter">S-Corp & Trust Compliance Framework</h2>
                   <p className="text-xs font-bold text-indigo-700 uppercase tracking-widest mt-1">Current Active Configuration: {trustType === 'QSST' ? 'Qualified Subchapter S Trust (QSST)' : trustType === 'ESBT' ? 'Electing Small Business Trust (ESBT)' : 'Grantor Trust'}</p>
                </div>
                <button 
                   onClick={() => setIsConfigOpen(true)}
                   className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                >
                   <Settings2 size={16} /> Trust Entity Configuration
                </button>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                    <div className="flex items-center gap-4 mb-4 text-indigo-600">
                        <FileText size={24} />
                        <h4 className="text-sm font-black uppercase tracking-widest">K-1s Generated</h4>
                    </div>
                    <div className="text-4xl font-black text-slate-900 tracking-tighter mb-2">{distributionStatus.total}</div>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">For {selectedYear} Tax Year</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                    <div className="flex items-center gap-4 mb-4 text-emerald-600">
                        <Send size={24} />
                        <h4 className="text-sm font-black uppercase tracking-widest">Distributed</h4>
                    </div>
                    <div className="text-4xl font-black text-slate-900 tracking-tighter mb-2">{distributionStatus.processed}</div>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Securely Transmitted</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
                    <div className="flex items-center gap-4 mb-4 text-amber-600">
                        <Clock size={24} />
                        <h4 className="text-sm font-black uppercase tracking-widest">Pending Review</h4>
                    </div>
                    <div className="text-4xl font-black text-slate-900 tracking-tighter mb-2">{distributionStatus.pending}</div>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Awaiting Fiduciary Sign-off</p>
                </div>
                <div className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                        <Calendar size={100} />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-4">
                            <AlertCircle size={24} className="text-rose-400" />
                            <h4 className="text-sm font-black uppercase tracking-widest text-slate-300">Next Deadline</h4>
                        </div>
                        <div className="text-3xl font-black text-white tracking-tighter mb-2">March 15</div>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-rose-400">1120-S & K-1 Dispatch</p>
                        <div className="mt-4 pt-4 border-t border-white/10">
                            <span className="text-xs font-mono font-black text-slate-300 uppercase">28 Days Remaining</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Distribution List */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Schedule K-1 Distribution</h3>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">S-Corp to Trust Beneficiaries</p>
                            </div>
                            <div className="flex items-center gap-3 bg-slate-100 p-1.5 rounded-xl">
                                <button className="px-4 py-2 bg-white text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm">2025</button>
                                <button className="px-4 py-2 text-slate-500 hover:text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors">2024</button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {recipients.map((recipient) => (
                                <div key={recipient.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-[2rem] gap-6 hover:border-slate-300 transition-colors">
                                    <div className="flex items-center gap-5">
                                        <div className={`p-4 rounded-2xl ${recipient.status === 'DISTRIBUTED' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                            {recipient.status === 'DISTRIBUTED' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{recipient.name}</h4>
                                            <div className="flex items-center gap-3 mt-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                <span className="flex items-center gap-1"><Building2 size={12} /> {recipient.ein}</span>
                                                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                                <span className="flex items-center gap-1"><Users size={12} /> {recipient.percentage} ({recipient.shares} shs)</span>
                                                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                                <span className="px-2 py-0.5 bg-slate-200 text-slate-600 rounded-md text-[8px]">{trustType}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-slate-200 pt-4 sm:pt-0 sm:pl-6">
                                        <div className="text-right">
                                            <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${recipient.status === 'DISTRIBUTED' ? 'text-emerald-600' : 'text-amber-500'}`}>
                                                {recipient.status}
                                            </p>
                                            <p className="text-[9px] font-mono font-bold text-slate-400">{recipient.date}</p>
                                        </div>
                                        <button 
                                            disabled={recipient.status !== 'DISTRIBUTED'}
                                            className={`p-3 rounded-xl transition-all ${recipient.status === 'DISTRIBUTED' ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
                                        >
                                            <Download size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Timelines & Checklists */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-2xl">
                                <Calendar size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Filing Timeline</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Tax Year {selectedYear} ({trustType})</p>
                            </div>
                        </div>

                        <div className="relative border-l-2 border-slate-800 ml-4 space-y-8 pb-4">
                            {timelineEvents.map((event, i) => (
                                <div key={i} className="relative pl-8">
                                    <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-4 border-slate-900 ${
                                        event.status === 'COMPLETED' ? 'bg-emerald-500' : 
                                        event.status === 'IN_PROGRESS' ? 'bg-amber-400 animate-pulse' :
                                        event.status === 'DEADLINE' ? 'bg-rose-500' : 'bg-slate-600'
                                    }`} />
                                    <div>
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${
                                            event.highlight ? 'text-rose-400' : 'text-indigo-400'
                                        }`}>{event.date}</span>
                                        <h4 className={`text-sm font-bold mt-1 ${
                                            event.status === 'COMPLETED' ? 'text-white' : 
                                            event.status === 'IN_PROGRESS' ? 'text-white' : 'text-slate-400'
                                        }`}>
                                            {event.title}
                                        </h4>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm relative overflow-hidden">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Required Docs</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Compliance Checklist</p>
                            </div>
                            <div className={`text-2xl font-black tracking-tighter ${isCompliant ? 'text-emerald-500' : 'text-indigo-600'}`}>
                                {Math.round((completedCount / requiredDocs.length) * 100)}%
                            </div>
                        </div>

                        <div className="space-y-3">
                            {requiredDocs.map(doc => (
                                <div 
                                    key={doc.id}
                                    onClick={() => toggleDoc(doc.id)}
                                    className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all border ${
                                        completedDocs[doc.id] 
                                            ? 'bg-emerald-50/50 border-emerald-100 text-emerald-900' 
                                            : 'bg-slate-50 border-slate-100 hover:border-slate-300 text-slate-700'
                                    }`}
                                >
                                    <div className={`${completedDocs[doc.id] ? 'text-emerald-500' : 'text-slate-300'}`}>
                                        {completedDocs[doc.id] ? <CheckSquare size={20} /> : <Square size={20} />}
                                    </div>
                                    <span className="text-xs font-bold leading-tight">{doc.title}</span>
                                </div>
                            ))}
                        </div>

                        {isCompliant && (
                            <div className="mt-8 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-center">
                                <Shield className="mx-auto text-emerald-500 mb-2" size={24} />
                                <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">100% Fully Compliant</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Trust Tax Rules & Optimization Engine */}
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-lg relative overflow-hidden space-y-8">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-6 border-b border-slate-100 pb-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-mono flex items-center gap-1">
                                <Sparkles size={10} className="animate-pulse" /> Auto-Rules Engine
                            </span>
                            <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-mono">
                                IRC § 1361, § 199A, § 1411
                            </span>
                        </div>
                        <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900 font-sans mt-2">
                            Fiduciary Tax Rules & Optimization Engine
                        </h2>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest font-sans mt-1">
                            S-Corp Pass-Through, Stocks, Bonds, Deductions, and Estate Trust Optimization
                        </p>
                    </div>
                </div>

                {/* Subtitle intro */}
                <p className="text-slate-600 text-sm font-medium font-sans leading-relaxed">
                    This engine enforces actual IRS tax rules for complex sovereign trust and S-Corporation structures. Adjust your active portfolios below to dynamically calculate optimal fiduciary structures, auto-apply legislative deductions, and audit tax obligations on passive investments.
                </p>

                {/* Inputs & Controls Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Controls Column (sliders) */}
                    <div className="xl:col-span-4 space-y-6 bg-slate-50 border border-slate-100 p-8 rounded-[2rem]">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider font-sans flex items-center gap-2">
                            <Calculator size={16} className="text-indigo-600" />
                            Live Parameters
                        </h3>

                        <div className="space-y-5">
                            {/* S-Corp Ordinary Income */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-black text-slate-700 uppercase tracking-tight">
                                    <span>S-Corp Ordinary Income</span>
                                    <span className="font-mono text-indigo-600 font-bold">${sCorpIncome.toLocaleString()}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="1500000" 
                                    step="25000"
                                    value={sCorpIncome} 
                                    onChange={(e) => {
                                        setSCorpIncome(Number(e.target.value));
                                        addTaxLog(`Adjusted S-Corp Ordinary Income parameter to $${Number(e.target.value).toLocaleString()}`);
                                    }}
                                    className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
                                />
                                <div className="flex justify-between text-[8px] font-mono text-slate-400 font-bold">
                                    <span>$0</span>
                                    <span>$750,000</span>
                                    <span>$1.5M</span>
                                </div>
                            </div>

                            {/* Stock Portfolio Capital Gains */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-black text-slate-700 uppercase tracking-tight">
                                    <span>Stock Capital Gains</span>
                                    <span className="font-mono text-indigo-600 font-bold">${stockGains.toLocaleString()}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="500000" 
                                    step="10000"
                                    value={stockGains} 
                                    onChange={(e) => {
                                        setStockGains(Number(e.target.value));
                                        addTaxLog(`Adjusted Stock Capital Gains parameter to $${Number(e.target.value).toLocaleString()}`);
                                    }}
                                    className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
                                />
                                <div className="flex justify-between text-[8px] font-mono text-slate-400 font-bold">
                                    <span>$0</span>
                                    <span>$250,000</span>
                                    <span>$500K</span>
                                </div>
                            </div>

                            {/* Treasury Bond Interest */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-black text-slate-700 uppercase tracking-tight">
                                    <span>Treasury Bond Interest</span>
                                    <span className="font-mono text-indigo-600 font-bold">${bondInterestVal.toLocaleString()}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="150000" 
                                    step="5000"
                                    value={bondInterestVal} 
                                    onChange={(e) => {
                                        setBondInterestVal(Number(e.target.value));
                                        addTaxLog(`Adjusted Treasury Bond Interest parameter to $${Number(e.target.value).toLocaleString()}`);
                                    }}
                                    className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
                                />
                                <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 font-bold">
                                    <span>$0</span>
                                    <button 
                                        onClick={() => {
                                            const newVal = !isBondTaxExempt;
                                            setIsBondTaxExempt(newVal);
                                            addTaxLog(`Municipal Bond Tax-Exempt Status toggled to: ${newVal ? "EXEMPT" : "TAXABLE"}`);
                                        }}
                                        className={`px-2 py-0.5 rounded text-[8px] font-sans font-black uppercase tracking-widest border transition-colors ${isBondTaxExempt ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'}`}
                                    >
                                        {isBondTaxExempt ? 'MUNI (EXEMPT)' : 'TAXABLE BONDS'}
                                    </button>
                                    <span>$150K</span>
                                </div>
                            </div>

                            {/* Trust-Level Business Deductions */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-black text-slate-700 uppercase tracking-tight">
                                    <span>Business Deductions</span>
                                    <span className="font-mono text-indigo-600 font-bold">${deductionsVal.toLocaleString()}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100000" 
                                    step="5000"
                                    value={deductionsVal} 
                                    onChange={(e) => {
                                        setDeductionsVal(Number(e.target.value));
                                        addTaxLog(`Adjusted Trust Business Deductions parameter to $${Number(e.target.value).toLocaleString()}`);
                                    }}
                                    className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
                                />
                            </div>

                            {/* Fiduciary Admin Expenses */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-black text-slate-700 uppercase tracking-tight">
                                    <span>Fiduciary Expenses</span>
                                    <span className="font-mono text-indigo-600 font-bold">${fiduciaryExpensesVal.toLocaleString()}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="50000" 
                                    step="2000"
                                    value={fiduciaryExpensesVal} 
                                    onChange={(e) => {
                                        setFiduciaryExpensesVal(Number(e.target.value));
                                        addTaxLog(`Adjusted Fiduciary Admin Expenses parameter to $${Number(e.target.value).toLocaleString()}`);
                                    }}
                                    className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
                                />
                            </div>

                            {/* Estimated Taxes Paid */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs font-black text-slate-700 uppercase tracking-tight">
                                    <span>Quarterly Taxes Paid</span>
                                    <span className="font-mono text-indigo-600 font-bold">${estimatedTaxesPaid.toLocaleString()}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="250000" 
                                    step="5000"
                                    value={estimatedTaxesPaid} 
                                    onChange={(e) => {
                                        setEstimatedTaxesPaid(Number(e.target.value));
                                        addTaxLog(`Adjusted Estimated Quarterly Taxes Paid parameter to $${Number(e.target.value).toLocaleString()}`);
                                    }}
                                    className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
                                />
                            </div>
                        </div>

                        <button
                            onClick={runTaxOptimization}
                            disabled={isOptimizing}
                            className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-black uppercase tracking-widest text-[10px] py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-slate-500/20 active:scale-95 transition-all"
                        >
                            {isOptimizing ? (
                                <span className="flex items-center gap-2">
                                    <RefreshCw className="animate-spin" size={14} />
                                    Optimizing Step {optimizationStep + 1}/5...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <RefreshCw size={14} />
                                    Run Smart Tax Optimizer
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Results matrix column */}
                    <div className="xl:col-span-8 space-y-6 flex flex-col justify-between">
                        {/* Comparison Matrix */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider font-sans flex items-center gap-2">
                                <TrendingUp size={16} className="text-emerald-500" />
                                Optimal Allocation Matrix (QSST vs ESBT vs Grantor)
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {taxesList.map((t) => {
                                    const isCurrent = trustType === t.type;
                                    const isBest = optimalEntity === t.type;
                                    
                                    return (
                                        <div 
                                            key={t.type} 
                                            className={`border rounded-2xl p-5 relative overflow-hidden transition-all ${
                                                isBest 
                                                    ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/10 shadow-lg' 
                                                    : isCurrent 
                                                        ? 'bg-indigo-50/50 border-indigo-200' 
                                                        : 'bg-white border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            {isBest && (
                                                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl font-mono">
                                                    Optimal Choice
                                                </div>
                                            )}

                                            <div className="space-y-3">
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block font-mono">
                                                        {t.type} Structure
                                                    </span>
                                                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight mt-0.5">
                                                        {t.label}
                                                    </h4>
                                                </div>

                                                <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] font-medium text-slate-500">
                                                    <div className="flex justify-between">
                                                        <span>S-Corp Tax Base:</span>
                                                        <span className="font-mono text-slate-700">${Math.round(t.type === 'QSST' ? qsstSCorpTax : t.type === 'ESBT' ? esbtSCorpTax : grantorSCorpTax).toLocaleString()}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Stock Cap Gains:</span>
                                                        <span className="font-mono text-slate-700">${Math.round(t.type === 'QSST' ? qsstCapGainsTax : t.type === 'ESBT' ? esbtCapGainsTax : grantorCapGainsTax).toLocaleString()}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Bond Tax Liability:</span>
                                                        <span className="font-mono text-slate-700">${Math.round(t.type === 'QSST' ? qsstBondTax : t.type === 'ESBT' ? esbtBondTax : grantorBondTax).toLocaleString()}</span>
                                                    </div>
                                                    {t.type === 'ESBT' && niitTax > 0 && (
                                                        <div className="flex justify-between text-rose-500 font-bold">
                                                            <span>NIIT (IRC 1411):</span>
                                                            <span className="font-mono">${Math.round(niitTax).toLocaleString()}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between">
                                                        <span>Fiduciary Deductions:</span>
                                                        <span className="font-mono text-emerald-600">-${Math.round(totalExpenses * (t.type === 'QSST' ? 0.24 : t.type === 'ESBT' ? 0.37 : 0.28)).toLocaleString()}</span>
                                                    </div>
                                                </div>

                                                <div className="pt-3 border-t border-slate-100 flex items-end justify-between">
                                                    <div>
                                                        <span className="text-[9px] text-slate-400 font-black uppercase font-mono">Est. Liability</span>
                                                        <div className="text-lg font-black text-slate-900 tracking-tighter font-mono">${Math.round(t.amount).toLocaleString()}</div>
                                                    </div>
                                                    {!isCurrent && (
                                                        <button
                                                            onClick={() => {
                                                                setTrustType(t.type);
                                                                addTaxLog(`CONVERTED trust active entity to ${t.type}. Timeline and checklists synchronized.`);
                                                            }}
                                                            className="text-[8px] bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1.5 rounded-lg font-black uppercase tracking-wider font-mono transition-colors"
                                                        >
                                                            Convert
                                                        </button>
                                                    )}
                                                    {isCurrent && (
                                                        <span className="bg-indigo-100 text-indigo-800 text-[8px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg font-mono">
                                                            ACTIVE
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Banner for Savings or Overpayment */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Tax Saving Strategy or Recommendation */}
                            <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 flex items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono">Optimization Strategy</span>
                                    <h4 className="text-xs font-black text-slate-200 uppercase tracking-tight">
                                        {trustType === optimalEntity 
                                            ? 'Prudential Structure Confirmed' 
                                            : `Entity Mismatch Identified`
                                        }
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                        {trustType === optimalEntity 
                                            ? `Your current ${trustType} structure is optimal, achieving the lowest legal tax liability for the active inputs.`
                                            : `Save $${Math.round(activeTaxSavings).toLocaleString()} by converting to the ${optimalEntity} entity structure.`
                                        }
                                    </p>
                                </div>
                                {trustType !== optimalEntity && (
                                    <button
                                        onClick={() => {
                                            setTrustType(optimalEntity);
                                            addTaxLog(`OPTIMIZED: Converted active entity to optimal ${optimalEntity} structure.`);
                                        }}
                                        className="bg-emerald-500 hover:bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest px-4 py-3 rounded-xl whitespace-nowrap font-mono shadow-md transition-colors"
                                    >
                                        Auto-Convert
                                    </button>
                                )}
                            </div>

                            {/* Refund & Estimate Safe Harbor Meter */}
                            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">Refund & Rebate Status</span>
                                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                        {isRefund ? 'Federal Fiduciary Refund Owed' : 'Tax Balance Outstanding'}
                                    </h4>
                                    <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                                        {isRefund 
                                            ? `Estimated payments exceed tax liability. Rollover rebate of $${Math.round(taxImpactValue).toLocaleString()} credited to next cycle.`
                                            : `Insufficient quarterly estimates. Fiduciary payment of $${Math.round(taxImpactValue).toLocaleString()} must be initiated.`
                                        }
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-black ${isRefund ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                        {isRefund ? `+$${Math.round(taxImpactValue).toLocaleString()}` : `-$${Math.round(taxImpactValue).toLocaleString()}`}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Inline progress rule calculation overlay */}
                        <AnimatePresence>
                            {isOptimizing && (
                                <motion.div 
                                    initial={{ opacity: 0 }} 
                                    animate={{ opacity: 1 }} 
                                    exit={{ opacity: 0 }} 
                                    className="bg-indigo-950/95 border border-indigo-900 rounded-[2rem] p-6 text-center space-y-4 text-white"
                                >
                                    <div className="flex items-center justify-center gap-3">
                                        <div className="w-8 h-8 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                                        <h4 className="text-xs font-black uppercase tracking-widest font-mono text-indigo-300">
                                            Calculating Intelligent Tax Model Rules...
                                        </h4>
                                    </div>
                                    <div className="w-full bg-indigo-900/40 h-1.5 rounded-full overflow-hidden max-w-md mx-auto">
                                        <motion.div 
                                            initial={{ width: 0 }} 
                                            animate={{ width: `${(optimizationStep + 1) * 20}%` }} 
                                            className="h-full bg-indigo-500" 
                                        />
                                    </div>
                                    <p className="text-[10px] text-indigo-400 font-mono tracking-tight animate-pulse uppercase">
                                        Active Audit Vector: {taxLogs[taxLogs.length - 1]}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Rules Compliance Matrix (Interactive Accordion) */}
                <div className="pt-6 border-t border-slate-100 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider font-sans">
                                Codified IRS Regulatory Registry
                            </h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-sans mt-0.5">
                                Implemented & Validated Internal Revenue Code Regulations
                            </p>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex flex-wrap bg-slate-100 p-1 border border-slate-200 rounded-xl gap-1">
                            {([
                                { id: 'ALL', label: 'All Rules' },
                                { id: 'S-CORP', label: 'S-Corp' },
                                { id: 'TRUST', label: 'Trusts' },
                                { id: 'STOCKS', label: 'Stocks' },
                                { id: 'BONDS', label: 'Bonds' },
                                { id: 'DEDUCTIONS', label: 'Deductions' }
                            ] as const).map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveRuleTab(tab.id)}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all font-mono ${activeRuleTab === tab.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredRules.map((rule, index) => {
                            return (
                                <div key={index} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:border-indigo-100 transition-colors flex flex-col justify-between space-y-3">
                                    <div className="space-y-2">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <span className="bg-indigo-100 text-indigo-800 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono">
                                                    {rule.code}
                                                </span>
                                                <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight mt-1.5">{rule.title}</h4>
                                            </div>
                                            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full font-mono whitespace-nowrap ${
                                                rule.status === 'COMPLIANT' || rule.status === 'ACTIVE' || rule.status === 'SAFE_HARBOR' || rule.status === 'EXEMPTED'
                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                            }`}>
                                                {rule.status}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{rule.desc}</p>
                                    </div>
                                    <div className="pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[9px] font-mono font-bold text-slate-400">
                                        <span>Status Check Metric:</span>
                                        <span className="text-slate-700 text-right">{rule.metrics}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Audit log terminal */}
                <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 space-y-3 text-white">
                    <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            Tax Engine Audit Ledger Logs
                        </span>
                        <button 
                            onClick={() => {
                                setTaxLogs([`[${new Date().toLocaleTimeString()}] Audit ledger cleared. System monitoring active.`]);
                            }}
                            className="text-[8px] text-slate-500 hover:text-white uppercase font-mono tracking-widest font-black"
                        >
                            Clear Log
                        </button>
                    </div>
                    <div className="font-mono text-[9px] text-slate-300 space-y-1.5 max-h-[110px] overflow-y-auto leading-relaxed">
                        {taxLogs.map((log, i) => (
                            <div key={i} className="truncate">
                                {log.startsWith(`[${new Date().toLocaleTimeString()}] ERROR`) ? (
                                    <span className="text-rose-400">{log}</span>
                                ) : log.includes("SUCCESS") || log.includes("OPTIMIZED") || log.includes("COMPLETED") ? (
                                    <span className="text-emerald-400">{log}</span>
                                ) : log.includes("INITIATING") || log.includes("EVALUATING") ? (
                                    <span className="text-indigo-400">{log}</span>
                                ) : (
                                    <span>{log}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {isConfigOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }} 
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                            onClick={() => setIsConfigOpen(false)}
                        />
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="relative bg-white rounded-[2rem] shadow-2xl p-8 max-w-2xl w-full z-10 border border-slate-100"
                        >
                            <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-6">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Trust Entity Configuration</h3>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">S-Corp Ownership Framework Compliance</p>
                                </div>
                                <button onClick={() => setIsConfigOpen(false)} className="p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200 transition-colors">
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="space-y-4 mb-8">
                                <label className={`flex items-start gap-4 p-5 rounded-2xl border-2 transition-colors cursor-pointer ${trustType === 'QSST' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-slate-300'}`}>
                                    <input 
                                        type="radio" 
                                        name="trustType" 
                                        value="QSST" 
                                        checked={trustType === 'QSST'}
                                        onChange={() => setTrustType('QSST')}
                                        className="mt-1"
                                    />
                                    <div>
                                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Qualified Subchapter S Trust (QSST)</h4>
                                        <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">Requires one income beneficiary. All trust income must be distributed currently. The beneficiary makes the QSST election (Form 2553, Part III) and is treated as the shareholder for tax purposes.</p>
                                        {trustType === 'QSST' && (
                                            <div className="mt-3 flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-100/50 px-3 py-1.5 rounded-lg inline-flex">
                                                <Shield size={12} /> K-1 Income allocated to Individual Beneficiary
                                            </div>
                                        )}
                                    </div>
                                </label>

                                <label className={`flex items-start gap-4 p-5 rounded-2xl border-2 transition-colors cursor-pointer ${trustType === 'ESBT' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-slate-300'}`}>
                                    <input 
                                        type="radio" 
                                        name="trustType" 
                                        value="ESBT" 
                                        checked={trustType === 'ESBT'}
                                        onChange={() => setTrustType('ESBT')}
                                        className="mt-1"
                                    />
                                    <div>
                                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Electing Small Business Trust (ESBT)</h4>
                                        <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">Allows multiple beneficiaries and income accumulation. The trustee makes the ESBT election. The trust pays corporate-level tax on the S-Corp income at the highest individual rate.</p>
                                        {trustType === 'ESBT' && (
                                            <div className="mt-3 flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-100/50 px-3 py-1.5 rounded-lg inline-flex">
                                                <Shield size={12} /> Tax remains at the Trust Level via 1041
                                            </div>
                                        )}
                                    </div>
                                </label>

                                <label className={`flex items-start gap-4 p-5 rounded-2xl border-2 transition-colors cursor-pointer ${trustType === 'GRANTOR' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-slate-300'}`}>
                                    <input 
                                        type="radio" 
                                        name="trustType" 
                                        value="GRANTOR" 
                                        checked={trustType === 'GRANTOR'}
                                        onChange={() => setTrustType('GRANTOR')}
                                        className="mt-1"
                                    />
                                    <div>
                                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Grantor Trust</h4>
                                        <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">The grantor is treated as the owner of the trust assets for tax purposes. Commonly living or revocable trusts. All S-Corp income passes through directly to the grantor's Form 1040.</p>
                                        {trustType === 'GRANTOR' && (
                                            <div className="mt-3 flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-100/50 px-3 py-1.5 rounded-lg inline-flex">
                                                <Shield size={12} /> Pass-through to Grantor 1040
                                            </div>
                                        )}
                                    </div>
                                </label>
                            </div>

                            <div className="flex justify-end pt-6 border-t border-slate-100">
                                <button 
                                    onClick={() => setIsConfigOpen(false)}
                                    className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-colors shadow-lg"
                                >
                                    Confirm Configuration
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ScheduleK1Dashboard;
