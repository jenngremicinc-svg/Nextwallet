import React, { useState } from 'react';

export function ReleaseReadinessGate() {
  const [checks, setChecks] = useState([
    { id: 1, name: 'Automated tests pass', passed: false },
    { id: 2, name: 'No critical security issues', passed: false },
    { id: 3, name: 'Database migrations validated', passed: false },
    { id: 4, name: 'Rollback procedures tested', passed: false },
    { id: 5, name: 'Backup and restore verification', passed: false },
    { id: 6, name: 'Required approvals recorded', passed: false },
    { id: 7, name: 'Release notes generated', passed: false },
  ]);

  const toggleCheck = (id: number) => {
    setChecks(checks.map(c => c.id === id ? { ...c, passed: !c.passed } : c));
  };

  const allPassed = checks.every(c => c.passed);

  return (
    <div className="p-6 bg-slate-950 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6 text-indigo-400">Release Readiness Gate</h2>
      <p className="text-slate-400 mb-6">Confirm the following checks before proceeding to production deployment.</p>
      
      <div className="space-y-4">
        {checks.map(check => (
          <div key={check.id} className="flex items-center gap-4 p-4 bg-slate-900 rounded-lg border border-slate-800">
            <input 
              type="checkbox" 
              checked={check.passed} 
              onChange={() => toggleCheck(check.id)}
              className="w-5 h-5 rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-600"
            />
            <span className={check.passed ? 'text-emerald-400' : 'text-slate-200'}>{check.name}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-slate-900 rounded-lg border border-slate-800 flex justify-between items-center">
        <span className={allPassed ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
          {allPassed ? '✓ All checks passed. Release ready.' : 'Pending mandatory checks.'}
        </span>
        <button 
          disabled={!allPassed}
          className="px-6 py-2 bg-indigo-600 text-white rounded font-bold disabled:bg-slate-700 disabled:text-slate-500 transition-colors"
        >
          Authorize Release
        </button>
      </div>
    </div>
  );
}
