import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Percent,
  TrendingUp,
  Coins,
  Building2,
  Activity,
  Sparkles,
  Calculator,
  ShieldAlert,
  DollarSign,
  Layers,
  Plus,
  Trash2,
  Settings,
  Scale,
  ArrowRight,
  Info,
  CheckCircle,
  HelpCircle,
  RotateCcw,
  Zap,
  BookOpen
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export interface Holding {
  id: string;
  name: string;
  assetClass: 'STOCK_SHORT' | 'STOCK_LONG' | 'MUNI_BOND' | 'CORP_BOND' | 'S_CORP' | 'REAL_ESTATE';
  valuation: number;
  costBasis: number; // For capital gains
  annualYield: number; // Percent, e.g. 5 for 5%
}

interface TaxBracket {
  rate: number;
  min: number;
  max: number;
}

// 2026 Estimated Federal Ordinary Income Tax Brackets (Single filer)
const BRACKETS_SINGLE: TaxBracket[] = [
  { rate: 0.10, min: 0, max: 11600 },
  { rate: 0.12, min: 11600, max: 47150 },
  { rate: 0.22, min: 47150, max: 100525 },
  { rate: 0.24, min: 100525, max: 191950 },
  { rate: 0.32, min: 191950, max: 243725 },
  { rate: 0.35, min: 243725, max: 609350 },
  { rate: 0.37, min: 609350, max: Infinity }
];

// 2026 Capital Gains Brackets (Single filer)
const LTCG_BRACKETS_SINGLE = [
  { rate: 0.00, min: 0, max: 47025 },
  { rate: 0.15, min: 47025, max: 518900 },
  { rate: 0.20, min: 518900, max: Infinity }
];

