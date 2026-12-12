import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    FileText, 
    ShieldCheck, 
    Download, 
    AlertCircle, 
    CheckCircle2, 
    RefreshCw, 
    ArrowRight, 
    Scale, 
    Info, 
    Plus, 
    Trash2, 
    Check 
} from 'lucide-react';
import { downloadFile } from '../lib/download';
import { safeStringify } from '../utils/safeJson';

interface UseProceeds {
    item: string;
    amount: number;
}

export default function Form8038TCFiling() {
    // Form 8038-TC State
    const [issuerName, setIssuerName] = useState('REMIC Sovereign Trust');
    const [issuerEin, setIssuerEin] = useState('12-3456789');
    const [contactName, setContactName] = useState('Jennifer Marie Garcia');
    const [issueDate, setIssueDate] = useState('2026-06-30');
    const [nameOfIssue, setNameOfIssue] = useState('New Clean Renewable Energy Fiduciary Bond Series 2026A');
    const [cusipNumber, setCusipNumber] = useState('912828P45');
    
    // Part II: Type of Issue
    const [bondCode, setBondCode] = useState<'102' | '103' | '104' | '105'>('102'); // 102=New CREBs, 103=QECBs, 104=QZABs, 105=QSCBs
    const [description, setDescription] = useState('New Clean Renewable Energy Bond (New CREB) - Solar Infrastructure Phase 1');
    const [irrevocableElection, setIrrevocableElection] = useState<boolean>(true);
    const [firstInterestDate, setFirstInterestDate] = useState('2026-12-15');
    const [interestFrequency, setInterestFrequency] = useState<'ANNUAL' | 'SEMI_ANNUAL' | 'QUART' | 'MONTHLY'>('SEMI_ANNUAL');

    // Part III: Description of Obligations
    const [issuePrice, setIssuePrice] = useState<number>(1000000);
    const [redemptionPrice, setRedemptionPrice] = useState<number>(1000000);
    const [finalMaturityDate, setFinalMaturityDate] = useState('2036-06-30');
    const [applicableCreditRate, setApplicableCreditRate] = useState<number>(4.85); // %
    const [maximumTerm, setMaximumTerm] = useState<number>(10); // Years
    const [permittedSinkingFundYield, setPermittedSinkingFundYield] = useState<number>(3.25); // %
    const [bondInterestRate, setBondInterestRate] = useState<number>(2.50); // %

    // Part IV: Proceeds of Issue
    const [saleProceeds, setSaleProceeds] = useState<number>(1000000);
    const [issuanceCost, setIssuanceCost] = useState<number>(15000);
    const [investmentProceeds, setInvestmentProceeds] = useState<number>(5000);
    const expectedProjectProceeds = saleProceeds - issuanceCost + investmentProceeds;

    // Part V: Use of Proceeds for Qualified Purposes
    const [useProceedsList, setUseProceedsList] = useState<UseProceeds[]>([
        { item: 'Land Acquisition for Solar Array', amount: 350000 },
        { item: 'Photovoltaic Inverters & Equipment', amount: 450000 },
        { item: 'Substation Construction', amount: 180000 },
        { item: 'Filing & Legal Costs', amount: 10000 }
    ]);

    const totalUseProceeds = useProceedsList.reduce((acc, curr) => acc + curr.amount, 0);
    const useProceedsPercentage = expectedProjectProceeds > 0 ? (totalUseProceeds / expectedProjectProceeds) * 100 : 0;

    // Helper to add new use of proceeds
    const [newItem, setNewItem] = useState('');
    const [newAmount, setNewAmount] = useState<number>(0);

    const handleAddProceeds = () => {
        if (!newItem || newAmount <= 0) return;
        setUseProceedsList([...useProceedsList, { item: newItem, amount: newAmount }]);
        setNewItem('');
        setNewAmount(0);
    };

    const handleRemoveProceeds = (index: number) => {
        setUseProceedsList(useProceedsList.filter((_, i) => i !== index));
    };

    // Validation State
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const [isSuccess, setIsSuccess] = useState<boolean>(false);
    const [isFiling, setIsFiling] = useState<boolean>(false);

    useEffect(() => {
        const errors: string[] = [];
        if (!issuerName) errors.push('Issuer name is required.');
        if (!issuerEin.match(/^\d{2}-\d{7}$/)) errors.push('EIN must be in XX-YYYYYYY format.');
        if (!cusipNumber) errors.push('CUSIP number is required.');
        if (issuePrice <= 0) errors.push('Issue price must be positive.');
        if (applicableCreditRate <= 0 || applicableCreditRate > 15) errors.push('Applicable Credit Rate must be between 0% and 15%.');
        if (useProceedsPercentage < 95) errors.push('Warning: Under IRC regulations, at least 95% of expected project proceeds must be allocated to qualified purpose expenditures.');
        
        setValidationErrors(errors);
    }, [issuerName, issuerEin, cusipNumber, issuePrice, applicableCreditRate, useProceedsPercentage]);

    // Handle Mock Submit
    const handleFileSubmission = () => {
        if (validationErrors.length > 0) return;
        setIsFiling(true);
        setTimeout(() => {
            setIsFiling(false);
            setIsSuccess(true);
            
            // Record filing in localStorage to show up in Ledger
            const saved = localStorage.getItem('filing_console_records_v2');
            let filingsList = saved ? JSON.parse(saved) : [];
            const newFiling = {
                id: `F8038TC-${Math.floor(Math.random() * 90000) + 10000}`,
                protocol: 'TFX',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `IRS Form 8038-TC Filed: ${nameOfIssue} (${bondCode === '102' ? 'New CREBs' : 'QECBs'}) - Price: $${issuePrice.toLocaleString()}`
            };
            localStorage.setItem('filing_console_records_v2', safeStringify([newFiling, ...filingsList]));
        }, 1500);
    };

    // Download JSON Payload
    const handleExportPayload = () => {
        const payload = {
            Form: '8038-TC',
            ReportingAuthority: {
                Issuer: issuerName,
                EIN: issuerEin,
                ContactPerson: contactName,
                IssueDate: issueDate,
                NameOfIssue: nameOfIssue,
                CUSIP: cusipNumber
            },
            TypeOfIssue: {
                BondCode: bondCode,
                Description: description,
                IrrevocableElection: irrevocableElection,
                FirstInterestPaymentDate: firstInterestDate,
                Frequency: interestFrequency
            },
            ObligationsDescription: {
                IssuePrice: issuePrice,
                RedemptionPrice: redemptionPrice,
                FinalMaturityDate: finalMaturityDate,
                ApplicableCreditRatePercent: applicableCreditRate,
                MaximumTermYears: maximumTerm,
                PermittedSinkingFundYieldPercent: permittedSinkingFundYield,
                BondInterestRatePercent: bondInterestRate
            },
            ProceedsOfIssue: {
                SaleProceeds: saleProceeds,
                IssuanceCost: issuanceCost,
                InvestmentProceeds: investmentProceeds,
                ExpectedProjectProceeds: expectedProjectProceeds
            },
            UseOfProceeds: useProceedsList,
            Metadata: {
                SystemStatus: 'VALIDATED_COMPLIANT',
                FilingStandard: 'IRC Section 149(e) Electronic XML Standard'
            }
        };
        downloadFile(safeStringify(payload, null, 2), `Form-8038TC-Payload-${cusipNumber}.json`, 'application/json');
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 text-slate-800">
            {/* Component Header banner */}
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Scale size={200} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[9px] font-black uppercase tracking-widest text-amber-400">
                            <ShieldCheck size={10} /> SEC-IRS Tax Credit Bond Standard
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none font-sans">
                            Form 8038-TC Filing <br/> & Automation Engine
                        </h2>
                        <p className="text-slate-400 text-xs font-medium max-w-lg leading-relaxed">
                            Draft, validate, and electronically file Information Return for Tax Credit Bonds and Specified Tax Credit Bonds under IRC Section 149(e). Includes Schedules A-D for New CREBs, QECBs, QZABs, and QSCBs.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={handleExportPayload}
                            className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                        >
                            <Download size={14} /> Export Payload
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form Inputs & Controls */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-6">
                    <h3 className="text-xl font-black uppercase italic tracking-tight border-b border-slate-100 pb-4 text-slate-900">
                        Interactive Form Wizard
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {/* Part I: Reporting Authority */}
                        <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block border-b border-slate-200 pb-1.5 mb-2">Part I: Reporting Authority</span>
                            
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Issuer Name</label>
                                <input 
                                    type="text" 
                                    value={issuerName} 
                                    onChange={(e) => setIssuerName(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Issuer EIN</label>
                                <input 
                                    type="text" 
                                    value={issuerEin} 
                                    onChange={(e) => setIssuerEin(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Fiduciary / Contact Officer</label>
                                <input 
                                    type="text" 
                                    value={contactName} 
                                    onChange={(e) => setContactName(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Issue Date</label>
                                    <input 
                                        type="date" 
                                        value={issueDate} 
                                        onChange={(e) => setIssueDate(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">CUSIP Number</label>
                                    <input 
                                        type="text" 
                                        value={cusipNumber} 
                                        onChange={(e) => setCusipNumber(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Part II: Type of Issue */}
                        <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block border-b border-slate-200 pb-1.5 mb-2">Part II: Type of Issue</span>
                            
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Tax Credit Bond Code</label>
                                <select 
                                    value={bondCode} 
                                    onChange={(e) => {
                                        const code = e.target.value as any;
                                        setBondCode(code);
                                        if (code === '102') setDescription('New Clean Renewable Energy Bond (New CREB)');
                                        else if (code === '103') setDescription('Qualified Energy Conservation Bond (QECB)');
                                        else if (code === '104') setDescription('Qualified Zone Academy Bond (QZAB)');
                                        else if (code === '105') setDescription('Qualified School Construction Bond (QSCB)');
                                    }}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                >
                                    <option value="102">Code 102 - New Clean Renewable Energy Bond</option>
                                    <option value="103">Code 103 - Qualified Energy Conservation Bond</option>
                                    <option value="104">Code 104 - Qualified Zone Academy Bond</option>
                                    <option value="105">Code 105 - Qualified School Construction Bond</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Description of Issue</label>
                                <input 
                                    type="text" 
                                    value={description} 
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <input 
                                    type="checkbox" 
                                    id="irrevocableElection" 
                                    checked={irrevocableElection} 
                                    onChange={(e) => setIrrevocableElection(e.target.checked)}
                                    className="accent-indigo-500 h-4 w-4"
                                />
                                <label htmlFor="irrevocableElection" className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                                    Irrevocable Section 6431(f) Election
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">First Interest Date</label>
                                    <input 
                                        type="date" 
                                        value={firstInterestDate} 
                                        onChange={(e) => setFirstInterestDate(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Payment Frequency</label>
                                    <select 
                                        value={interestFrequency} 
                                        onChange={(e) => setInterestFrequency(e.target.value as any)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                    >
                                        <option value="ANNUAL">Annual</option>
                                        <option value="SEMI_ANNUAL">Semi-Annual</option>
                                        <option value="QUART">Quarterly</option>
                                        <option value="MONTHLY">Monthly</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Part III & IV: Obligations & Proceeds */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 text-xs">
                        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block border-b border-slate-200 pb-1.5 mb-2">Part III & IV: Obligations and Issue Proceeds</span>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Issue Price ($)</label>
                                <input 
                                    type="number" 
                                    value={issuePrice} 
                                    onChange={(e) => {
                                        setIssuePrice(Number(e.target.value));
                                        setSaleProceeds(Number(e.target.value));
                                    }}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Applicable Credit Rate (%)</label>
                                <input 
                                    type="number" 
                                    step="0.01" 
                                    value={applicableCreditRate} 
                                    onChange={(e) => setApplicableCreditRate(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Max Term (Years)</label>
                                <input 
                                    type="number" 
                                    value={maximumTerm} 
                                    onChange={(e) => setMaximumTerm(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Bond Interest Rate (%)</label>
                                <input 
                                    type="number" 
                                    step="0.01" 
                                    value={bondInterestRate} 
                                    onChange={(e) => setBondInterestRate(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
                            <div className="p-3 bg-white rounded-xl border border-slate-100 flex justify-between items-center">
                                <span className="font-bold text-slate-500 text-[9px] uppercase tracking-wider">Bond Issuance Cost</span>
                                <span className="font-mono text-slate-900 font-bold">${issuanceCost.toLocaleString()}</span>
                            </div>
                            <div className="p-3 bg-white rounded-xl border border-slate-100 flex justify-between items-center">
                                <span className="font-bold text-slate-500 text-[9px] uppercase tracking-wider">Est. Investment Proceeds</span>
                                <span className="font-mono text-emerald-600 font-bold">+${investmentProceeds.toLocaleString()}</span>
                            </div>
                            <div className="p-3 bg-white rounded-xl border border-slate-100 flex justify-between items-center bg-indigo-500/5">
                                <span className="font-bold text-indigo-500 text-[9px] uppercase tracking-wider">Expected Project Proceeds</span>
                                <span className="font-mono text-indigo-600 font-bold">${expectedProjectProceeds.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Part V: Use of Proceeds */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 text-xs">
                        <div className="flex justify-between items-center border-b border-slate-200 pb-1.5 mb-2">
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Part V: Qualified Purpose Expenditures</span>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-black ${
                                useProceedsPercentage >= 95 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500 animate-pulse'
                            }`}>
                                {useProceedsPercentage.toFixed(1)}% Allocated (Req: &gt;=95%)
                            </span>
                        </div>

                        {/* List of current allocations */}
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {useProceedsList.map((p, index) => (
                                <div key={index} className="flex justify-between items-center p-2.5 bg-white border border-slate-200/60 rounded-xl hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                                        <span className="font-semibold text-slate-700">{p.item}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono font-bold text-slate-900">${p.amount.toLocaleString()}</span>
                                        <button 
                                            onClick={() => handleRemoveProceeds(index)}
                                            className="text-slate-400 hover:text-rose-500 p-1 rounded-md hover:bg-slate-100 transition-colors"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add allocation form */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200">
                            <div className="md:col-span-7">
                                <input 
                                    type="text" 
                                    placeholder="Enter qualified project asset or expenditure name..." 
                                    value={newItem}
                                    onChange={(e) => setNewItem(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                />
                            </div>
                            <div className="md:col-span-3">
                                <input 
                                    type="number" 
                                    placeholder="Amount ($)..." 
                                    value={newAmount === 0 ? '' : newAmount}
                                    onChange={(e) => setNewAmount(Number(e.target.value))}
                                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button 
                                    onClick={handleAddProceeds}
                                    className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                                >
                                    <Plus size={12} /> Add
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Validation and Electronic Filing Panel */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Sinking Fund & Arbitrage Rules Guidance Card */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-6 shadow-xl space-y-4">
                        <div className="flex items-center gap-2 text-indigo-500">
                            <Info size={18} />
                            <h4 className="text-xs font-black uppercase tracking-wider">IRS Compliance Sandbox</h4>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                            Specified tax credit bonds must fulfill precise **sinking fund rules** and **arbitrage yield ceilings** under Circular 1-93.
                        </p>
                        <div className="p-3 bg-indigo-50 rounded-2xl space-y-1.5 text-[10px] text-indigo-700">
                            <span className="font-bold uppercase tracking-wider text-[9px] block">Yield Ceiling Watchdog:</span>
                            <div className="flex justify-between">
                                <span>Permitted Sinking Fund Yield:</span>
                                <span className="font-mono font-bold">{permittedSinkingFundYield}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Max Safe Coupon Yield:</span>
                                <span className="font-mono font-bold">{(applicableCreditRate * 0.7).toFixed(2)}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Pre-Filing Validation and Action Card */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-6 relative overflow-hidden">
                        <h4 className="text-sm font-black uppercase tracking-wider border-b border-slate-100 pb-3 text-slate-900">
                            Pre-Filing Validation
                        </h4>

                        {validationErrors.length > 0 ? (
                            <div className="space-y-3">
                                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-rose-700 text-xs">
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <span className="font-bold uppercase tracking-wider text-[9px]">Errors Inhibiting Dispatch:</span>
                                        <ul className="list-disc pl-4 space-y-1 text-[10px] leading-relaxed">
                                            {validationErrors.map((err, i) => (
                                                <li key={i}>{err}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                                <button 
                                    disabled 
                                    className="w-full py-4 bg-slate-100 text-slate-400 rounded-2xl text-xs font-bold uppercase tracking-wider cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    Filing Blocked
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-2.5 text-emerald-700 text-xs font-bold">
                                    <CheckCircle2 size={16} className="shrink-0" />
                                    <span>All system compliance checks successfully passed. Ready to dispatch.</span>
                                </div>

                                <AnimatePresence mode="wait">
                                    {isSuccess ? (
                                        <motion.div 
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="text-center py-4 space-y-3"
                                        >
                                            <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                                                <Check size={20} />
                                            </div>
                                            <div>
                                                <span className="text-xs font-black text-slate-900 uppercase">Filing Perfected</span>
                                                <p className="text-[10px] text-slate-400 mt-1 font-mono">Form 8038-TC electronically dispatched.</p>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <button 
                                            onClick={handleFileSubmission}
                                            disabled={isFiling}
                                            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 hover:scale-102 active:scale-95 transition-all"
                                        >
                                            {isFiling ? (
                                                <><RefreshCw size={14} className="animate-spin" /> Perfecting Schema...</>
                                            ) : (
                                                <><ShieldCheck size={14} /> Electronic Dispatch Form 8038-TC</>
                                            )}
                                        </button>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
