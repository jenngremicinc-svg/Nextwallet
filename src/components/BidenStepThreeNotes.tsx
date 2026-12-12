import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  Percent,
  Calendar,
  Layers,
  Sparkles,
  Info,
  DollarSign,
  Briefcase,
  GitPullRequest,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  ArrowRight,
  ShieldAlert,
  Users,
  Repeat,
  Gavel,
  Calculator,
  ChevronRight,
  MapPin,
  Clock
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Enums and Interfaces
type CommercialLoanType = 
  | 'TERM_FIXED' 
  | 'TERM_ADJUSTABLE' 
  | 'TERM_INTEREST_ONLY'
  | 'REVOLVING_LOC'
  | 'BRIDGE_LOAN'
  | 'REHAB_LOAN'
  | 'PORTFOLIO_LOAN'
  | 'FIX_AND_FLIP'
  | 'DSCR_RENTAL';

interface CommercialLoanConfig {
  type: CommercialLoanType;
  name: string;
  description: string;
  principal: number;
  interestRate: number;
  termMonths: number;
  originationFee: number;
  // Specific params
  adjustableMargin?: number;
  adjustableIndex?: number;
  revolvingDrawAmount?: number;
  bridgeExitFee?: number;
  rehabDrawsCount?: number;
  dscrNoi?: number;
  dscrAnnualTaxesInsurance?: number;
}

type BidenStepThreeAction =
  | 'FORGIVE_ASSIGN' // Forgive or assign (Gift note)
  | 'KEEP_IN_PLACE'  // Keep in place (AFR low-interest freeze)
  | 'ALTER_REFINANCE' // Alter/refinance (Restructure note)
  | 'ASSET_SWAP';    // Asset substitution (Swap or Repay)

interface IdgtConfig {
  seedGift: number; // usually 10%
  llcAssetValue: number; // value of underlying asset
  llcDiscount: number; // e.g. 30% for non-voting
  afrRate: number; // e.g. 2.5% safe-harbor
  assetGrowthRate: number; // e.g. 7.5% expected appreciation
  noteTermYears: number; // e.g. 9 years (mid-term AFR)
  selectedAction: BidenStepThreeAction;
  yearsProjected: number; // 5 to 20 years
  exemptionsPre2026: number; // e.g. $13.61M
  exemptionsPost2026: number; // e.g. $7.0M (half)
  customForgiveAmount: number; // amount of note to forgive immediately
}

