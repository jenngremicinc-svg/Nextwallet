import React, { useState, useEffect } from 'react';

export function ReportingStudio() {
  const [categories, setCategories] = useState([]);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  useEffect(() => {
    fetch('/api/v1/reports/categories')
      .then(res => res.json())
      .then(data => setCategories(data.categories))
      .catch(err => console.error(err));
  }, []);

  const handleGenerate = (cat: string, rep: string, format: string) => {
    fetch('/api/v1/reports/generate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ categoryId: cat, reportName: rep, format })
    })
    .then(res => res.json())
    .then(data => alert(data.message))
    .catch(err => console.error(err));
  }

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Enterprise Reporting Studio</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Report Builder</h3>
            {categories.map((c: any) => (
                <div key={c.id} className="mb-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase">{c.name}</h4>
                    <div className="space-y-2 mt-2">
                        {c.reports.map((r: string) => (
                            <button key={r} onClick={() => handleGenerate(c.id, r, 'PDF')} className="w-full text-left p-2 bg-slate-900 hover:bg-slate-800 rounded">
                                {r}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold mb-4">Scheduler & Delivery</h3>
            <p className="text-sm text-slate-400">Configure report automation and delivery settings here.</p>
        </div>
      </div>
    </div>
  );
}
