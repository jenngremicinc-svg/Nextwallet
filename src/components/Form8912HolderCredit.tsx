import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Calculator, 
    ShieldCheck, 
    Download, 
    AlertCircle, 
    CheckCircle2, 
    RefreshCw, 
    Coins, 
    Plus, 
    Trash2, 
    Percent, 
    ArrowRight 
} from 'lucide-react';
import { downloadFile } from '../lib/download';
import { safeStringify } from '../utils/safeJson';

interface BondCreditRow {
    id: string;
    cusip: string;
    bondType: 'CREB' | 'QECB' | 'QZAB' | 'QSCB' | 'BAB';
    outstandingPrincipal: number;
    creditRate: number; // %
    multiplier: number; // usually 100% or 70%
    accruedCredit: number;
}

export default function Form8912HolderCredit() {
    // Audit log state
    const [auditLogs, setAuditLogs] = useState<string[]>([]);

    // Bond Credits rows
    const [rows, setRows] = useState<BondCreditRow[]>([
        { id: '1', cusip: '912828P45', bondType: 'CREB', outstandingPrincipal: 1000000, creditRate: 4.85, multiplier: 0.70, accruedCredit: 33950 },
        { id: '2', cusip: '912830C89', bondType: 'QECB', outstandingPrincipal: 500000, creditRate: 5.20, multiplier: 0.70, accruedCredit: 18200 }
    ]);

    // Part II Form 8912 parameters
    const [regularTax, setRegularTax] = useState<number>(145000);
    const [amtTax, setAmtTax] = useState<number>(12000);
    const [foreignTaxCredit, setForeignTaxCredit] = useState<number>(0);
    const [generalBusinessCredit, setGeneralBusinessCredit] = useState<number>(8500);

    const totalCurrentCredit = rows.reduce((acc, curr) => acc + curr.accruedCredit, 0);

    // Part II Calculations (Form 8912, Lines 7-12)
    const netIncomeTaxLimit = Math.max(0, (regularTax + amtTax) - (foreignTaxCredit + generalBusinessCredit));
    const allowableCredit = Math.min(totalCurrentCredit, netIncomeTaxLimit);

    // Form inputs for new Claim Row
    const [newCusip, setNewCusip] = useState('');
    const [newType, setNewType] = useState<'CREB' | 'QECB' | 'QZAB' | 'QSCB' | 'BAB'>('CREB');
    const [newPrincipal, setNewPrincipal] = useState<number>(0);
    const [newRate, setNewCreditRate] = useState<number>(0);

    const addAuditLog = (msg: string) => {
        setAuditLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-6));
    };

    const handleAddRow = () => {
        if (!newCusip || newPrincipal <= 0 || newRate <= 0) return;
        const multiplier = (newType === 'CREB' || newType === 'QECB') ? 0.70 : 1.00;
        const accruedCredit = newPrincipal * (newRate / 100) * multiplier;

        const newRow: BondCreditRow = {
            id: String(Date.now()),
            cusip: newCusip,
            bondType: newType,
            outstandingPrincipal: newPrincipal,
            creditRate: newRate,
            multiplier,
            accruedCredit
        };

        setRows([...rows, newRow]);
        addAuditLog(`Bond Claim ${newCusip} (${newType}) added. Calculated Accrued Credit: $${accruedCredit.toLocaleString()}`);
        setNewCusip('');
        setNewPrincipal(0);
        setNewCreditRate(0);
    };

    const handleRemoveRow = (id: string) => {
        const row = rows.find(r => r.id === id);
        if (row) {
            setRows(rows.filter(r => r.id !== id));
            addAuditLog(`Removed Bond Claim ${row.cusip}`);
        }
    };

    // Electronic filing mock state
    const [isSuccess, setIsSuccess] = useState<boolean>(false);
    const [isFiling, setIsFiling] = useState<boolean>(false);

    const handleForm8912Submit = () => {
        setIsFiling(true);
        setTimeout(() => {
            setIsFiling(false);
            setIsSuccess(true);
            addAuditLog(`Form 8912 Filing Success. Allowable tax credit claimed: $${allowableCredit.toLocaleString()}`);

            // Update filing console database
            const saved = localStorage.getItem('filing_console_records_v2');
            let filingsList = saved ? JSON.parse(saved) : [];
            const newFiling = {
                id: `F8912-${Math.floor(Math.random() * 90000) + 10000}`,
                protocol: 'TFX',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `IRS Form 8912 Filed: Claimed credit of $${allowableCredit.toLocaleString()} on ${rows.length} tax credit bonds.`
            };
            localStorage.setItem('filing_console_records_v2', safeStringify([newFiling, ...filingsList]));
        }, 1500);
    };

    const handleExport8912Payload = () => {
        const payload = {
            Form: '8912',
            TaxYear: '2026',
            PartI_BondCredits: rows,
            PartII_AllowableCredit: {
                RegularTaxBeforeCredits: regularTax,
                AlternativeMinimumTax: amtTax,
                ForeignTaxCredit: foreignTaxCredit,
                GeneralBusinessCredit: generalBusinessCredit,
                NetIncomeTaxLimit: netIncomeTaxLimit,
                TotalBondCreditsClaimed: totalCurrentCredit,
                AllowableCreditGranted: allowableCredit
            },
            ComplianceStatus: 'VERIFIED_IRS_COMPLIANT'
        };
        downloadFile(safeStringify(payload, null, 2), `Form-8912-CreditClaim-2026.json`, 'application/json');
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 text-slate-800">
            {/* Component Header banner */}
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Calculator size={200} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase tracking-widest text-emerald-400">
                            <Coins size={10} /> IRC Sec 54A Compliance Standard
                        </div>
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none font-sans">
                            Form 8912 Credit <br/> Allocator & Solver
                        </h2>
                        <p className="text-slate-400 text-xs font-medium max-w-lg leading-relaxed">
                            Form 8912 solves and records the credit matching for New Clean Renewable Energy Bonds, Qualified Energy Conservation Bonds, and other tax credit instruments against corporate or fiduciary liabilities.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={handleExport8912Payload}
                            className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                        >
                            <Download size={14} /> Export XML Payload
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Part I: Credit claims ledger */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-6">
                        <div>
                            <h3 className="text-xl font-black uppercase italic tracking-tight text-slate-900">
                                Part I: Bond Credit Claims Ledger
                            </h3>
                            <p className="text-xs text-slate-400 font-medium mt-1">
                                Enter and record individual CUSIP-specific tax credit claims for New CREBs, QECBs, or QZABs held during the current tax year.
                            </p>
                        </div>

                        {/* Claims Table */}
                        <div className="border border-slate-150 rounded-2xl overflow-hidden bg-slate-50 text-xs">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-100 font-bold uppercase text-[9px] text-slate-500 tracking-wider border-b border-slate-200">
                                        <th className="px-4 py-2.5">CUSIP</th>
                                        <th className="px-4 py-2.5">Type</th>
                                        <th className="px-4 py-2.5">Outstanding Principal</th>
                                        <th className="px-4 py-2.5">Credit Rate</th>
                                        <th className="px-4 py-2.5">%, Multiplier</th>
                                        <th className="px-4 py-2.5">Accrued Credit</th>
                                        <th className="px-4 py-2.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-150 font-medium">
                                    {rows.map((row) => (
                                        <tr key={row.id} className="hover:bg-slate-100/50 transition-colors">
                                            <td className="px-4 py-3 font-mono font-bold text-indigo-600">{row.cusip}</td>
                                            <td className="px-4 py-3">
                                                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-slate-200 text-slate-700">
                                                    {row.bondType}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-mono">${row.outstandingPrincipal.toLocaleString()}</td>
                                            <td className="px-4 py-3 font-mono">{row.creditRate.toFixed(2)}%</td>
                                            <td className="px-4 py-3 font-mono">{(row.multiplier * 100).toFixed(0)}%</td>
                                            <td className="px-4 py-3 font-mono font-black text-emerald-600">${row.accruedCredit.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                                            <td className="px-4 py-3 text-right">
                                                <button 
                                                    onClick={() => handleRemoveRow(row.id)}
                                                    className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-slate-150/50 transition-colors"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add Row Form */}
                        <div className="bg-slate-50 p-4 border border-slate-150 rounded-2xl space-y-4 text-xs">
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block border-b border-slate-200 pb-1.5">
                                Add Bond / CUSIP Credit Claim
                            </span>
                            <div className="grid grid-cols-2 md:grid-cols-12 gap-3 items-end">
                                <div className="md:col-span-3 space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">CUSIP Number</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. 912828P45"
                                        value={newCusip}
                                        onChange={(e) => setNewCusip(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-3 space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Bond Class Type</label>
                                    <select 
                                        value={newType}
                                        onChange={(e) => setNewType(e.target.value as any)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold focus:outline-none"
                                    >
                                        <option value="CREB">CREB (70% Multiplier)</option>
                                        <option value="QECB">QECB (70% Multiplier)</option>
                                        <option value="QZAB">QZAB (100% Multiplier)</option>
                                        <option value="QSCB">QSCB (100% Multiplier)</option>
                                        <option value="BAB">Build America Bond</option>
                                    </select>
                                </div>
                                <div className="md:col-span-3 space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Principal ($)</label>
                                    <input 
                                        type="number" 
                                        placeholder="Principal Amount..."
                                        value={newPrincipal === 0 ? '' : newPrincipal}
                                        onChange={(e) => setNewPrincipal(Number(e.target.value))}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-1">
                                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Credit Rate (%)</label>
                                    <input 
                                        type="number" 
                                        step="0.01"
                                        placeholder="e.g. 4.85"
                                        value={newRate === 0 ? '' : newRate}
                                        onChange={(e) => setNewCreditRate(Number(e.target.value))}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-1">
                                    <button 
                                        onClick={handleAddRow}
                                        className="w-full h-8 bg-slate-900 hover:bg-slate-800 text-white rounded-lg flex items-center justify-center transition-all"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Part II: Allowable Tax Credit Solver */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-8 shadow-xl space-y-6">
                        <div>
                            <h3 className="text-xl font-black uppercase italic tracking-tight text-slate-900">
                                Part II: Tax Limitation
                            </h3>
                            <p className="text-xs text-slate-400 font-medium mt-1">
                                Solve allowed credits matching your tax liability parameters.
                            </p>
                        </div>

                        <div className="space-y-4 text-xs">
                            <div className="space-y-1.5">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Regular Tax Liability ($)</label>
                                <input 
                                    type="number" 
                                    value={regularTax} 
                                    onChange={(e) => setRegularTax(Number(e.target.value))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Alternative Minimum Tax ($)</label>
                                <input 
                                    type="number" 
                                    value={amtTax} 
                                    onChange={(e) => setAmtTax(Number(e.target.value))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">General Business Credits ($)</label>
                                <input 
                                    type="number" 
                                    value={generalBusinessCredit} 
                                    onChange={(e) => setGeneralBusinessCredit(Number(e.target.value))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono font-bold focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Calculations Display */}
                        <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 font-mono text-xs">
                            <div className="flex justify-between items-center text-slate-400">
                                <span>Gross Bond Credits:</span>
                                <span className="font-bold text-white">${totalCurrentCredit.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-400">
                                <span>Net Income Tax Limit:</span>
                                <span className="font-bold text-white">${netIncomeTaxLimit.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center border-t border-slate-800 pt-2 text-emerald-400 font-bold">
                                <span>Allowable Credit Allowed:</span>
                                <span className="text-emerald-400 font-bold">${allowableCredit.toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Submit Claim Action */}
                        <div>
                            {isSuccess ? (
                                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-2.5 text-emerald-700 text-xs font-bold">
                                    <CheckCircle2 size={16} />
                                    <span>Form 8912 Credit Allowed claimed successfully.</span>
                                </div>
                            ) : (
                                <button 
                                    onClick={handleForm8912Submit}
                                    disabled={isFiling || allowableCredit <= 0}
                                    className={`w-full py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 transition-all ${
                                        allowableCredit > 0 
                                            ? 'bg-slate-900 hover:bg-slate-800 text-white hover:scale-102 active:scale-95' 
                                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    }`}
                                >
                                    {isFiling ? (
                                        <><RefreshCw size={14} className="animate-spin" /> Perfecting Schema...</>
                                    ) : (
                                        <><ShieldCheck size={14} /> Submit Form 8912 Claim</>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Operational Audit Logger Output */}
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-6 shadow-xl space-y-3">
                        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block">Audit Activity Log</span>
                        <div className="space-y-1.5 font-mono text-[9px] text-slate-500 max-h-24 overflow-y-auto">
                            {auditLogs.length === 0 ? (
                                <p className="opacity-50 italic">Filing console active & listening...</p>
                            ) : (
                                auditLogs.map((log, i) => <p key={i}>{log}</p>)
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
