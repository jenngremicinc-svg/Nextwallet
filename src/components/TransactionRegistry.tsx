import React, { useState, useRef } from 'react';
import { FileText, Download, ShieldCheck, User, Search, Filter, MoreVertical, Plus, UploadCloud, Trash2, X, Building } from 'lucide-react';
import { CAF_AGENT_ID } from '../liveData';

interface Document {
  id: string;
  type: string;
  status: 'Verified' | 'Active' | 'Pending' | 'Updated';
  date: string;
  size: string;
}

const InputGroup: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  isSelect?: boolean;
  options?: string[];
  icon: React.ReactNode;
}> = ({ label, value, onChange, isSelect, options, icon }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{label}</label>
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">{icon}</div>
      {isSelect ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
        >
          {options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      )}
    </div>
  </div>
);

const UploadModal: React.FC<{
  onClose: () => void;
  onUpload: (file: File, type: string, jurisdiction: string) => void;
}> = ({ onClose, onUpload }) => {
    const [file, setFile] = useState<File | null>(null);
    const [docType, setDocType] = useState('UCC-1 Financing Statement');
    const [jurisdiction, setJurisdiction] = useState('Nevada');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUploadClick = () => {
        if (file) {
            onUpload(file, docType, jurisdiction);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
            <div className="bg-white rounded-[3rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                            <UploadCloud size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Upload Fiduciary Document</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Anchor to Forensic Ledger</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X size={20} /></button>
                </div>
                <div className="p-8 space-y-6">
                    <div>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all"
                        >
                            {file ? (
                                <div className="text-indigo-600 font-bold">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</div>
                            ) : (
                                <>
                                    <UploadCloud className="mx-auto text-slate-300" size={40} />
                                    <p className="mt-2 text-sm font-bold text-slate-500">Click to browse or drag & drop</p>
                                    <p className="text-xs text-slate-400">PDF, DOCX, PNG, JPG up to 25MB</p>
                                </>
                            )}
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                        <InputGroup label="Document Type" value={docType} onChange={setDocType} isSelect options={['UCC-1 Financing Statement', 'UCC-3 Amendment', 'Letter of Authorization (LOA)', 'Commercial Invoice', 'Trust Ledger', 'Affidavit']} icon={<FileText size={16} />} />
                        <InputGroup label="Jurisdiction" value={jurisdiction} onChange={setJurisdiction} isSelect options={['Nevada', 'Delaware']} icon={<Building size={16} />} />
                    </div>

                    <div className="pt-4">
                        <button 
                            onClick={handleUploadClick}
                            disabled={!file}
                            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed"
                        >
                            <ShieldCheck size={16} /> Upload & Anchor Document
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

import { downloadFile } from '../lib/download';

const TransactionRegistry: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([
    { id: 'DOC-001', type: 'UCC-1 Financing Statement', status: 'Verified', date: '2025-01-20', size: '2.4 MB' },
    { id: 'DOC-002', type: 'Letter of Authorization (LOA)', status: 'Active', date: '2025-01-20', size: '1.1 MB' },
    { id: 'DOC-003', type: 'UCC-3 Amendment', status: 'Pending', date: '2025-01-21', size: '1.8 MB' },
    { id: 'DOC-004', type: 'Commercial Invoice #882', status: 'Verified', date: '2025-01-22', size: '840 KB' },
    { id: 'DOC-005', type: 'Consolidated Trust Ledger', status: 'Updated', date: '2025-01-23', size: '12.5 MB' }
  ]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const handleDownload = (doc: Document) => {
    const content = `
DOCUMENT AUDIT EXPORT
=====================
ID: ${doc.id}
TYPE: ${doc.type}
STATUS: ${doc.status}
DATE: ${doc.date}
SIZE: ${doc.size}
    `.trim();
    downloadFile(content, `${doc.id}-manifest.txt`);
  };

  const handleUpload = (file: File, type: string, jurisdiction: string) => {
    const newDoc: Document = {
      id: `DOC-${Math.floor(Math.random() * 900) + 100}`,
      type: `${type} (${jurisdiction})`,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
    };
    setDocuments(prev => [newDoc, ...prev]);
    setIsUploadModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setDocuments(docs => docs.filter(doc => doc.id !== id));
  };


  return (
    <div className="space-y-6 pb-20">
      {isUploadModalOpen && <UploadModal onClose={() => setIsUploadModalOpen(false)} onUpload={handleUpload} />}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Quantum Trust Document Hub</h2>
          <p className="text-slate-500">Regulatory repository for UCC filings, Invoices, and Affidavits.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorized Agent:</span>
          <span className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-black uppercase border border-indigo-100">
            ID: {CAF_AGENT_ID}
          </span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4 flex-1 max-w-lg">
             <div className="relative w-full">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
               <input type="text" placeholder="Search Document Registry..." className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-amber-500" />
             </div>
             <button className="p-2 border border-slate-200 rounded-xl hover:bg-white transition-colors text-slate-500">
               <Filter size={18} />
             </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/80 border-b border-slate-100">
                <th className="py-5 px-8">Document Name</th>
                <th className="py-5 px-8">Filing ID</th>
                <th className="py-5 px-8">Audit Status</th>
                <th className="py-5 px-8">Execution Date</th>
                <th className="py-5 px-8">Size</th>
                <th className="py-5 px-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {documents.map(doc => (
                <tr key={doc.id} className="text-sm hover:bg-slate-50 transition-colors group">
                  <td className="py-6 px-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                        <FileText size={20} />
                      </div>
                      <span className="font-bold text-slate-900">{doc.type}</span>
                    </div>
                  </td>
                  <td className="py-6 px-8">
                    <span className="text-xs font-mono font-bold text-slate-500">{doc.id}</span>
                  </td>
                  <td className="py-6 px-8">
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter w-fit ${
                      doc.status === 'Verified' || doc.status === 'Active' || doc.status === 'Updated' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      <ShieldCheck size={12} /> {doc.status}
                    </span>
                  </td>
                  <td className="py-6 px-8 text-slate-500 font-medium">
                    {doc.date}
                  </td>
                  <td className="py-6 px-8 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    {doc.size}
                  </td>
                  <td className="py-6 px-8 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleDownload(doc)}
                        className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-xl transition-colors"
                      >
                        <Download size={18} />
                      </button>
                       <button onClick={() => handleDelete(doc.id)} className="p-2 hover:bg-rose-50 text-rose-600 rounded-xl transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-8 bg-slate-900 text-white rounded-[2rem] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">Legal Compliance Verified</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Every document in the registry is anchored to the CAF Agent ID: {CAF_AGENT_ID} and the JENNIFER -MARIE GARCIA REMIC INC S-Corp entity. Filings follow UCC Article 9 guidelines and institutional fintech transparency standards.
            </p>
          </div>
          <button onClick={() => setIsUploadModalOpen(true)} className="px-8 py-4 bg-amber-500 text-slate-900 font-black uppercase tracking-widest rounded-2xl hover:bg-amber-400 transition-all flex items-center gap-2">
            Upload New Document <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionRegistry;
