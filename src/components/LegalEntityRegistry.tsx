import React, { useState, useEffect } from 'react';

export function LegalEntityRegistry() {
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetch('/api/v1/legal-registry')
      .then(res => res.json())
      .then(data => setDocuments(data.documents))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800">
      <h2 className="text-xl font-black uppercase italic tracking-tighter mb-6">Legal Document & Entity Registry</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-500 uppercase bg-slate-950">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Document Name</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Entity</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((d: any) => (
              <tr key={d.id} className="bg-slate-900 border-b border-slate-800">
                <td className="px-6 py-4 font-mono text-indigo-400">{d.id}</td>
                <td className="px-6 py-4 font-bold text-white">{d.name}</td>
                <td className="px-6 py-4">{d.type}</td>
                <td className="px-6 py-4">{d.entity}</td>
                <td className="px-6 py-4 font-mono">{d.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
