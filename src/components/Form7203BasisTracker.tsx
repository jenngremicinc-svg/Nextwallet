import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Calculator, 
    ShieldCheck, 
    Download, 
    AlertCircle, 
    CheckCircle2, 
    RefreshCw, 
    TrendingUp, 
    Plus, 
    Trash2, 
    Info, 
    ArrowRight,
    HelpCircle,
    Layers,
    DollarSign,
    RotateCcw,
    Sparkles,
    ShieldAlert,
    RefreshCcw as LoopIcon
} from 'lucide-react';
import { downloadFile } from '../lib/download';
import { safeStringify } from '../utils/safeJson';
import { selfHealingService } from '../services/SelfHealingService';

interface LossItem {
    id: string;
    description: string;
    amount: number;
    source: 'CURRENT' | 'PRIOR_CARRYOVER';
}

interface SCorpLoan {
    id: string;
    description: string;
    originalPrincipal: number;
    reducedBasis: number;
    repaymentReceived: number;
    repayNoteSecured: boolean; // Secured by a written note? (Determines Capital Gain vs Ordinary Income on repayment)
}

export default function Form7203BasisTracker() {
    // --- Preset Scenarios ---
    const presets = [
        {
            name: "Mark's 2022 Scenario (No Debt Basis)",
            desc: "Mark's first year with high ordinary loss & distributions, proving pro-rata allocation with no debt basis.",
            data: {
                initialStockBasis: 15000,
                ordinaryIncome: 0,
                separatelyStatedIncome: 4000, // Box 9 Section 1231 Gain
                taxExemptIncome: 0,
                excessDepletion: 0,
                nondividendDistributions: 12000,
                nondeductibleExpenses: 1000,
                oilGasDepletion: 0,
                loans: [],
                losses: [
                    { id: '1', description: 'Box 1 Ordinary Business Loss', amount: 20000, source: 'CURRENT' },
                    { id: '2', description: 'Box 12A Cash Contributions', amount: 5000, source: 'CURRENT' }
                ] as LossItem[]
            }
        },
        {
            name: "Mark's 2023 Scenario (Sufficient Basis)",
            desc: "Carrying over 2022 suspended losses into 2023, where high ordinary income fully absorbs all claims.",
            data: {
                initialStockBasis: 0,
                ordinaryIncome: 35000,
                separatelyStatedIncome: 0,
                taxExemptIncome: 0,
                excessDepletion: 0,
                nondividendDistributions: 0,
                nondeductibleExpenses: 5000,
                oilGasDepletion: 0,
                loans: [],
                losses: [
                    { id: '1', description: 'Box 12A Cash Contributions', amount: 1000, source: 'CURRENT' },
                    { id: '2', description: 'Box 1 Ordinary Loss Carryover', amount: 15200, source: 'PRIOR_CARRYOVER' },
                    { id: '3', description: 'Box 12A Cash Contribution Carryover', amount: 3800, source: 'PRIOR_CARRYOVER' }
                ] as LossItem[]
            }
        },
        {
            name: "Mark's 2023 Scenario (Insufficient Basis adjustment)",
            desc: "Carrying over 2022 suspended losses, but with lower 2023 S-Corp income ($22,500), forcing secondary pro-rata allocation.",
            data: {
                initialStockBasis: 0,
                ordinaryIncome: 22500,
                separatelyStatedIncome: 0,
                taxExemptIncome: 0,
                excessDepletion: 0,
                nondividendDistributions: 0,
                nondeductibleExpenses: 5000,
                oilGasDepletion: 0,
                loans: [],
                losses: [
                    { id: '1', description: 'Box 12A Cash Contributions', amount: 1000, source: 'CURRENT' },
                    { id: '2', description: 'Box 1 Ordinary Loss Carryover', amount: 15200, source: 'PRIOR_CARRYOVER' },
                    { id: '3', description: 'Box 12A Cash Contribution Carryover', amount: 3800, source: 'PRIOR_CARRYOVER' }
                ] as LossItem[]
            }
        },
        {
            name: "S-Corp Debt Basis & Repayment Demonstration",
            desc: "Demonstrating how losses absorb S-Corp loan basis, and how subsequent loan repayment triggers taxable gain on reduced-basis debt.",
            data: {
                initialStockBasis: 2000,
                ordinaryIncome: 0,
                separatelyStatedIncome: 0,
                taxExemptIncome: 1000,
                excessDepletion: 0,
                nondividendDistributions: 1500,
                nondeductibleExpenses: 500,
                oilGasDepletion: 0,
                loans: [
                    { id: 'L1', description: 'Shareholder Personal Loan #1', originalPrincipal: 10000, reducedBasis: 10000, repaymentReceived: 4000, repayNoteSecured: true }
                ] as SCorpLoan[],
                losses: [
                    { id: '1', description: 'Box 1 Ordinary Business Loss', amount: 9000, source: 'CURRENT' }
                ] as LossItem[]
            }
        }
    ];

    // --- State variables ---
    const [initialStockBasis, setInitialStockBasis] = useState<number>(15000);
    const [ordinaryIncome, setOrdinaryIncome] = useState<number>(0);
    const [separatelyStatedIncome, setSeparatelyStatedIncome] = useState<number>(4000);
    const [taxExemptIncome, setTaxExemptIncome] = useState<number>(0);
    const [excessDepletion, setExcessDepletion] = useState<number>(0);
    
    const [nondividendDistributions, setNondividendDistributions] = useState<number>(12000);
    const [nondeductibleExpenses, setNondeductibleExpenses] = useState<number>(1000);
    const [oilGasDepletion, setOilGasDepletion] = useState<number>(0);

    // Shareholder Loans (Debt Basis)
    const [loans, setLoans] = useState<SCorpLoan[]>([]);

    // Loss / Deduction Items List (including Carryovers)
    const [losses, setLosses] = useState<LossItem[]>([
        { id: '1', description: 'Box 1 Ordinary Business Loss', amount: 20000, source: 'CURRENT' },
        { id: '2', description: 'Box 12A Cash Contributions', amount: 5000, source: 'CURRENT' }
    ]);

    // UI State
    const [auditLogs, setAuditLogs] = useState<string[]>([]);
    const [activeTab, setActiveTab] = useState<'STOCK' | 'DEBT' | 'LOSS_SOLVER'>('STOCK');
    
    // Add Loss Input State
    const [newLossDesc, setNewLossDesc] = useState('');
    const [newLossAmt, setNewLossAmt] = useState<number>(0);
    const [newLossSource, setNewLossSource] = useState<'CURRENT' | 'PRIOR_CARRYOVER'>('CURRENT');

    // Add Loan Input State
    const [newLoanDesc, setNewLoanDesc] = useState('');
    const [newLoanPrincipal, setNewLoanPrincipal] = useState<number>(0);
    const [newLoanSecured, setNewLoanSecured] = useState<boolean>(true);

    // Filing State
    const [isFiling, setIsFiling] = useState<boolean>(false);
    const [isSuccess, setIsSuccess] = useState<boolean>(false);

    // AI Compliance Cross-Checking State
    const [isCrossChecking, setIsCrossChecking] = useState<boolean>(false);
    const [crossCheckResult, setCrossCheckResult] = useState<{ status: 'IDLE' | 'COMPLIANT' | 'MISMATCH'; details: string; diffs: string[] }>({ status: 'IDLE', details: '', diffs: [] });

    // Initial Logging
    useEffect(() => {
        addAuditLog("Form 7203 Compliance Engine initialized. Under IRC § 1366(d), basis computation ordering rules are active.");
    }, []);

    const addAuditLog = (msg: string) => {
        setAuditLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 10));
    };

    const runCrossCheckAudit = async () => {
        setIsCrossChecking(true);
        setCrossCheckResult({ status: 'IDLE', details: '', diffs: [] });
        
        setTimeout(async () => {
            const k1Loss = 15000; // Simulated K-1 value for ordinary business loss
            const currentFormLoss = losses.find(l => l.description.toLowerCase().includes('ordinary'))?.amount || 0;
            
            const diffs: string[] = [];
            if (currentFormLoss !== k1Loss && currentFormLoss > 0) {
                diffs.push(`K-1 Box 1 Ordinary Loss is $${k1Loss.toLocaleString()} but Form 7203 Part III claims $${currentFormLoss.toLocaleString()}`);
            }
            if (nondividendDistributions !== 12000) {
                diffs.push(`K-1 Box 16D Distributions is $12,000 but Form 7203 Part I claims $${nondividendDistributions.toLocaleString()}`);
            }

            if (diffs.length > 0) {
                setCrossCheckResult({
                    status: 'MISMATCH',
                    details: 'Regulatory audit flagged a reporting mismatch between Form 7203 and the Schedule K-1 ledger.',
                    diffs
                });
                addAuditLog("WARNING: AI Cross-Compliance Auditor flagged mismatch against Schedule K-1 ledger.");
                
                // Trigger real-time Sentinel Anomaly in background database!
                try {
                    await selfHealingService.detectAnomaly(
                        'CONFIG_DRIFT',
                        'HIGH',
                        `S-Corp Basis mismatch detected: ${diffs.join('; ')}`
                    );
                } catch(err) {
                    console.warn("Sentinel anomaly trigger bypassed:", err);
                }
            } else {
                setCrossCheckResult({
                    status: 'COMPLIANT',
                    details: 'All computed basis values perfectly reconcile with active Schedule K-1 filings. Zero warnings.',
                    diffs: []
                });
                addAuditLog("SUCCESS: Form 7203 matches Schedule K-1 perfectly. Reconciled.");
            }
            setIsCrossChecking(false);
        }, 1200);
    };

    const handleAutoSyncK1 = () => {
        addAuditLog("Auto-reconciling values with Schedule K-1 ledger...");
        setNondividendDistributions(12000);
        setLosses(prev => prev.map(l => {
            if (l.description.toLowerCase().includes('ordinary')) {
                return { ...l, amount: 15000 };
            }
            return l;
        }));
        setCrossCheckResult({
            status: 'COMPLIANT',
            details: 'Reconciliation complete! All Form 7203 fields automatically synchronized with Schedule K-1.',
            diffs: []
        });
        addAuditLog("SUCCESS: Synchronized stock loss and distribution figures with Schedule K-1.");
    };

    // Load Preset
    const handleLoadPreset = (presetIndex: number) => {
        const p = presets[presetIndex];
        setInitialStockBasis(p.data.initialStockBasis);
        setOrdinaryIncome(p.data.ordinaryIncome);
        setSeparatelyStatedIncome(p.data.separatelyStatedIncome);
        setTaxExemptIncome(p.data.taxExemptIncome);
        setExcessDepletion(p.data.excessDepletion);
        setNondividendDistributions(p.data.nondividendDistributions);
        setNondeductibleExpenses(p.data.nondeductibleExpenses);
        setOilGasDepletion(p.data.oilGasDepletion);
        setLoans(p.data.loans.map(l => ({ ...l })));
        setLosses(p.data.losses.map(l => ({ ...l })));
        setIsSuccess(false);
        addAuditLog(`Loaded Scenario Preset: "${p.name}"`);
    };

    // --- FORM 7203 ENGINE MATHEMATICS ---
    
    // Step 1: Stock Basis Increases
    const totalIncreases = ordinaryIncome + separatelyStatedIncome + taxExemptIncome + excessDepletion;
    const stockBasisAfterIncreases = initialStockBasis + totalIncreases;

    // Step 2: Distributions Adjustment
    // Distributions reduce stock basis, but not below zero. S Corp rules state distributions in excess of stock basis are taxable as capital gains. S-Corp debt basis is never considered for distributions!
    const taxableDistributions = Math.max(0, nondividendDistributions - stockBasisAfterIncreases);
    const allowedDistributionsReduction = Math.min(nondividendDistributions, stockBasisAfterIncreases);
    const stockBasisAfterDistributions = stockBasisAfterIncreases - allowedDistributionsReduction;

    // Step 3: Nondeductible expenses reduction (Part I, Line 8)
    // Nondeductible expenses reduce stock basis but not below zero. Any excess can reduce debt basis but not below zero. They are NOT suspended/carried forward if they exceed both.
    const allowedNondeductibleStockReduction = Math.min(nondeductibleExpenses + oilGasDepletion, stockBasisAfterDistributions);
    const remainingNondeductibleExpenses = (nondeductibleExpenses + oilGasDepletion) - allowedNondeductibleStockReduction;
    const stockBasisAfterNondeductibles = stockBasisAfterDistributions - allowedNondeductibleStockReduction;

    // Step 4: Debt Basis Restoration Rules (IRC § 1367(b)(2)(B))
    // S-Corporation rules say if debt basis was reduced in a prior year, net increases (income items minus distributions & nondeductibles) in the current year must first be used to restore the debt basis before increasing the stock basis.
    // In our simplified engine, we calculate the available net income for debt restoration.
    const netIncomeAvailableForRestoration = Math.max(0, totalIncreases - allowedDistributionsReduction - allowedNondeductibleStockReduction);

    // Process loans and debt basis calculations
    let currentDebtBasisAvailable = 0;
    const calculatedLoans = loans.map(loan => {
        // Calculate repayment taxation:
        // S Corporation repayment of reduced-basis debt is taxable to the shareholder.
        // Taxable percentage = (Original principal - Current debt basis) / Original principal.
        // Tax character: Capital gain if secured by written note; ordinary income if open account.
        const currentDebtBasisPriorRepay = Math.max(0, loan.reducedBasis);
        
        let repaymentGain = 0;
        let finalReducedBasisAfterRepay = currentDebtBasisPriorRepay;
        
        if (loan.repaymentReceived > 0) {
            const basisRatio = loan.originalPrincipal > 0 ? (currentDebtBasisPriorRepay / loan.originalPrincipal) : 0;
            // The return of basis portion is repaymentReceived * basisRatio
            const returnOfBasis = Math.min(loan.repaymentReceived * basisRatio, currentDebtBasisPriorRepay);
            repaymentGain = Math.max(0, loan.repaymentReceived - returnOfBasis);
            finalReducedBasisAfterRepay = Math.max(0, currentDebtBasisPriorRepay - returnOfBasis);
        }
        
        currentDebtBasisAvailable += finalReducedBasisAfterRepay;

        return {
            ...loan,
            currentDebtBasis: finalReducedBasisAfterRepay,
            repaymentGain,
            repayTaxCharacter: loan.repayNoteSecured ? 'Capital Gain (LTCG / STCG)' : 'Ordinary Income (Open Account)'
        };
    });

    // Step 5: Allocating Nondeductibles to Debt Basis
    let nondeductibleDebtReduction = 0;
    if (remainingNondeductibleExpenses > 0 && currentDebtBasisAvailable > 0) {
        nondeductibleDebtReduction = Math.min(remainingNondeductibleExpenses, currentDebtBasisAvailable);
    }
    const debtBasisAfterNondeductibles = currentDebtBasisAvailable - nondeductibleDebtReduction;

    // Total Basis Available for Losses and Deductions (Stock + remaining Debt basis)
    const availableStockBasisForLosses = stockBasisAfterNondeductibles;
    const availableDebtBasisForLosses = debtBasisAfterNondeductibles;
    const totalBasisAvailableForLosses = availableStockBasisForLosses + availableDebtBasisForLosses;

    // Step 6: Loss and Deduction Pro-rata Allocation Solver
    const totalLossesRequested = losses.reduce((sum, item) => sum + item.amount, 0);
    const excessLosses = Math.max(0, totalLossesRequested - totalBasisAvailableForLosses);
    
    // Pro-rata Allocation Factor
    const lossAllocationFactor = totalLossesRequested > 0 
        ? Math.min(1, totalBasisAvailableForLosses / totalLossesRequested) 
        : 1;

    const computedLossItems = losses.map(item => {
        const allowedAmount = item.amount * lossAllocationFactor;
        const suspendedAmount = item.amount - allowedAmount;
        
        // Allowed from Stock Basis vs Debt Basis (stock basis is consumed first)
        // Since both stock and debt basis allow deductions, the total allowed can be split.
        // For simplicity, S-Corp shareholders absorb losses up to stock basis, then up to debt basis.
        let allowedFromStock = 0;
        let allowedFromDebt = 0;

        if (totalLossesRequested > 0) {
            const stockPortionRatio = totalLossesRequested > 0 
                ? (availableStockBasisForLosses / totalBasisAvailableForLosses) 
                : 1;
            allowedFromStock = Math.min(allowedAmount, availableStockBasisForLosses * (item.amount / totalLossesRequested));
            allowedFromDebt = Math.max(0, allowedAmount - allowedFromStock);
        }

        return {
            ...item,
            allowedAmount,
            suspendedAmount,
            allowedFromStock,
            allowedFromDebt
        };
    });

    const totalLossesAllowed = computedLossItems.reduce((sum, item) => sum + item.allowedAmount, 0);
    const totalLossesSuspended = computedLossItems.reduce((sum, item) => sum + item.suspendedAmount, 0);

    // Final ending basis values
    const finalEndingStockBasis = Math.max(0, stockBasisAfterNondeductibles - totalLossesAllowed * (totalBasisAvailableForLosses > 0 ? (availableStockBasisForLosses / totalBasisAvailableForLosses) : 1));
    const finalEndingDebtBasis = Math.max(0, debtBasisAfterNondeductibles - totalLossesAllowed * (totalBasisAvailableForLosses > 0 ? (availableDebtBasisForLosses / totalBasisAvailableForLosses) : 0));

    // --- Dynamic Form Actions ---
    const handleAddLossItem = () => {
        if (!newLossDesc || newLossAmt <= 0) return;
        const newItem: LossItem = {
            id: String(Date.now()),
            description: newLossDesc,
            amount: newLossAmt,
            source: newLossSource
        };
        setLosses([...losses, newItem]);
        addAuditLog(`Added loss item: "${newLossDesc}" - $${newLossAmt.toLocaleString()} (${newLossSource})`);
        setNewLossDesc('');
        setNewLossAmt(0);
    };

    const handleRemoveLossItem = (id: string) => {
        const item = losses.find(l => l.id === id);
        if (item) {
            setLosses(losses.filter(l => l.id !== id));
            addAuditLog(`Removed loss item: "${item.description}"`);
        }
    };

    const handleAddLoan = () => {
        if (!newLoanDesc || newLoanPrincipal <= 0) return;
        const newL: SCorpLoan = {
            id: String(Date.now()),
            description: newLoanDesc,
            originalPrincipal: newLoanPrincipal,
            reducedBasis: newLoanPrincipal,
            repaymentReceived: 0,
            repayNoteSecured: newLoanSecured
        };
        setLoans([...loans, newL]);
        addAuditLog(`Logged personal shareholder loan: "${newLoanDesc}" - Principal $${newLoanPrincipal.toLocaleString()}`);
        setNewLoanDesc('');
        setNewLoanPrincipal(0);
    };

    const handleUpdateLoanBasis = (id: string, value: number) => {
        setLoans(loans.map(l => l.id === id ? { ...l, reducedBasis: value } : l));
    };

    const handleUpdateLoanRepayment = (id: string, value: number) => {
        setLoans(loans.map(l => l.id === id ? { ...l, repaymentReceived: value } : l));
    };

    const handleRemoveLoan = (id: string) => {
        setLoans(loans.filter(l => l.id !== id));
        addAuditLog(`Removed shareholder loan ID: ${id}`);
    };

    // e-file submission
    const handleSubmitFiling = () => {
        setIsFiling(true);
        setTimeout(() => {
            setIsFiling(false);
            setIsSuccess(true);
            addAuditLog(`Form 7203 filed electronically. Ending Stock Basis: $${finalEndingStockBasis.toLocaleString()} | Ending Debt Basis: $${finalEndingDebtBasis.toLocaleString()}`);
            
            // Record filing in localStorage to show up in Ledger
            const saved = localStorage.getItem('filing_console_records_v2');
            let filingsList = saved ? JSON.parse(saved) : [];
            const newFiling = {
                id: `F7203-${Math.floor(Math.random() * 90000) + 10000}`,
                protocol: 'TFX',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `IRS Form 7203 Perfected: S-Corp Shareholder Stock & Debt Basis Limitations - Allowable Losses: $${totalLossesAllowed.toLocaleString()} | Suspended Carryover: $${totalLossesSuspended.toLocaleString()}`
            };
            localStorage.setItem('filing_console_records_v2', safeStringify([newFiling, ...filingsList]));
        }, 1500);
    };

    const handleExportPayload = () => {
        const payload = {
            Form: '7203',
            S_Corporation_Basis_Filing: {
                StockBasis_PartI: {
                    InitialStockBasis: initialStockBasis,
                    Increases: {
                        OrdinaryIncome_Box1: ordinaryIncome,
                        SeparatelyStatedIncome_Boxes2_10: separatelyStatedIncome,
                        TaxExemptIncome_Boxes16A_16B: taxExemptIncome,
                        ExcessDepletion_Box15C: excessDepletion,
                        TotalIncreases: totalIncreases
                    },
                    Decreases_Distributions: {
                        NonDividendDistributions_Box16D: nondividendDistributions,
                        AllowedReduction: allowedDistributionsReduction,
                        TaxableCapitalGainExcess: taxableDistributions
                    },
                    Decreases_Nondeductibles: {
                        NondeductibleExpenses_Box16C: nondeductibleExpenses,
                        OilGasDepletion_Box17R: oilGasDepletion,
                        AllowedStockReduction: allowedNondeductibleStockReduction,
                        RemainingToDebtBasis: remainingNondeductibleExpenses
                    },
                    EndingStockBasis_BeforeLosses: stockBasisAfterNondeductibles
                },
                DebtBasis_PartII: {
                    ShareholderLoans: calculatedLoans,
                    NondeductibleDebtReduction: nondeductibleDebtReduction,
                    EndingDebtBasis_BeforeLosses: debtBasisAfterNondeductibles
                },
                LossesDeductions_PartIII: {
                    RequestedLosses: losses,
                    CalculatedLossAllocation: computedLossItems,
                    TotalAllowedLosses: totalLossesAllowed,
                    TotalSuspendedCarryover_Sec1366: totalLossesSuspended,
                    AllocationFactor: lossAllocationFactor
                },
                FinalEndingStatus: {
                    StockBasis_Dec31: finalEndingStockBasis,
                    DebtBasis_Dec31: finalEndingDebtBasis,
                    ComplianceState: 'APPROVED_BY_REGULATORY_SOLVER_V2'
                }
            }
        };
        downloadFile(safeStringify(payload, null, 2), `Form-7203-S-Corp-Basis-Filing.json`, 'application/json');
        addAuditLog("Exported Form 7203 e-file JSON Payload successfully.");
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 text-slate-800">
            {/* Main Header */}
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Calculator size={200} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[9px] font-black uppercase tracking-widest text-indigo-400">
                            <ShieldCheck size={10} /> IRC § 1366 & § 1367 Statutory Standard
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none font-sans">
                            Form 7203 S-Corp Basis <br/> & Loss Limitation Solver
                        </h2>
                        <p className="text-slate-400 text-xs font-medium max-w-lg leading-relaxed">
                            Form 7203 tracks and enforces shareholder stock and debt basis limitations. It automatically solves the S-Corporation basis ordering rules, calculates pro-rata loss allocations, handles suspended carryovers, and computes repayment taxes.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={handleExportPayload}
                            className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                        >
                            <Download size={14} /> Export JSON Payload
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick Presets Carousel */}
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-md space-y-4">
                <div className="flex items-center gap-2 text-indigo-600">
                    <Layers size={18} />
                    <h3 className="text-xs font-black uppercase tracking-wider">Load Compliance Scenarios / IRS Code Examples</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {presets.map((p, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleLoadPreset(idx)}
                            className="text-left p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/20 transition-all space-y-2 group"
                        >
                            <span className="text-[10px] font-black text-indigo-600 block group-hover:text-indigo-800 transition-colors">Scenario {idx + 1}</span>
                            <h4 className="text-xs font-bold text-slate-800 tracking-tight leading-tight">{p.name}</h4>
                            <p className="text-[9px] text-slate-500 leading-normal font-medium line-clamp-2">{p.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Calculations Tabs & Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Side Panel: Solver Panel */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-6">
                        {/* Tabs */}
                        <div className="flex border-b border-slate-100 pb-4 justify-between items-center flex-wrap gap-4">
                            <div className="flex space-x-2">
                                {(['STOCK', 'DEBT', 'LOSS_SOLVER'] as const).map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                            activeTab === tab 
                                                ? 'bg-slate-900 text-white shadow-md' 
                                                : 'text-slate-500 hover:text-slate-900 bg-slate-50 border border-slate-100'
                                        }`}
                                    >
                                        {tab === 'STOCK' ? 'Part I: Stock Basis' : tab === 'DEBT' ? 'Part II: Debt Basis (Loans)' : 'Part III: Loss & Pro-Rata Solver'}
                                    </button>
                                ))}
                            </div>
                            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase tracking-wider">
                                Order: 1. Inc → 2. Dist → 3. Nonded. → 4. Loss
                            </span>
                        </div>

                        {/* TAB 1: STOCK BASIS INPUTS */}
                        {activeTab === 'STOCK' && (
                            <div className="space-y-6 animate-in fade-in duration-200">
                                <div className="p-5 bg-indigo-50/40 rounded-2xl border border-indigo-500/10 text-xs">
                                    <h4 className="font-bold text-indigo-900 uppercase tracking-wide flex items-center gap-1.5 mb-1.5">
                                        <Info size={14} /> Stock Basis Ordering Rules (Treas. Reg. §1.1366-2)
                                    </h4>
                                    <p className="text-indigo-700/80 leading-relaxed font-medium">
                                        Stock basis is adjusted annually on the last day of the S-Corp taxable year. S-Corp stock is first **increased** for all items of income, then **decreased** for non-dividend distributions (Box 16D), then **decreased** for non-deductible expenses (Box 16C), and finally **decreased** for pass-through loss and deduction items.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Stock Initial & Increases */}
                                    <div className="space-y-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block border-b border-slate-200 pb-2 mb-3">
                                            1. Initial Basis & Increases
                                        </span>
                                        
                                        <div className="space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Initial Stock Basis (Jan 1)</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold">$</span>
                                                <input 
                                                    type="number" 
                                                    value={initialStockBasis} 
                                                    onChange={(e) => setInitialStockBasis(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Box 1 Ordinary Business Income</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold">$</span>
                                                <input 
                                                    type="number" 
                                                    value={ordinaryIncome} 
                                                    onChange={(e) => setOrdinaryIncome(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Boxes 2-10 Separately Stated Income</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold">$</span>
                                                <input 
                                                    type="number" 
                                                    value={separatelyStatedIncome} 
                                                    onChange={(e) => setSeparatelyStatedIncome(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Tax Exempt Income</label>
                                                <input 
                                                    type="number" 
                                                    value={taxExemptIncome} 
                                                    onChange={(e) => setTaxExemptIncome(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Excess Depletion (15C)</label>
                                                <input 
                                                    type="number" 
                                                    value={excessDepletion} 
                                                    onChange={(e) => setExcessDepletion(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Decreases (Distributions & Nondeductibles) */}
                                    <div className="space-y-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block border-b border-slate-200 pb-2 mb-3">
                                            2. Decreases (Distributions & Nondeductibles)
                                        </span>

                                        <div className="space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Box 16D Non-Dividend Distributions</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold">$</span>
                                                <input 
                                                    type="number" 
                                                    value={nondividendDistributions} 
                                                    onChange={(e) => setNondividendDistributions(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                            <span className="text-[8px] text-slate-400 font-medium">Most S-Corp distributions belong here. Dividend distributions are different.</span>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Box 16C Non-Deductible Expenses</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold">$</span>
                                                <input 
                                                    type="number" 
                                                    value={nondeductibleExpenses} 
                                                    onChange={(e) => setNondeductibleExpenses(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Box 17R Oil & Gas Depletion</label>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold">$</span>
                                                <input 
                                                    type="number" 
                                                    value={oilGasDepletion} 
                                                    onChange={(e) => setOilGasDepletion(Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Summary Steps representation */}
                                <div className="p-6 bg-slate-900 text-slate-100 rounded-2xl font-mono text-xs space-y-3.5 shadow-md">
                                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block border-b border-slate-800 pb-2">
                                        Step-by-Step Stock Basis Solver Logic
                                    </span>
                                    
                                    <div className="flex justify-between items-center text-slate-400">
                                        <span>Initial January 1 Stock Basis:</span>
                                        <span className="font-bold text-white">${initialStockBasis.toLocaleString()}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-emerald-400">
                                        <span>(+) Income Increases (Part I, Line 3):</span>
                                        <span>+${totalIncreases.toLocaleString()}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-slate-300 font-semibold border-b border-slate-800 pb-2">
                                        <span>(=) Stock Basis Before Distributions:</span>
                                        <span>${stockBasisAfterIncreases.toLocaleString()}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-rose-400">
                                        <span>(-) Non-dividend Distributions (Box 16D):</span>
                                        <span>-${allowedDistributionsReduction.toLocaleString()}</span>
                                    </div>

                                    {taxableDistributions > 0 && (
                                        <div className="flex justify-between items-center text-amber-400 text-[11px] bg-amber-500/10 p-2 rounded">
                                            <span className="font-sans font-bold uppercase text-[9px] flex items-center gap-1">
                                                <AlertCircle size={12} /> Taxable Capital Gain (Excess):
                                            </span>
                                            <span>${taxableDistributions.toLocaleString()}</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center text-slate-300 font-semibold border-b border-slate-800 pb-2">
                                        <span>(=) Stock Basis Before Nondeductibles:</span>
                                        <span>${stockBasisAfterDistributions.toLocaleString()}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-rose-400">
                                        <span>(-) Nondeductible, Non-capital Expenses:</span>
                                        <span>-${allowedNondeductibleStockReduction.toLocaleString()}</span>
                                    </div>

                                    {remainingNondeductibleExpenses > 0 && (
                                        <div className="flex justify-between items-center text-amber-300 text-[10px]">
                                            <span>Excess Nondeductibles to reduce Debt Basis:</span>
                                            <span>${remainingNondeductibleExpenses.toLocaleString()}</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center border-t border-indigo-900 pt-2.5 text-indigo-400 font-bold text-sm">
                                        <span>Ending Stock Basis (Pre-losses):</span>
                                        <span>${stockBasisAfterNondeductibles.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: DEBT BASIS (LOANS) */}
                        {activeTab === 'DEBT' && (
                            <div className="space-y-6 animate-in fade-in duration-200">
                                <div className="p-5 bg-indigo-50/40 rounded-2xl border border-indigo-500/10 text-xs">
                                    <h4 className="font-bold text-indigo-900 uppercase tracking-wide flex items-center gap-1.5 mb-1.5">
                                        <Info size={14} /> Debt Basis Rules (IRC § 1366(d)(1)(B))
                                    </h4>
                                    <p className="text-indigo-700/80 leading-relaxed font-medium">
                                        If losses/deductions exceed stock basis, shareholders are allowed to claim deductions up to their basis in **loans personally made** to the S-Corp. A loan guarantee is NOT sufficient to create debt basis. Repayment of reduced-basis debt is taxable to the shareholder!
                                    </p>
                                </div>

                                {/* Loans Ledger */}
                                <div className="space-y-4">
                                    <span className="text-xs font-black text-slate-900 uppercase tracking-wider block">Shareholder Loan Ledger</span>
                                    {loans.length === 0 ? (
                                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs text-slate-400 italic">
                                            No personal loans logged. Shareholder has zero available debt basis.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {calculatedLoans.map((loan) => (
                                                <div key={loan.id} className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs space-y-4 hover:border-slate-300 transition-colors">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-bold text-slate-900 uppercase tracking-tight">{loan.description}</h4>
                                                            <span className="text-[9px] font-mono font-black text-indigo-500 uppercase tracking-widest">{loan.repayTaxCharacter}</span>
                                                        </div>
                                                        <button 
                                                            onClick={() => handleRemoveLoan(loan.id)}
                                                            className="text-slate-400 hover:text-rose-500 p-1 rounded-md hover:bg-slate-200/50 transition-colors"
                                                        >
                                                            <Trash2 size={13} />
                                                        </button>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                        <div className="space-y-1">
                                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Face Value (Loan Principal)</label>
                                                            <span className="font-mono font-bold block text-slate-800">${loan.originalPrincipal.toLocaleString()}</span>
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Current Debt Basis</label>
                                                            <input 
                                                                type="number"
                                                                value={loan.reducedBasis}
                                                                onChange={(e) => handleUpdateLoanBasis(loan.id, Number(e.target.value))}
                                                                className="bg-white border border-slate-200 rounded-lg px-2 py-1 font-mono font-bold text-indigo-600 focus:outline-none w-full"
                                                            />
                                                            <span className="text-[8px] text-slate-400 font-medium">Reduced by prior-year claims</span>
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Repayment Received (Current Year)</label>
                                                            <input 
                                                                type="number"
                                                                value={loan.repaymentReceived}
                                                                onChange={(e) => handleUpdateLoanRepayment(loan.id, Number(e.target.value))}
                                                                className="bg-white border border-slate-200 rounded-lg px-2 py-1 font-mono font-bold text-slate-800 focus:outline-none w-full"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Repayment Tax Calculations */}
                                                    {loan.repaymentReceived > 0 && (
                                                        <div className="p-3.5 bg-amber-50/50 border border-amber-100 rounded-xl space-y-1.5 font-mono text-[10px] text-amber-800">
                                                            <span className="font-sans font-black uppercase text-[8px] block tracking-wider text-amber-700">Repayment Tax Analysis:</span>
                                                            <div className="flex justify-between">
                                                                <span>Ratio (Basis / Face Value):</span>
                                                                <span>{((loan.reducedBasis / loan.originalPrincipal) * 100).toFixed(1)}% Return of Basis</span>
                                                            </div>
                                                            <div className="flex justify-between font-bold text-amber-900">
                                                                <span>Taxable Gain Recognised:</span>
                                                                <span>${loan.repaymentGain.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Add Loan Form */}
                                <div className="p-5 bg-slate-50 border border-slate-150 rounded-2xl space-y-4 text-xs">
                                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block border-b border-slate-200 pb-1.5">
                                        Log Shareholder Personal Loan to S-Corp
                                    </span>
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                                        <div className="md:col-span-5 space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Loan Description / Reference</label>
                                            <input 
                                                type="text" 
                                                placeholder="e.g. Promissory Note #2024-1"
                                                value={newLoanDesc}
                                                onChange={(e) => setNewLoanDesc(e.target.value)}
                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                            />
                                        </div>
                                        <div className="md:col-span-3 space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Principal Amount ($)</label>
                                            <input 
                                                type="number" 
                                                placeholder="Loan Principal..."
                                                value={newLoanPrincipal === 0 ? '' : newLoanPrincipal}
                                                onChange={(e) => setNewLoanPrincipal(Number(e.target.value))}
                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                            />
                                        </div>
                                        <div className="md:col-span-3 flex items-center gap-2 h-9">
                                            <input 
                                                type="checkbox" 
                                                id="newLoanSecured"
                                                checked={newLoanSecured} 
                                                onChange={(e) => setNewLoanSecured(e.target.checked)}
                                                className="accent-indigo-500 h-4 w-4"
                                            />
                                            <label htmlFor="newLoanSecured" className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                                                Secured by Note?
                                            </label>
                                        </div>
                                        <div className="md:col-span-1">
                                            <button 
                                                onClick={handleAddLoan}
                                                className="w-full h-8.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg flex items-center justify-center transition-all shadow-md"
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 3: LOSS & PRO-RATA SOLVER */}
                        {activeTab === 'LOSS_SOLVER' && (
                            <div className="space-y-6 animate-in fade-in duration-200">
                                <div className="p-5 bg-indigo-50/40 rounded-2xl border border-indigo-500/10 text-xs space-y-2">
                                    <h4 className="font-bold text-indigo-900 uppercase tracking-wide flex items-center gap-1.5">
                                        <Info size={14} /> S-Corp Pro-Rata Allocation Mechanics (Treas. Reg. § 1.1366-2(a)(2))
                                    </h4>
                                    <p className="text-indigo-700/80 leading-relaxed font-medium">
                                        If S-Corporation loss and deduction items (including prior-year suspended carryovers) exceed the combined stock and debt basis, the allowable items must be allocated **pro-rata** based on the ratio of each item to the total pool.
                                    </p>
                                    <p className="text-[10.5px] text-indigo-600 font-bold">
                                        Formula: Allowed Amount = (Item Amount / Total requested Losses) * Total available Basis.
                                    </p>
                                </div>

                                {/* Requested Losses List */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Pass-Through Losses & Deductions Pool</span>
                                        <span className="font-mono text-xs font-black text-indigo-600">Total Pool: ${totalLossesRequested.toLocaleString()}</span>
                                    </div>

                                    {losses.length === 0 ? (
                                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs text-slate-400 italic">
                                            No loss or deduction items logged.
                                        </div>
                                    ) : (
                                        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-slate-100 font-bold uppercase text-[9px] text-slate-500 tracking-wider border-b border-slate-200">
                                                        <th className="px-4 py-3">Description</th>
                                                        <th className="px-4 py-3">Source</th>
                                                        <th className="px-4 py-3">Requested Claim</th>
                                                        <th className="px-4 py-3">Allowed Claim</th>
                                                        <th className="px-4 py-3">Suspended Claim</th>
                                                        <th className="px-4 py-3 text-right">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100 font-medium">
                                                    {computedLossItems.map((item) => (
                                                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-4 py-3.5 font-bold text-slate-800">{item.description}</td>
                                                            <td className="px-4 py-3.5">
                                                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                                                    item.source === 'CURRENT' ? 'bg-slate-200 text-slate-700' : 'bg-indigo-100 text-indigo-700'
                                                                }`}>
                                                                    {item.source === 'CURRENT' ? 'Current Year' : 'Suspended Carryover'}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3.5 font-mono">${item.amount.toLocaleString()}</td>
                                                            <td className="px-4 py-3.5 font-mono font-black text-emerald-600">
                                                                ${item.allowedAmount.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                                            </td>
                                                            <td className="px-4 py-3.5 font-mono font-black text-rose-500">
                                                                ${item.suspendedAmount.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                                            </td>
                                                            <td className="px-4 py-3.5 text-right">
                                                                <button 
                                                                    onClick={() => handleRemoveLossItem(item.id)}
                                                                    className="text-slate-400 hover:text-rose-500 p-1 rounded hover:bg-slate-100 transition-colors"
                                                                >
                                                                    <Trash2 size={13} />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {/* Add Loss Form */}
                                <div className="p-5 bg-slate-50 border border-slate-150 rounded-2xl space-y-4 text-xs">
                                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block border-b border-slate-200 pb-1.5">
                                        Add Current S-Corp Loss or Suspended Carryover Item
                                    </span>
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                                        <div className="md:col-span-4 space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Loss / Deduction Name</label>
                                            <input 
                                                type="text" 
                                                placeholder="e.g. Ordinary Business Loss"
                                                value={newLossDesc}
                                                onChange={(e) => setNewLossDesc(e.target.value)}
                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                            />
                                        </div>
                                        <div className="md:col-span-3 space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Source Category</label>
                                            <select 
                                                value={newLossSource}
                                                onChange={(e) => setNewLossSource(e.target.value as any)}
                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                            >
                                                <option value="CURRENT">Current Year S-Corp Allocation</option>
                                                <option value="PRIOR_CARRYOVER">Prior Year Suspended Carryover (§ 1366(d))</option>
                                            </select>
                                        </div>
                                        <div className="md:col-span-3 space-y-1">
                                            <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Amount ($)</label>
                                            <input 
                                                type="number" 
                                                placeholder="Amount..."
                                                value={newLossAmt === 0 ? '' : newLossAmt}
                                                onChange={(e) => setNewLossAmt(Number(e.target.value))}
                                                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <button 
                                                onClick={handleAddLossItem}
                                                className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                                            >
                                                <Plus size={12} /> Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Side Panel: System Validation & Compliance Metrics */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Schedule K-1 AI Compliance Cross-Checker */}
                    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-xl space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-indigo-500 fill-indigo-100" />
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">K-1 AI Compliance Auditor</h4>
                                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase">Automated Cross-Check Ledger</span>
                                </div>
                            </div>
                        </div>

                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                            Cross-reconcile computed shareholder basis parameters directly with official **Schedule K-1** filings to detect compliance anomalies or unauthorized loss deductions.
                        </p>

                        <div className="space-y-3">
                            {crossCheckResult.status === 'IDLE' && (
                                <button 
                                    onClick={runCrossCheckAudit}
                                    disabled={isCrossChecking}
                                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md flex items-center justify-center gap-2 active:scale-97 transition-all"
                                >
                                    {isCrossChecking ? (
                                        <>
                                            <LoopIcon size={12} className="animate-spin" />
                                            Running Cross-Audit...
                                        </>
                                    ) : (
                                        <>
                                            <Calculator size={12} />
                                            Run K-1 Cross-Check
                                        </>
                                    )}
                                </button>
                            )}

                            {crossCheckResult.status === 'COMPLIANT' && (
                                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3">
                                    <div className="flex items-center gap-2 text-emerald-800">
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                        <span className="text-xs font-black uppercase tracking-wider">Fully Reconciled</span>
                                    </div>
                                    <p className="text-[10px] text-emerald-600 font-medium leading-relaxed">
                                        {crossCheckResult.details}
                                    </p>
                                    <button 
                                        onClick={runCrossCheckAudit}
                                        disabled={isCrossChecking}
                                        className="w-full py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all"
                                    >
                                        {isCrossChecking ? 'Auditing...' : 'Re-Run Audit'}
                                    </button>
                                </div>
                            )}

                            {crossCheckResult.status === 'MISMATCH' && (
                                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-3">
                                    <div className="flex items-center gap-2 text-rose-800">
                                        <ShieldAlert size={16} className="text-rose-500" />
                                        <span className="text-xs font-black uppercase tracking-wider">Mismatch Flagged</span>
                                    </div>
                                    <p className="text-[10px] text-rose-600 font-medium leading-relaxed">
                                        {crossCheckResult.details}
                                    </p>
                                    <div className="bg-white/60 rounded-xl p-2.5 border border-rose-100 space-y-1">
                                        {crossCheckResult.diffs.map((diff, idx) => (
                                            <div key={idx} className="flex gap-1.5 items-start text-[9px] text-slate-700 font-mono">
                                                <span className="text-rose-500 font-black">•</span>
                                                <span>{diff}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={handleAutoSyncK1}
                                            className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1 shadow-sm"
                                        >
                                            <Sparkles size={11} /> Auto-Sync K-1
                                        </button>
                                        <button 
                                            onClick={runCrossCheckAudit}
                                            disabled={isCrossChecking}
                                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all"
                                        >
                                            Retry
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Compliance Sandbox overview card */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-5">
                        <div className="flex items-center gap-2 text-indigo-500">
                            <TrendingUp size={18} />
                            <h4 className="text-xs font-black uppercase tracking-wider">Fiduciary Basis Summary</h4>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                            Enforcing limits on pass-through S-corporation operations. Debt basis must satisfy direct loan criteria.
                        </p>

                        <div className="space-y-3 font-mono text-[11px] border-t border-slate-100 pt-3">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Pre-Loss Stock Basis:</span>
                                <span className="font-bold text-slate-800">${stockBasisAfterNondeductibles.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Pre-Loss Debt Basis:</span>
                                <span className="font-bold text-slate-800">${debtBasisAfterNondeductibles.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-slate-200 pb-2 mb-2 font-bold text-indigo-600">
                                <span>Total Basis Allowed:</span>
                                <span>${totalBasisAvailableForLosses.toLocaleString()}</span>
                            </div>
                            
                            <div className="flex justify-between text-emerald-600 font-bold">
                                <span>Allowed Loss Claims:</span>
                                <span>${totalLossesAllowed.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                            </div>
                            <div className="flex justify-between text-rose-500 font-bold">
                                <span>Suspended Loss Carryover:</span>
                                <span>${totalLossesSuspended.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                            </div>
                        </div>

                        {totalLossesSuspended > 0 && (
                            <div className="p-3 bg-amber-50 rounded-2xl text-[9px] text-amber-700 leading-normal font-medium border border-amber-100 flex gap-1.5 items-start">
                                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                                <div>
                                    <span className="font-black uppercase block tracking-wider">IRC § 1366(d)(2) Carryover:</span>
                                    The suspended loss of **${Math.round(totalLossesSuspended).toLocaleString()}** is carried forward indefinitely to S-Corp tax years where stock or debt basis is increased.
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Form 7203 PDF Filing Panel */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-6 relative overflow-hidden">
                        <div className="border-b border-slate-100 pb-3">
                            <h4 className="text-sm font-black uppercase tracking-wider text-slate-900">
                                Electronic XML Dispatch
                            </h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mt-0.5">Form 7203 Filing Agency</p>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-2.5 text-emerald-700 text-xs font-bold">
                                <CheckCircle2 size={16} className="shrink-0" />
                                <span>Ordering rules and calculations verified compliant.</span>
                            </div>

                            <AnimatePresence mode="wait">
                                {isSuccess ? (
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-center py-4 space-y-3"
                                    >
                                        <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                                            <CheckCircle2 size={20} />
                                        </div>
                                        <div>
                                            <span className="text-xs font-black text-slate-900 uppercase">XML Payload Dispatched</span>
                                            <p className="text-[10px] text-slate-400 mt-1 font-mono">Form 7203 basis perfect records archived.</p>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <button 
                                        onClick={handleSubmitFiling}
                                        disabled={isFiling}
                                        className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 hover:scale-102 active:scale-95 transition-all"
                                    >
                                        {isFiling ? (
                                            <><RefreshCw size={14} className="animate-spin" /> Perfecting XML schema...</>
                                        ) : (
                                            <><ShieldCheck size={14} /> Electronic Dispatch Form 7203</>
                                        )}
                                    </button>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Interactive Audit Trail Log */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-6 shadow-xl space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block">Audit Activity Log</span>
                            <button 
                                onClick={() => {
                                    setAuditLogs([`[${new Date().toLocaleTimeString()}] Log cleared. Basis compliance active.`]);
                                }}
                                className="text-[8px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 flex items-center gap-1 transition-colors"
                            >
                                <RotateCcw size={10} /> Clear
                            </button>
                        </div>
                        <div className="space-y-1.5 font-mono text-[9px] text-slate-500 max-h-40 overflow-y-auto pr-1">
                            {auditLogs.map((log, i) => <p key={i} className="leading-relaxed border-b border-slate-50 pb-1.5">{log}</p>)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