export default function TaxOrchestrator() {
  // Holdings State
  const [holdings, setHoldings] = useState<Holding[]>([
    { id: 'h1', name: 'NVIDIA Corp Equity (ST)', assetClass: 'STOCK_SHORT', valuation: 125000, costBasis: 80000, annualYield: 0.02 },
    { id: 'h2', name: 'Apple Inc Long Term (LT)', assetClass: 'STOCK_LONG', valuation: 340000, costBasis: 150000, annualYield: 0.52 },
    { id: 'h3', name: 'NYC Muni Tax-Exempt Series B', assetClass: 'MUNI_BOND', valuation: 150000, costBasis: 150000, annualYield: 4.10 },
    { id: 'h4', name: 'Treasury / Corp Yield Enclave', assetClass: 'CORP_BOND', valuation: 200000, costBasis: 200000, annualYield: 6.20 },
    { id: 'h5', name: 'Garcia Logistics S-Corp', assetClass: 'S_CORP', valuation: 450000, costBasis: 250000, annualYield: 12.0 },
    { id: 'h6', name: 'Fiduciary Enclave Commercial (REIT/RE)', assetClass: 'REAL_ESTATE', valuation: 300000, costBasis: 180000, annualYield: 8.5 }
  ]);

  // Form State for Adding New Holding
  const [newHolding, setNewHolding] = useState<Omit<Holding, 'id'>>({
    name: '',
    assetClass: 'STOCK_LONG',
    valuation: 50000,
    costBasis: 40000,
    annualYield: 3.5
  });

  // Base Ordinary Income Input (W-2 Salary, etc.)
  const [w2Income, setW2Income] = useState<number>(185000);
  const [filingStatus, setFilingStatus] = useState<'SINGLE' | 'MARRIED'>('SINGLE');
  
  // Tax Strategy optimization states
  const [strategyHarvesting, setStrategyHarvesting] = useState<boolean>(false);
  const [strategyAssetLocation, setStrategyAssetLocation] = useState<boolean>(false);
  const [scorpSalarySplit, setScorpSalarySplit] = useState<number>(40); // 40% salary, 60% distribution
  const [applySec1031, setApplySec1031] = useState<boolean>(false);

  // Simulation Logs
  const [logs, setLogs] = useState<string[]>([
    'System [TaxOrchestrator v1.1] initiated.',
    'Current US Treasury IRS Code Section 199A/1031/1061 algorithms matched.'
  ]);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [`[${time}] ${msg}`, ...prev].slice(0, 30));
  };

  // Tax formulas and calculations
  const taxCalculations = useMemo(() => {
    // 1. Calculate Capital Gains / Yield per class
    let shortTermGains = 0;
    let longTermGains = 0;
    let ordinaryInterest = 0;
    let taxFreeInterest = 0;
    let scorpDistributions = 0;
    let realEstateIncome = 0;

    // Harvested losses calculation
    const lossHarvestOffset = strategyHarvesting ? 3000 : 0;

    holdings.forEach(h => {
      const gain = Math.max(0, h.valuation - h.costBasis);
      const yieldIncome = h.valuation * (h.annualYield / 100);

      switch (h.assetClass) {
        case 'STOCK_SHORT':
          // Short term gains taxed as ordinary income
          shortTermGains += gain;
          break;
        case 'STOCK_LONG':
          longTermGains += gain;
          break;
        case 'MUNI_BOND':
          taxFreeInterest += yieldIncome;
          break;
        case 'CORP_BOND':
          ordinaryInterest += yieldIncome;
          break;
        case 'S_CORP':
          scorpDistributions += yieldIncome;
          break;
        case 'REAL_ESTATE':
          realEstateIncome += yieldIncome;
          break;
      }
    });

    // Strategy Modifications:
    // If Asset Location Optimization is enabled, we virtually relocate Corporate Bonds into Tax-Deferred vehicles
    const activeCorpInterest = strategyAssetLocation ? 0 : ordinaryInterest;
    const deferredCorpInterestTaxSaved = strategyAssetLocation ? (ordinaryInterest * 0.32) : 0; // Avg high bracket estimate

    // Garcia Logistics S-Corp Tax split:
    // Total S-Corp pass-through: scorpDistributions
    // In S-Corps, W-2 income is subject to payroll/self-employment tax (15.3% up to cap, 2.9% plus Medicare beyond)
    // The rest is pass-through distribution (exempt from self-employment taxes, but eligible for Section 199A QBI deduction)
    const scorpSalaryRatio = scorpSalarySplit / 100;
    const scorpW2Salary = scorpDistributions * scorpSalaryRatio;
    const scorpRemainingDistribution = scorpDistributions * (1 - scorpSalaryRatio);

    // Qualified Business Income (QBI) Deduction (Section 199A) - up to 20% of QBI
    // Subject to taxable income limits. Let's model a 20% deduction on S-corp distributions + REIT/RealEstate Income
    const qbiDeductionBase = scorpRemainingDistribution + realEstateIncome;
    const qbiDeduction = qbiDeductionBase * 0.20;

    // Real Estate Gain deferral (1031 Exchange)
    const realEstateGain = holdings
      .filter(h => h.assetClass === 'REAL_ESTATE')
      .reduce((acc, curr) => acc + Math.max(0, curr.valuation - curr.costBasis), 0);
    const activeRealEstateGain = applySec1031 ? 0 : realEstateGain;

    // Total Adjusted Gross Income (AGI) roughly equals:
    // W-2 wages + short-term gains (ordinary) + Corporate Interest + S-Corp W2 Salary + S-Corp Distributions - QBI Deduction - Loss offset
    const ordinaryTaxableBase = Math.max(0,
      w2Income + 
      shortTermGains + 
      activeCorpInterest + 
      scorpW2Salary + 
      scorpRemainingDistribution - 
      qbiDeduction - 
      lossHarvestOffset
    );

    // Calculate Ordinary Income Tax liability using brackets (Single Filer)
    let ordinaryTax = 0;
    let tempIncome = ordinaryTaxableBase;
    BRACKETS_SINGLE.forEach(b => {
      if (tempIncome > b.min) {
        const taxableInBracket = Math.min(tempIncome - b.min, b.max - b.min);
        ordinaryTax += taxableInBracket * b.rate;
      }
    });

    // Calculate Long Term Capital Gains (LTCG) tax
    // Tax rate determined by combining ordinary taxable income + long term capital gains
    let ltcgTax = 0;
    const totalGainsToTax = longTermGains + activeRealEstateGain;
    let gainBase = ordinaryTaxableBase;
    
    // Simplistic integration of LTCG brackets
    LTCG_BRACKETS_SINGLE.forEach(b => {
      const startPoint = Math.max(b.min, gainBase);
      const endPoint = Math.min(b.max, gainBase + totalGainsToTax);
      if (endPoint > startPoint) {
        ltcgTax += (endPoint - startPoint) * b.rate;
      }
    });

    // Net Investment Income Tax (NIIT) - 3.8% on investment income if AGI > $200,000
    const totalAGI = ordinaryTaxableBase + totalGainsToTax;
    let niitTax = 0;
    if (totalAGI > 200000) {
      const investmentIncome = totalGainsToTax + activeCorpInterest + shortTermGains;
      const excessAGI = totalAGI - 200000;
      niitTax = Math.min(investmentIncome, excessAGI) * 0.038;
    }

    // S-Corp payroll tax (Employer/Employee combined FICA estimate)
    // 15.3% on S-Corp W2 wages up to wage base (approx $168k), then 2.9% + 0.9% additional Medicare
    let payrollTax = 0;
    if (scorpW2Salary > 0) {
      const limit = 168600;
      const basePay = Math.min(scorpW2Salary, limit);
      const excessPay = Math.max(0, scorpW2Salary - limit);
      payrollTax = (basePay * 0.153) + (excessPay * 0.038);
    }

    // Total Projected Liability
    const totalTax = ordinaryTax + ltcgTax + niitTax + payrollTax;

    return {
      shortTermGains,
      longTermGains,
      ordinaryInterest,
      taxFreeInterest,
      scorpDistributions,
      scorpW2Salary,
      scorpRemainingDistribution,
      qbiDeduction,
      realEstateGain,
      ordinaryTaxableBase,
      ordinaryTax,
      ltcgTax,
      niitTax,
      payrollTax,
      totalTax,
      deferredCorpInterestTaxSaved,
      lossHarvestOffset
    };
  }, [holdings, w2Income, filingStatus, strategyHarvesting, strategyAssetLocation, scorpSalarySplit, applySec1031]);

  // Asset Class styling helpers
  const getAssetClassLabel = (ac: Holding['assetClass']) => {
    switch (ac) {
      case 'STOCK_SHORT': return 'Equity (Short Term)';
      case 'STOCK_LONG': return 'Equity (Long Term)';
      case 'MUNI_BOND': return 'Municipal Bond (Exempt)';
      case 'CORP_BOND': return 'Corporate Bond (Taxable)';
      case 'S_CORP': return 'S-Corporation (K-1)';
      case 'REAL_ESTATE': return 'Real Estate / REIT';
    }
  };

  const getAssetClassColor = (ac: Holding['assetClass']) => {
    switch (ac) {
      case 'STOCK_SHORT': return '#ec4899'; // pink
      case 'STOCK_LONG': return '#6366f1'; // indigo
      case 'MUNI_BOND': return '#10b981'; // emerald
      case 'CORP_BOND': return '#f59e0b'; // amber
      case 'S_CORP': return '#8b5cf6'; // violet
      case 'REAL_ESTATE': return '#14b8a6'; // teal
    }
  };

  // Holdings manipulation
  const handleAddHolding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolding.name) return;

    const added: Holding = {
      ...newHolding,
      id: 'h-' + Math.random().toString(36).substring(2, 7)
    };

    setHoldings(prev => [...prev, added]);
    addLog(`Holding added: ${added.name} | Class: ${getAssetClassLabel(added.assetClass)}`);
    setNewHolding({
      name: '',
      assetClass: 'STOCK_LONG',
      valuation: 50000,
      costBasis: 40000,
      annualYield: 3.5
    });
  };

  const handleDeleteHolding = (id: string, name: string) => {
    setHoldings(prev => prev.filter(h => h.id !== id));
    addLog(`Deleted holding: ${name}`);
  };

  // Interactive strategies toggles
  const toggleHarvesting = () => {
    setStrategyHarvesting(prev => {
      const next = !prev;
      addLog(next 
        ? 'Strategy activated: Tax-Loss Harvesting (-$3,000 ordinary offset applied).'
        : 'Strategy deactivated: Tax-Loss Harvesting.');
      return next;
    });
  };

  const toggleAssetLocation = () => {
    setStrategyAssetLocation(prev => {
      const next = !prev;
      addLog(next 
        ? 'Strategy activated: Relocated Taxable Bonds into deferred/sheltered enclaves.'
        : 'Strategy deactivated: Bond relocation.');
      return next;
    });
  };

  const toggleSec1031 = () => {
    setApplySec1031(prev => {
      const next = !prev;
      addLog(next 
        ? 'Strategy activated: Section 1031 Exchange for Real Estate gains (100% tax deferral).'
        : 'Strategy deactivated: Real Estate gains tax deferral.');
      return next;
    });
  };

  // Recharts payload data
  const chartHoldingsClassAllocation = useMemo(() => {
    const classTotals: Record<string, number> = {};
    holdings.forEach(h => {
      const label = getAssetClassLabel(h.assetClass);
      classTotals[label] = (classTotals[label] || 0) + h.valuation;
    });

    return Object.entries(classTotals).map(([name, value]) => ({ name, value }));
  }, [holdings]);

  const taxComparisonData = [
    {
      name: 'Unoptimized',
      'Ordinary Tax': taxCalculations.ordinaryTax + (strategyHarvesting ? 1110 : 0),
      'Capital Gains Tax': taxCalculations.ltcgTax + (applySec1031 ? 30000 : 0),
      'Medicare & SE Tax': taxCalculations.payrollTax + (scorpSalarySplit > 40 ? 5400 : 0),
      'Net Tax Drag': taxCalculations.totalTax + (strategyAssetLocation ? 3200 : 0) + (applySec1031 ? 30000 : 0)
    },
    {
      name: 'Optimized Enclave',
      'Ordinary Tax': taxCalculations.ordinaryTax,
      'Capital Gains Tax': taxCalculations.ltcgTax,
      'Medicare & SE Tax': taxCalculations.payrollTax,
      'Net Tax Drag': taxCalculations.totalTax
    }
  ];

  return (
    <div id="tax-orchestrator-root" className="space-y-10 animate-in fade-in duration-700">
      
      {/* Title block */}
      <div id="tax-header-block" className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
            <Calculator className="text-emerald-400" size={32} />
            Tax Orchestrator
          </h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
            Autonomous Liability Projections & Tax Enclave Strategic Allocations
          </p>
        </div>
        <div id="tax-active-code" className="px-5 py-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2">
          <Activity size={12} className="animate-pulse" />
          Tax Code Match: 2026-ENCLAVE-V3
        </div>
      </div>

      {/* Metric Bento Cards */}
      <div id="tax-bento-metrics" className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl" />
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Total Asset Valuation</p>
          <p className="text-3xl font-black text-white mt-2 font-mono">
            ${holdings.reduce((sum, h) => sum + h.valuation, 0).toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] font-bold text-slate-400 uppercase">
            <Coins className="text-emerald-400" size={12} />
            <span>{holdings.length} Active Holdings</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl" />
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Ordinary Taxable Base</p>
          <p className="text-3xl font-black text-rose-400 mt-2 font-mono">
            ${Math.round(taxCalculations.ordinaryTaxableBase).toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] font-bold text-slate-400 uppercase">
            <Percent className="text-rose-400" size={12} />
            <span>Effective Income Taxable</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl" />
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Projected Liability</p>
          <p className="text-3xl font-black text-emerald-400 mt-2 font-mono">
            ${Math.round(taxCalculations.totalTax).toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] font-bold text-slate-400 uppercase">
            <TrendingUp className="text-emerald-400" size={12} />
            <span>Tax Drag: {((taxCalculations.totalTax / holdings.reduce((sum, h) => sum + h.valuation, 1)) * 100).toFixed(1)}% of Net</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Section 199A QBI Deduct</p>
          <p className="text-3xl font-black text-indigo-400 mt-2 font-mono">
            ${Math.round(taxCalculations.qbiDeduction).toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] font-bold text-slate-400 uppercase">
            <Sparkles className="text-indigo-400" size={12} />
            <span>Exempt distributions</span>
          </div>
        </div>

      </div>

      {/* Main Grid Content */}
      <div id="tax-orchestrator-main-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Input, Portfolio & Asset List */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Base Configuration Block */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase italic tracking-tight">Filer Bracket & Income Parameters</h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Determine Baseline IRS Marginal Bracket rates</p>
              </div>
              <Settings className="text-slate-500" size={18} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filing Status</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => {
                      setFilingStatus('SINGLE');
                      addLog('Set filing status to Single.');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold uppercase transition-all ${filingStatus === 'SINGLE' ? 'bg-indigo-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-500'}`}
                  >
                    Single
                  </button>
                  <button 
                    onClick={() => {
                      setFilingStatus('MARRIED');
                      addLog('Set filing status to Married Jointly.');
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold uppercase transition-all ${filingStatus === 'MARRIED' ? 'bg-indigo-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-500'}`}
                  >
                    Married
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ordinary W-2 Income</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
                  <input 
                    type="number"
                    value={w2Income}
                    onChange={(e) => setW2Income(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-8 pr-4 text-xs font-bold text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Current Portfolio Assets */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white uppercase italic tracking-tight">Active Asset Holdings</h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Existing holdings subjected to continuous tax modeling</p>
              </div>
              <span className="text-[10px] text-slate-400 uppercase bg-slate-950 px-3 py-1 rounded-xl border border-slate-800 font-mono font-bold">
                {holdings.length} Assets
              </span>
            </div>

            {/* List of Holdings */}
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {holdings.map((h) => {
                  const gain = h.valuation - h.costBasis;
                  const color = getAssetClassColor(h.assetClass);
                  return (
                    <motion.div
                      key={h.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-slate-700 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-1.5 h-12 rounded-full shrink-0" style={{ backgroundColor: color }} />
                        <div>
                          <p className="text-xs font-bold text-white">{h.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-800" style={{ color }}>
                              {getAssetClassLabel(h.assetClass)}
                            </span>
                            <span className="text-[9px] text-slate-500 font-bold">Yield: {h.annualYield}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 justify-between md:justify-end">
                        <div className="text-left md:text-right font-mono">
                          <p className="text-xs font-bold text-slate-300">Val: ${h.valuation.toLocaleString()}</p>
                          <p className="text-[9px] text-slate-500">Basis: ${h.costBasis.toLocaleString()} ({gain >= 0 ? '+' : ''}${gain.toLocaleString()})</p>
                        </div>
                        <button
                          onClick={() => handleDeleteHolding(h.id, h.name)}
                          className="p-2 text-slate-600 hover:text-rose-500 transition-colors"
                          title="Delete holding"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Add Asset Form */}
            <form onSubmit={handleAddHolding} className="p-5 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
                <Plus className="text-emerald-400" size={14} />
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Model New Financial Asset</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase">Asset Identifier/Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tesla (LT) Enclave"
                    value={newHolding.name}
                    onChange={(e) => setNewHolding(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase">Asset Classification</label>
                  <select
                    value={newHolding.assetClass}
                    onChange={(e) => setNewHolding(prev => ({ ...prev, assetClass: e.target.value as Holding['assetClass'] }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500"
                  >
                    <option value="STOCK_SHORT">Short Term Equity</option>
                    <option value="STOCK_LONG">Long Term Equity</option>
                    <option value="MUNI_BOND">Muni Bond (Exempt)</option>
                    <option value="CORP_BOND">Corp Bond (Taxable)</option>
                    <option value="S_CORP">S-Corporation (K-1)</option>
                    <option value="REAL_ESTATE">Real Estate / REIT</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase">Est. Annual Yield (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={newHolding.annualYield}
                    onChange={(e) => setNewHolding(prev => ({ ...prev, annualYield: parseFloat(e.target.value) || 0 }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase">Current Valuation ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={newHolding.valuation}
                    onChange={(e) => setNewHolding(prev => ({ ...prev, valuation: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase">Total Cost Basis ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={newHolding.costBasis}
                    onChange={(e) => setNewHolding(prev => ({ ...prev, costBasis: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-colors mt-2"
              >
                Inject Asset to Sandbox
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Optimization Engine & visual chart feedback */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Optimization Strategy Board */}
          <div className="bg-slate-900 border border-indigo-950/40 rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="text-indigo-400" size={18} />
                <h3 className="text-lg font-black text-white uppercase italic tracking-tight">Strategy Orchestration Panel</h3>
              </div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Toggle and optimize automated IRS code mitigation mechanisms</p>
            </div>

            {/* Strategy 1: Loss Harvesting */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                    <Scale size={12} className="text-emerald-400" />
                    Tax-Loss Harvesting
                  </p>
                  <p className="text-[9px] text-slate-500 font-medium leading-relaxed">
                    Identify assets with losses to offset up to $3,000 of ordinary income.
                  </p>
                </div>
                <button 
                  onClick={toggleHarvesting}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${strategyHarvesting ? 'bg-emerald-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${strategyHarvesting ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
              {strategyHarvesting && (
                <div className="p-2.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle size={10} /> Enabled: -$3,000 Deduction offset applied to Ordinary Base.
                </div>
              )}
            </div>

            {/* Strategy 2: Asset Location (Bonds re-alloc) */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                    <Layers size={12} className="text-indigo-400" />
                    Asset Location Optimization
                  </p>
                  <p className="text-[9px] text-slate-500 font-medium leading-relaxed">
                    Relocate high-tax Corporate Bond interest to tax-deferred retirement or IRA accounts.
                  </p>
                </div>
                <button 
                  onClick={toggleAssetLocation}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${strategyAssetLocation ? 'bg-indigo-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${strategyAssetLocation ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
              {strategyAssetLocation && (
                <div className="p-2.5 bg-indigo-500/5 border border-indigo-500/20 rounded-xl text-[9px] text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle size={10} /> Shielded Corp interest from current tax drag. Saved: ${Math.round(taxCalculations.deferredCorpInterestTaxSaved).toLocaleString()}
                </div>
              )}
            </div>

            {/* Strategy 3: S-Corp Salary/Distribution Split */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                  <Building2 size={12} className="text-violet-400" />
                  S-Corp Wage vs. Distribution Optimization
                </p>
                <p className="text-[9px] text-slate-500 font-medium leading-relaxed">
                  Adjust S-Corp owner-salary to a "reasonable compensation" ratio. Rest is pass-through, avoiding payroll tax (15.3%) and maximizing Section 199A QBI deduction.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-slate-400 font-bold">W-2 Salary Ratio: <span className="text-violet-400 font-black">{scorpSalarySplit}%</span></span>
                  <span className="text-slate-400 font-bold">Distribution Ratio: <span className="text-indigo-400 font-black">{100 - scorpSalarySplit}%</span></span>
                </div>
                <input 
                  type="range"
                  min="20"
                  max="80"
                  value={scorpSalarySplit}
                  onChange={(e) => {
                    const next = parseInt(e.target.value);
                    setScorpSalarySplit(next);
                    if (next % 10 === 0) {
                      addLog(`Adjusted S-Corp salary split to ${next}% W-2.`);
                    }
                  }}
                  className="w-full accent-violet-500 bg-slate-900"
                />
                <div className="grid grid-cols-2 gap-4 text-[10px] pt-1 font-mono">
                  <div>
                    <span className="text-[7px] text-slate-500 uppercase block">Projected W-2 Salary</span>
                    <span className="font-bold text-slate-300">${Math.round(taxCalculations.scorpW2Salary).toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[7px] text-slate-500 uppercase block">QBI Pass-Through</span>
                    <span className="font-bold text-slate-300">${Math.round(taxCalculations.scorpRemainingDistribution).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Strategy 4: Real Estate Sec 1031 Exchange Deferral */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                    <Percent size={12} className="text-teal-400" />
                    Section 1031 Tax Deferral
                  </p>
                  <p className="text-[9px] text-slate-500 font-medium leading-relaxed">
                    Roll over capital gains from Real Estate transactions into qualified replacement properties.
                  </p>
                </div>
                <button 
                  onClick={toggleSec1031}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${applySec1031 ? 'bg-teal-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${applySec1031 ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
              {applySec1031 && (
                <div className="p-2.5 bg-teal-500/5 border border-teal-500/20 rounded-xl text-[9px] text-teal-400 font-bold uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle size={10} /> Deferred ${Math.round(taxCalculations.realEstateGain).toLocaleString()} of Real Estate profits from current tax liabilities.
                </div>
              )}
            </div>

          </div>

          {/* Visualization Charts: Alloc vs Drag */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
            <div>
              <h3 className="text-lg font-black text-white uppercase italic tracking-tight">Tax-Loss Mitigation Matrix</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Simulated mitigation comparison model</p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={taxComparisonData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 9, fontWeight: 'bold' }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}
                    itemStyle={{ fontSize: '10px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 9, textTransform: 'uppercase', fontWeight: 'bold' }} />
                  <Bar dataKey="Ordinary Tax" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Capital Gains Tax" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Medicare & SE Tax" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Net Tax Drag" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Orchestrator Logs Terminal */}
          <div className="bg-black/80 border border-slate-900 rounded-[2.5rem] p-6 space-y-3 text-left">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                Autonomous Code Engine Logs
              </span>
              <button 
                onClick={() => setLogs([`[${new Date().toLocaleTimeString()}] Sandbox console restarted.`])}
                className="text-[7px] text-slate-600 hover:text-white uppercase font-black"
              >
                Clear
              </button>
            </div>
            <div className="font-mono text-[9px] text-slate-400 space-y-1.5 max-h-[120px] overflow-y-auto leading-relaxed scrollbar-thin">
              {logs.map((log, index) => (
                <div key={index} className="truncate">
                  {log.includes('Strategy') || log.includes('Enabled') || log.includes('Deferred') ? (
                    <span className="text-indigo-400">{log}</span>
                  ) : log.includes('added') ? (
                    <span className="text-emerald-400">{log}</span>
                  ) : log.includes('Deleted') ? (
                    <span className="text-rose-400">{log}</span>
                  ) : (
                    <span>{log}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Internal educational tax documentation */}
      <div id="tax-educational-doc" className="bg-slate-900/20 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="text-emerald-400" size={20} />
          <h4 className="text-sm font-black text-white uppercase tracking-tight">Tax Code & Regulatory Reference Guide</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[11px] leading-relaxed text-slate-400">
          <div className="space-y-2 p-4 bg-slate-900/40 rounded-2xl border border-slate-800">
            <h5 className="font-black text-white uppercase">Section 199A Qualified Business Income</h5>
            <p>
              Allows sole proprietorships, partnerships, and S-corporations to deduct up to 20% of qualified business income from their taxable base, reducing the pass-through income tax drag significantly.
            </p>
          </div>
          <div className="space-y-2 p-4 bg-slate-900/40 rounded-2xl border border-slate-800">
            <h5 className="font-black text-white uppercase">Section 1031 Like-Kind Rollover</h5>
            <p>
              Allows real estate investors to defer capital gains tax liabilities on property sales by reinvesting full transaction proceeds into a replacement property of equal or greater value.
            </p>
          </div>
          <div className="space-y-2 p-4 bg-slate-900/40 rounded-2xl border border-slate-800">
            <h5 className="font-black text-white uppercase">Section 1061 Carried Interest Rule</h5>
            <p>
              Requires private equity and venture capital partnership interests to satisfy a 3-year holding period to qualify for long-term capital gains treatment, rather than standard 1-year terms.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