export default function BidenStepThreeNotes() {
  // 1. Commercial Loan State
  const [comConfig, setComConfig] = useState<CommercialLoanConfig>({
    type: 'TERM_FIXED',
    name: 'Standard Commercial Fixed Loan',
    description: 'Fully amortizing debt with constant monthly payments of principal and interest.',
    principal: 2500000,
    interestRate: 6.85,
    termMonths: 120, // 10 years
    originationFee: 1.5,
    adjustableMargin: 2.5,
    adjustableIndex: 4.35, // e.g. SOFR
    revolvingDrawAmount: 800000,
    bridgeExitFee: 1.0,
    rehabDrawsCount: 4,
    dscrNoi: 280000, // Net Operating Income
    dscrAnnualTaxesInsurance: 45000
  });

  const [simulatedLoanOutputs, setSimulatedLoanOutputs] = useState({
    monthlyPayment: 0,
    totalInterest: 0,
    totalPayments: 0,
    dscrRatio: 1.0,
    leverageLtv: 0,
    rehabCostPerDraw: 0,
    amortizationSchedule: [] as any[]
  });

  // 2. Biden 3rd Step (IDGT) State
  const [idgtConfig, setIdgtConfig] = useState<IdgtConfig>({
    seedGift: 500000, // 10% seed
    llcAssetValue: 5000000, // $5M asset sold to trust
    llcDiscount: 30, // 30% discount
    afrRate: 3.25, // AFR Rate
    assetGrowthRate: 8.0, // Expected annual growth rate
    noteTermYears: 9, // Mid-term
    selectedAction: 'KEEP_IN_PLACE',
    yearsProjected: 10,
    exemptionsPre2026: 13610000,
    exemptionsPost2026: 6800000,
    customForgiveAmount: 1500000 // Forgive $1.5M of note
  });

  const [idgtSimulation, setIdgtSimulation] = useState({
    discountedSalePrice: 0,
    promissoryNotePrincipal: 0,
    annualNoteInterestPayment: 0,
    grossExemptionsSavings: 0,
    totalTrustValueProjected: 0,
    frozenGrantorEstateValue: 0,
    shiftedWealthTaxFree: 0,
    projectedSchedule: [] as any[],
    estateTaxSavings: 0
  });

  // Calculate Commercial Loan Outputs
  useEffect(() => {
    const P = comConfig.principal;
    const r = comConfig.interestRate / 100 / 12;
    const n = comConfig.termMonths;

    let monthlyPayment = 0;
    let totalInterest = 0;
    let totalPayments = 0;
    let dscrRatio = 1.0;
    let rehabCostPerDraw = 0;
    const schedule = [];

    // Monthly amortization simulation
    if (comConfig.type === 'TERM_FIXED' || comConfig.type === 'PORTFOLIO_LOAN') {
      if (r === 0) {
        monthlyPayment = P / n;
      } else {
        monthlyPayment = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      }
      let balance = P;
      for (let i = 1; i <= Math.min(n, 120); i++) {
        const interest = balance * r;
        const principalPaid = monthlyPayment - interest;
        balance = Math.max(0, balance - principalPaid);
        totalInterest += interest;
        if (i % 12 === 0 || i === 1 || i === n) {
          schedule.push({
            month: `Yr ${Math.ceil(i/12)}`,
            balance: Math.round(balance),
            interestPaid: Math.round(totalInterest),
            principalPaid: Math.round(P - balance)
          });
        }
      }
      totalPayments = P + totalInterest;
    } else if (comConfig.type === 'TERM_INTEREST_ONLY' || comConfig.type === 'BRIDGE_LOAN') {
      monthlyPayment = P * r;
      totalInterest = monthlyPayment * n;
      totalPayments = P + totalInterest;
      
      // Amortization schedule has interest payments, then principal balloon at the end
      let balance = P;
      for (let i = 1; i <= Math.min(n, 120); i++) {
        if (i % 12 === 0 || i === 1 || i === n) {
          schedule.push({
            month: i === n ? 'Maturity (Balloon)' : `Yr ${Math.ceil(i/12)}`,
            balance: i === n ? 0 : P,
            interestPaid: Math.round(monthlyPayment * i),
            principalPaid: i === n ? P : 0
          });
        }
      }
    } else if (comConfig.type === 'TERM_ADJUSTABLE') {
      // Adjustable starts at initial rate, then resets to index + margin after e.g. 5 years (60 months)
      const initialRate = comConfig.interestRate / 100 / 12;
      const resetRate = (comConfig.adjustableIndex! + comConfig.adjustableMargin!) / 100 / 12;
      
      let balance = P;
      let currentPayment = (P * initialRate * Math.pow(1 + initialRate, n)) / (Math.pow(1 + initialRate, n) - 1);
      
      for (let i = 1; i <= Math.min(n, 120); i++) {
        if (i === 61) {
          // Reset at month 61
          currentPayment = (balance * resetRate * Math.pow(1 + resetRate, n - 60)) / (Math.pow(1 + resetRate, n - 60) - 1);
        }
        const activeRate = i <= 60 ? initialRate : resetRate;
        const interest = balance * activeRate;
        const principalPaid = currentPayment - interest;
        balance = Math.max(0, balance - principalPaid);
        totalInterest += interest;
        
        if (i % 12 === 0 || i === 1 || i === n) {
          schedule.push({
            month: `Yr ${Math.ceil(i/12)}${i > 60 ? ' (Reset)' : ''}`,
            balance: Math.round(balance),
            interestPaid: Math.round(totalInterest),
            principalPaid: Math.round(P - balance)
          });
        }
      }
      totalPayments = P + totalInterest;
      // Convert to regular number for default display
      monthlyPayment = (P * initialRate * Math.pow(1 + initialRate, n)) / (Math.pow(1 + initialRate, n) - 1);
    } else if (comConfig.type === 'REVOLVING_LOC') {
      // Simulate interest based on draw amount
      const draw = comConfig.revolvingDrawAmount || 500000;
      monthlyPayment = draw * r;
      totalInterest = monthlyPayment * n;
      totalPayments = draw + totalInterest;
      
      schedule.push({ month: 'Initial Draw', balance: draw, interestPaid: 0, principalPaid: 0 });
      schedule.push({ month: `Yr 1`, balance: draw, interestPaid: Math.round(monthlyPayment * 12), principalPaid: 0 });
      schedule.push({ month: `Yr 5`, balance: draw, interestPaid: Math.round(monthlyPayment * 60), principalPaid: 0 });
      schedule.push({ month: `Yr 10`, balance: draw, interestPaid: Math.round(monthlyPayment * 120), principalPaid: 0 });
    } else if (comConfig.type === 'REHAB_LOAN' || comConfig.type === 'FIX_AND_FLIP') {
      // Draws taken in stages. Interest charged on drawn balance. Assume 4 staggered draws
      const drawsCount = comConfig.rehabDrawsCount || 4;
      rehabCostPerDraw = P / drawsCount;
      let drawnBalance = rehabCostPerDraw;
      totalInterest = 0;
      
      for (let month = 1; month <= n; month++) {
        // Add a draw every few months
        const monthsBetweenDraws = Math.max(1, Math.floor(n / drawsCount));
        if (month > 1 && (month - 1) % monthsBetweenDraws === 0 && drawnBalance < P) {
          drawnBalance += rehabCostPerDraw;
        }
        const monthlyInterest = drawnBalance * r;
        totalInterest += monthlyInterest;
      }
      monthlyPayment = P * r; // Peak monthly interest payment
      totalPayments = P + totalInterest;
      
      schedule.push({ month: 'Stage 1 Draw', balance: Math.round(rehabCostPerDraw), interestPaid: 0, principalPaid: 0 });
      schedule.push({ month: 'Stage 2 Draw', balance: Math.round(rehabCostPerDraw * 2), interestPaid: Math.round(totalInterest * 0.25), principalPaid: 0 });
      schedule.push({ month: 'Peak Stage', balance: P, interestPaid: Math.round(totalInterest * 0.7), principalPaid: 0 });
      schedule.push({ month: 'Payoff Exit', balance: 0, interestPaid: Math.round(totalInterest), principalPaid: P });
    } else if (comConfig.type === 'DSCR_RENTAL') {
      // Rental property loan. Amortizing, but main metric is DSCR ratio
      if (r === 0) {
        monthlyPayment = P / n;
      } else {
        monthlyPayment = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      }
      const annualDebtService = monthlyPayment * 12;
      const noi = comConfig.dscrNoi || 250000;
      dscrRatio = noi / (annualDebtService + (comConfig.dscrAnnualTaxesInsurance || 0));
      totalInterest = (monthlyPayment * n) - P;
      totalPayments = monthlyPayment * n;

      let balance = P;
      for (let i = 1; i <= Math.min(n, 120); i++) {
        const interest = balance * r;
        const principalPaid = monthlyPayment - interest;
        balance = Math.max(0, balance - principalPaid);
        if (i % 12 === 0 || i === 1 || i === n) {
          schedule.push({
            month: `Yr ${Math.ceil(i/12)}`,
            balance: Math.round(balance),
            interestPaid: Math.round(balance * r * i),
            principalPaid: Math.round(P - balance)
          });
        }
      }
    }

    setSimulatedLoanOutputs({
      monthlyPayment: Math.round(monthlyPayment),
      totalInterest: Math.round(totalInterest),
      totalPayments: Math.round(totalPayments),
      dscrRatio: parseFloat(dscrRatio.toFixed(2)),
      leverageLtv: parseFloat(((P / 3500000) * 100).toFixed(1)), // assumed property valuation $3.5M
      rehabCostPerDraw: Math.round(rehabCostPerDraw),
      amortizationSchedule: schedule
    });

  }, [comConfig]);

  // Calculate Biden 3rd Step (IDGT) Outputs
  useEffect(() => {
    const saleValue = idgtConfig.llcAssetValue;
    const discountFactor = (100 - idgtConfig.llcDiscount) / 100;
    const discountedSalePrice = saleValue * discountFactor;
    
    // The Promissory Note is for the discounted sale price of the asset
    const notePrincipal = discountedSalePrice;
    
    // Annual interest paid by trust to grantor (tax-free under Rev. Rul. 85-13)
    const annualInterest = notePrincipal * (idgtConfig.afrRate / 100);
    
    const years = idgtConfig.yearsProjected;
    const g = idgtConfig.assetGrowthRate / 100;
    const afr = idgtConfig.afrRate / 100;

    let trustAssetValue = saleValue + idgtConfig.seedGift;
    let noteBalance = notePrincipal;
    
    const schedule = [];
    let accumulatedInterestPaid = 0;

    for (let yr = 1; yr <= years; yr++) {
      // 1. Trust assets grow
      const growth = trustAssetValue * g;
      trustAssetValue += growth;

      // 2. Action dependent changes
      if (idgtConfig.selectedAction === 'FORGIVE_ASSIGN') {
        // Assume user forgives portions of the note over time or immediate custom forgive
        if (yr === 1) {
          noteBalance = Math.max(0, noteBalance - idgtConfig.customForgiveAmount);
        }
      } else if (idgtConfig.selectedAction === 'ASSET_SWAP') {
        // Swap or Repay decreases note balance quicker
        if (yr === 3) {
          noteBalance = Math.max(0, noteBalance * 0.5); // Simulating 50% payoff/swap
        }
      }

      // Trust pays interest to grantor
      const currentInterest = noteBalance * afr;
      accumulatedInterestPaid += currentInterest;
      
      // Since it is a grantor trust, the trust assets pays the interest out of cash/growth
      trustAssetValue -= currentInterest;

      schedule.push({
        year: `Yr ${yr}`,
        'Trust Assets (Appreciated)': Math.round(trustAssetValue),
        'Promissory Note Owed': Math.round(noteBalance),
        'Net Wealth Shifted': Math.round(trustAssetValue - noteBalance),
        'Accumulated Interest Paid': Math.round(accumulatedInterestPaid)
      });
    }

    // Final wealth shifted to trust free of estate tax: Appreciated Trust Assets minus remaining Note Balance
    const shiftedWealth = trustAssetValue - noteBalance;

    // Estate tax savings assuming 40% estate tax rate on shifted wealth
    const estateTaxSavings = shiftedWealth * 0.40;

    // Estimate Gross exemptions remaining under the 2026 cliff
    // If we forgive parts of the note, it consumes exemption
    const consumedExemption = idgtConfig.selectedAction === 'FORGIVE_ASSIGN' ? idgtConfig.customForgiveAmount : 0;
    const grossSavings = estateTaxSavings + (accumulatedInterestPaid * 0.40);

    setIdgtSimulation({
      discountedSalePrice: Math.round(discountedSalePrice),
      promissoryNotePrincipal: Math.round(noteBalance),
      annualNoteInterestPayment: Math.round(annualInterest),
      grossExemptionsSavings: Math.round(grossSavings),
      totalTrustValueProjected: Math.round(trustAssetValue),
      frozenGrantorEstateValue: Math.round(notePrincipal),
      shiftedWealthTaxFree: Math.round(shiftedWealth),
      projectedSchedule: schedule,
      estateTaxSavings: Math.round(estateTaxSavings)
    });

  }, [idgtConfig]);

  // Quick switch of preset commercial loans
  const handlePresetChange = (type: CommercialLoanType) => {
    let name = '';
    let desc = '';
    let principal = 2500000;
    let rate = 6.5;
    let months = 120;

    switch (type) {
      case 'TERM_FIXED':
        name = 'Sovereign Commercial Fixed Term';
        desc = 'Fiduciary corporate loan utilizing predictable amortizing cash cycles.';
        rate = 6.85;
        months = 120;
        break;
      case 'TERM_ADJUSTABLE':
        name = '5/1 ARM Adjustable Commercial';
        desc = 'Interest rate matches SOFR benchmark index + fixed margin, adjusting after 5 years.';
        rate = 5.25; // initial rate
        months = 360;
        break;
      case 'TERM_INTEREST_ONLY':
        name = 'Interest-Only Commercial Liquidity Line';
        desc = 'Preserve operational cashflow. Pay only calculated interest monthly with a terminal balloon payoff.';
        rate = 7.15;
        months = 60;
        break;
      case 'REVOLVING_LOC':
        name = 'Revolving Sovereign Asset Line';
        desc = 'Secured lines of credit that can be drawn down, repaid, and drawn again.';
        rate = 8.00;
        months = 36;
        break;
      case 'BRIDGE_LOAN':
        name = 'Short-Term Commercial Bridge Facility';
        desc = 'Interim short-term financing gap coverage with fast closing, prior to trust permanent placement.';
        rate = 9.25;
        months = 18;
        break;
      case 'REHAB_LOAN':
        name = 'Commercial Construction & Rehabilitation';
        desc = 'Staggered construction draws. Interest only applies to real funds disbursed during stages.';
        rate = 8.50;
        months = 24;
        break;
      case 'PORTFOLIO_LOAN':
        name = 'Sovereign Core Portfolio Debt';
        desc = 'Bespoke loan held in-house by our trust SPV without rigid secondary market criteria.';
        rate = 7.50;
        months = 180;
        break;
      case 'FIX_AND_FLIP':
        name = 'Trust-Backed Fix & Flip Real Estate Debt';
        desc = 'Acquisition + 100% rehab capital. Balloon payment upon asset sales/liquidation.';
        rate = 9.75;
        months = 12;
        break;
      case 'DSCR_RENTAL':
        name = 'DSCR Rental Capital Placement';
        desc = 'Cashflow-based commercial qualification without traditional corporate tax return audits.';
        rate = 6.99;
        months = 360;
        principal = 1800000;
        break;
    }

    setComConfig({
      ...comConfig,
      type,
      name,
      description: desc,
      principal,
      interestRate: rate,
      termMonths: months
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4 md:p-6" id="biden-stepthree-root">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 rounded-xl">
              <Gavel size={20} />
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono">
              Sovereign Asset & Trust Engineering
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-wide uppercase italic mt-1.5">
            Commercial Loans & Biden Step 3
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Analyze specialized commercial debt instruments or design optimal structures for Defective Grantor Trust (IDGT) Promissory Notes.
          </p>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <span className="px-3.5 py-1.5 bg-slate-950 border border-slate-800 rounded-2xl text-[10px] font-bold text-slate-300 font-mono flex items-center gap-2">
            <BookOpen size={12} className="text-emerald-400" /> IRC § 671-679 Compliant
          </span>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Controls & Selections */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Section 1 Selector: Commercial Loan Type */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-5 space-y-4">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
              <Calculator size={14} className="text-indigo-400" /> Commercial Loan Selection
            </h3>
            
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                Select Loan Type
              </label>
              <select
                value={comConfig.type}
                onChange={(e) => handlePresetChange(e.target.value as CommercialLoanType)}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono font-bold text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option value="TERM_FIXED">Fixed Term Loan</option>
                <option value="TERM_ADJUSTABLE">Adjustable Rate Loan (ARM)</option>
                <option value="TERM_INTEREST_ONLY">Interest-Only Loan</option>
                <option value="REVOLVING_LOC">Revolving Line of Credit</option>
                <option value="BRIDGE_LOAN">Bridge Loan (Short-Term)</option>
                <option value="REHAB_LOAN">Rehabilitation / Dev Loan</option>
                <option value="PORTFOLIO_LOAN">Portfolio Trust Debt</option>
                <option value="FIX_AND_FLIP">Fix and Flip Rehab</option>
                <option value="DSCR_RENTAL">DSCR / Rental Loan</option>
              </select>
            </div>

            {/* Live Numeric Controls */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono flex justify-between">
                    <span>Principal ($)</span>
                  </label>
                  <input
                    type="number"
                    value={comConfig.principal}
                    onChange={(e) => setComConfig({ ...comConfig, principal: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                    Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={comConfig.interestRate}
                    onChange={(e) => setComConfig({ ...comConfig, interestRate: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                    Term (Months)
                  </label>
                  <input
                    type="number"
                    value={comConfig.termMonths}
                    onChange={(e) => setComConfig({ ...comConfig, termMonths: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                    Fee (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={comConfig.originationFee}
                    onChange={(e) => setComConfig({ ...comConfig, originationFee: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              {/* Conditional parameters based on loan type */}
              {comConfig.type === 'TERM_ADJUSTABLE' && (
                <div className="grid grid-cols-2 gap-3 p-2 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-indigo-400 uppercase tracking-wider font-mono">
                      SOFR Index (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={comConfig.adjustableIndex || 4.35}
                      onChange={(e) => setComConfig({ ...comConfig, adjustableIndex: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-slate-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-indigo-400 uppercase tracking-wider font-mono">
                      Margin (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={comConfig.adjustableMargin || 2.5}
                      onChange={(e) => setComConfig({ ...comConfig, adjustableMargin: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-slate-200 outline-none"
                    />
                  </div>
                </div>
              )}

              {comConfig.type === 'REVOLVING_LOC' && (
                <div className="space-y-1 p-2 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <label className="text-[8px] font-black text-indigo-400 uppercase tracking-wider font-mono">
                    Initial Draw Amount ($)
                  </label>
                  <input
                    type="number"
                    value={comConfig.revolvingDrawAmount || 800000}
                    onChange={(e) => setComConfig({ ...comConfig, revolvingDrawAmount: Number(e.target.value) })}
                    className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-slate-200 outline-none"
                  />
                </div>
              )}

              {comConfig.type === 'DSCR_RENTAL' && (
                <div className="grid grid-cols-2 gap-3 p-2 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-indigo-400 uppercase tracking-wider font-mono">
                      Property NOI ($)
                    </label>
                    <input
                      type="number"
                      value={comConfig.dscrNoi || 280000}
                      onChange={(e) => setComConfig({ ...comConfig, dscrNoi: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-slate-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-indigo-400 uppercase tracking-wider font-mono">
                      Annual Taxes ($)
                    </label>
                    <input
                      type="number"
                      value={comConfig.dscrAnnualTaxesInsurance || 45000}
                      onChange={(e) => setComConfig({ ...comConfig, dscrAnnualTaxesInsurance: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-slate-200 outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 2 Selector: Intentionally Defective Grantor Trust Promissory Note Configuration */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-5 space-y-4">
            <div className="space-y-0.5">
              <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest font-mono">
                The Biden 3rd Step (IDGT)
              </span>
              <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
                <TrendingUp size={14} className="text-rose-400" /> Trust Promissory Note Config
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono flex justify-between">
                  <span>Underlying LLC Asset Value ($)</span>
                </label>
                <input
                  type="number"
                  value={idgtConfig.llcAssetValue}
                  onChange={(e) => setIdgtConfig({ ...idgtConfig, llcAssetValue: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono flex justify-between">
                    <span>Valuation Discount (%)</span>
                  </label>
                  <input
                    type="number"
                    value={idgtConfig.llcDiscount}
                    onChange={(e) => setIdgtConfig({ ...idgtConfig, llcDiscount: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                    Seed Gift (10%) ($)
                  </label>
                  <input
                    type="number"
                    value={idgtConfig.seedGift}
                    onChange={(e) => setIdgtConfig({ ...idgtConfig, seedGift: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                    AFR Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={idgtConfig.afrRate}
                    onChange={(e) => setIdgtConfig({ ...idgtConfig, afrRate: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                    Asset growth (%)
                  </label>
                  <input
                    type="number"
                    value={idgtConfig.assetGrowthRate}
                    onChange={(e) => setIdgtConfig({ ...idgtConfig, assetGrowthRate: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                  Promissory Note Action Option (Step 3)
                </label>
                <select
                  value={idgtConfig.selectedAction}
                  onChange={(e) => setIdgtConfig({ ...idgtConfig, selectedAction: e.target.value as BidenStepThreeAction })}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono font-bold text-slate-200 outline-none focus:ring-2 focus:ring-rose-500/30"
                >
                  <option value="KEEP_IN_PLACE">Keep Note in Place ( AFR freeze )</option>
                  <option value="FORGIVE_ASSIGN">Forgive / Gift Note ( Exemption depletion )</option>
                  <option value="ALTER_REFINANCE">Alter Arrangement ( Refinance rate/term )</option>
                  <option value="ASSET_SWAP">Asset Substitution ( Swap property/LLC )</option>
                </select>
              </div>

              {idgtConfig.selectedAction === 'FORGIVE_ASSIGN' && (
                <div className="space-y-1 p-2 bg-rose-950/20 border border-rose-950/45 rounded-xl">
                  <label className="text-[8px] font-black text-rose-400 uppercase tracking-wider font-mono">
                    Custom Note Forgiveness Amount ($)
                  </label>
                  <input
                    type="number"
                    value={idgtConfig.customForgiveAmount}
                    onChange={(e) => setIdgtConfig({ ...idgtConfig, customForgiveAmount: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-[11px] font-mono text-slate-200 outline-none"
                  />
                </div>
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Charts & Deep Modeling Insights */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Active Card for Commercial Loan Details */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[8px] font-black uppercase tracking-widest font-mono rounded-lg">
                  Active Commercial Placement
                </span>
                <h2 className="text-md font-black text-white uppercase tracking-wider italic mt-1 font-mono">
                  {comConfig.name}
                </h2>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5 max-w-xl">
                  {comConfig.description}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[9px] text-slate-500 font-mono uppercase font-black">
                  Calculated Monthly Base
                </p>
                <p className="text-lg md:text-xl font-black text-emerald-400 font-mono">
                  ${simulatedLoanOutputs.monthlyPayment.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Core Loan Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              
              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono block">
                  Total Interest Accrual
                </span>
                <span className="text-xs font-black text-slate-300 font-mono">
                  ${simulatedLoanOutputs.totalInterest.toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono block">
                  Total Loan Payments
                </span>
                <span className="text-xs font-black text-slate-300 font-mono">
                  ${simulatedLoanOutputs.totalPayments.toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono block">
                  Assumed LTV Leverage
                </span>
                <span className="text-xs font-black text-slate-300 font-mono">
                  {simulatedLoanOutputs.leverageLtv}%
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono block">
                  DSCR cashflow metric
                </span>
                <span className={`text-xs font-black font-mono ${simulatedLoanOutputs.dscrRatio >= 1.25 ? 'text-emerald-400' : 'text-amber-500'}`}>
                  {simulatedLoanOutputs.dscrRatio}x
                </span>
              </div>

            </div>

            {/* Commercial specifics insights banner */}
            <div className="p-4 bg-slate-950/80 border border-slate-800/50 rounded-2xl text-[10px] text-slate-400 leading-relaxed font-mono flex items-start gap-3">
              <Info className="text-indigo-400 shrink-0 mt-0.5" size={14} />
              <div className="space-y-1">
                <p className="font-bold text-slate-200">Commercial Qualification Note:</p>
                {comConfig.type === 'DSCR_RENTAL' && (
                  <p>Qualified based on a Net Operating Income of ${comConfig.dscrNoi?.toLocaleString()} against annual debt service of ${(simulatedLoanOutputs.monthlyPayment * 12).toLocaleString()}. Safe debt coverage ratio is typically 1.20x to 1.35x. DSCR is currently {simulatedLoanOutputs.dscrRatio}x.</p>
                )}
                {comConfig.type === 'REHAB_LOAN' && (
                  <p>Interest accrues progressively. Initial stage draw starts at ${simulatedLoanOutputs.rehabCostPerDraw.toLocaleString()} minimizing carry costs. Draw schedule totals {comConfig.rehabDrawsCount} stages over the {comConfig.termMonths} month span.</p>
                )}
                {comConfig.type === 'TERM_FIXED' && (
                  <p>Stable fully amortizing fixed option. Total cumulative interest will represent {((simulatedLoanOutputs.totalInterest / comConfig.principal) * 100).toFixed(0)}% of the original principal borrow size.</p>
                )}
                {comConfig.type === 'TERM_INTEREST_ONLY' && (
                  <p>Optimal for short-to-medium horizons. Preserves ${Math.round(simulatedLoanOutputs.monthlyPayment * 0.4).toLocaleString()} in monthly cashflow compared to standard fixed amortization of equivalent principal.</p>
                )}
                {comConfig.type === 'REVOLVING_LOC' && (
                  <p>Flexible revolving line. Interest charges apply strictly to active drawn capital of ${comConfig.revolvingDrawAmount?.toLocaleString()} within the designated revolving draw cycle.</p>
                )}
                {comConfig.type === 'BRIDGE_LOAN' && (
                  <p>Secured with a standard bridge exit framework. Includes a {comConfig.bridgeExitFee}% exit fee upon terminal permanent refinancing or sale liquidation of real estate.</p>
                )}
                {comConfig.type === 'PORTFOLIO_LOAN' && (
                  <p>Held in-house. Flexible underwriting guidelines, allowing custom S-Corp entity ownership and trust guarantees without GSE or Fannie Mae validation boundaries.</p>
                )}
                {comConfig.type === 'FIX_AND_FLIP' && (
                  <p>Short-term real estate investment capital. Standard balloon structure with peak interest calculations based on initial plus draw budgets during rehab cycles.</p>
                )}
                {comConfig.type === 'TERM_ADJUSTABLE' && (
                  <p>Indexed on SOFR benchmark. Re-amortized at Month 61 using index of {comConfig.adjustableIndex}% and margin of {comConfig.adjustableMargin}%, ensuring market-responsive yield adjustment.</p>
                )}
              </div>
            </div>

          </div>

          {/* Interactive Chart & Sim Outcome: Biden 3rd Step Strategic IDGT Note Analysis */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 relative overflow-hidden">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-rose-400 font-mono">
                    Biden 3rd Step Modeling Console
                  </span>
                </div>
                <h2 className="text-sm font-black text-white uppercase tracking-wider italic mt-0.5 font-mono">
                  Estate Tax Exclusion & Growth Freeze Outcomes
                </h2>
              </div>

              <div className="px-3.5 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-black uppercase tracking-widest font-mono rounded-xl">
                Action: {idgtConfig.selectedAction.replace(/_/g, ' ')}
              </div>
            </div>

            {/* Simulated Tax Savings Deck */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <p className="text-[9px] font-mono text-slate-500 uppercase font-black">
                  Discounted Promissory Note
                </p>
                <p className="text-md font-black text-slate-200 font-mono">
                  ${idgtSimulation.promissoryNotePrincipal.toLocaleString()}
                </p>
                <span className="text-[8px] text-emerald-400 font-mono block">
                  Original Asset Value: ${idgtConfig.llcAssetValue.toLocaleString()} ({idgtConfig.llcDiscount}% Valuation Discount)
                </span>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <p className="text-[9px] font-mono text-slate-500 uppercase font-black">
                  Shifted Out of Taxable Estate
                </p>
                <p className="text-md font-black text-rose-400 font-mono">
                  ${idgtSimulation.shiftedWealthTaxFree.toLocaleString()}
                </p>
                <span className="text-[8px] text-slate-400 font-mono block">
                  Appreciation locked inside trust over {idgtConfig.yearsProjected} years
                </span>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-1">
                <p className="text-[9px] font-mono text-slate-500 uppercase font-black">
                  Net Estate Tax Saved (40%)
                </p>
                <p className="text-md font-black text-emerald-400 font-mono">
                  ${idgtSimulation.estateTaxSavings.toLocaleString()}
                </p>
                <span className="text-[8px] text-slate-400 font-mono block">
                  Cumulative savings under §2001 rates
                </span>
              </div>

            </div>

            {/* Interactive Graph */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider font-mono">
                Asset Growth Appreciated vs Note Balance (Frozen Estate Value)
              </label>
              <div className="h-64 bg-slate-950 p-4 rounded-2xl border border-slate-800/60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={idgtSimulation.projectedSchedule} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTrust" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorNote" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="year" stroke="#475569" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
                    <YAxis stroke="#475569" style={{ fontSize: '10px', fontFamily: 'monospace' }} tickFormatter={(val) => `$${(val / 1000000).toFixed(1)}M`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', borderRadius: '12px' }}
                      labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                      itemStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', color: '#94a3b8' }} />
                    <Area type="monotone" dataKey="Trust Assets (Appreciated)" stroke="#10b981" fillOpacity={1} fill="url(#colorTrust)" strokeWidth={2} />
                    <Area type="monotone" dataKey="Promissory Note Owed" stroke="#ef4444" fillOpacity={1} fill="url(#colorNote)" strokeWidth={1.5} strokeDasharray="4 4" />
                    <Area type="monotone" dataKey="Net Wealth Shifted" stroke="#6366f1" fillOpacity={0} strokeWidth={1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Alan Gassman & Dakotah Flint Strategic Breakdown Panel */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-rose-400" />
                <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest font-mono">
                  Gassman, Ketron & Dakotah Flint Legal Analysis (Biden Step 3)
                </span>
              </div>
              
              <div className="text-[11px] text-slate-300 leading-relaxed font-mono space-y-2">
                <p>
                  <span className="text-rose-400 font-bold">The Strategic Objective:</span> In 2021 (The Biden 2-Step), grantors sold LLC non-voting interests to irrevocable trusts using a low-interest promissory note. Now, the 
                  <span className="text-indigo-400 font-bold"> "Biden 3rd Step"</span> dictates how to optimally handle this outstanding note with the exemption sunset of 2026 approaching.
                </p>

                {idgtConfig.selectedAction === 'KEEP_IN_PLACE' && (
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5">
                    <p className="font-bold text-slate-200">Option 1: Keep note in place</p>
                    <p className="text-[10px] text-slate-400">Allows you to avoid paying gift tax or consuming lifetime exemptions. The trust continues paying a low AFR rate of {idgtConfig.afrRate}% annually to the grantor. Because the trust is a grantor trust (IRC § 671), these interest payments are entirely income-tax-free under Rev. Rul. 85-13. The underlying asset growth above {idgtConfig.afrRate}% is completely frozen out of the grantor's taxable estate.</p>
                  </div>
                )}

                {idgtConfig.selectedAction === 'FORGIVE_ASSIGN' && (
                  <div className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl space-y-1.5">
                    <p className="font-bold text-rose-400">Option 2: Forgive or Assign (Gifting Note)</p>
                    <p className="text-[10px] text-slate-400">Forgiving ${idgtConfig.customForgiveAmount.toLocaleString()} of the promissory note acts as a taxable gift from the grantor to the trust. This actively consumes the grantor's lifetime gift tax exemption. Over {idgtConfig.yearsProjected} years, by forgiving the note before the 2026 exemption cliff, you successfully utilize the bonus exclusion amount, saving up to 40% in transfer taxes on future appreciation.</p>
                  </div>
                )}

                {idgtConfig.selectedAction === 'ALTER_REFINANCE' && (
                  <div className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl space-y-1.5">
                    <p className="font-bold text-slate-200">Option 3: Alter the Arrangement (Refinance or Restructure)</p>
                    <p className="text-[10px] text-slate-400">Refinance the existing note to a lower mid-term or long-term AFR, or extend the amortization schedule to defer principal payment obligations. The IRS permits refinancing of trust notes without triggering income tax, provided the updated rate is not lower than the current Applicable Federal Rate (AFR) at the time of modification.</p>
                  </div>
                )}

                {idgtConfig.selectedAction === 'ASSET_SWAP' && (
                  <div className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl space-y-1.5">
                    <p className="font-bold text-slate-200">Option 4: Asset Substitution Swap (Power of Substitution)</p>
                    <p className="text-[10px] text-slate-400">The grantor exercises their retained power of substitution of equivalent value (IRC § 675(4)(C)). The grantor swaps high-basis personal cash/property back into the trust in exchange for low-basis LLC interests originally sold. This effectively resets the tax basis of the appreciated LLC interests upon the grantor's death, eliminating capital gains tax for trust beneficiaries.</p>
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
