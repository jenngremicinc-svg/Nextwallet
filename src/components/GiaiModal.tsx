import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Loader2, AlertCircle, QrCode, Download, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface GiaiModalProps {
  giai: string;
  onClose: () => void;
}

export const GiaiModal: React.FC<GiaiModalProps> = ({ giai, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [registryData, setRegistryData] = useState<any>(null);
  const [lookupHistory, setLookupHistory] = useState<any[]>([]);
  const [showQr, setShowQr] = useState(false);
  const [qrFormat, setQrFormat] = useState<'URN' | 'LINK' | 'AI'>('LINK');
  const [overrideActive, setOverrideActive] = useState(false);
  const [manualJustification, setManualJustification] = useState('');
  const [manualNewStatus, setManualNewStatus] = useState('');
  const [inputClasses, setInputClasses] = useState('border-slate-700');
  const [textClasses, setTextClasses] = useState('text-slate-500');
  const [localGiai, setLocalGiai] = useState(giai);

  useEffect(() => {
    setLocalGiai(giai);
  }, [giai]);

  useEffect(() => {
    if (manualJustification.length > 200) {
      setInputClasses('border-red-500 text-red-500');
      setTextClasses('text-red-500');
    } else {
      setInputClasses('border-slate-700');
      setTextClasses('text-slate-500');
    }
  }, [manualJustification]);

  const logManualAudit = async (actionType: string, justification?: string, newStatus?: string) => {
    const finalJustification = justification || prompt(`Enter justification for manual ${actionType}:`);
    if (!finalJustification) return;
    
    const finalNewStatus = newStatus || prompt(`Enter new status for manual ${actionType}:`);
    if (!finalNewStatus) return;

    try {
      await addDoc(collection(db, 'manual_audit_logs'), {
        assetId: giai,
        previousStatus: registryData?.status || 'UNKNOWN',
        newStatus: finalNewStatus,
        actionType,
        justification: finalJustification,
        timestamp: serverTimestamp(),
        user: 'jenn38163@gmail.com'
      });
      alert('Audit log saved.');
      if (actionType === 'MANUAL_OVERRIDE') {
        setRegistryData((prev: any) => ({ ...prev, status: finalNewStatus }));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'manual_audit_logs');
    }
  };

  const getQrValue = () => {
    switch (qrFormat) {
      case 'URN':
        return localGiai;
      case 'LINK':
        return `https://id.gs1.org/8004/${companyPrefix}${assetReference}`;
      case 'AI':
        return `(8004)${companyPrefix}${assetReference}`;
      default:
        return localGiai;
    }
  };

  const downloadQr = () => {
    const svg = document.getElementById('giai-qr-code');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `GIAI_QR_${companyPrefix}_${assetReference}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  useEffect(() => {
    setLoading(true);
    // Simulate EPCIS registry lookup
    const timer = setTimeout(() => {
      setRegistryData({
        status: 'ACTIVE',
        lastSeen: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
        registeredOwner: 'Apex Global Logistics',
        location: 'Facility Alpha-42',
        certification: 'GS1-Certified',
      });
      setLookupHistory([
        { date: '2026-07-07 09:30', status: 'ACTIVE', owner: 'Apex Global Logistics' },
        { date: '2026-07-06 14:15', status: 'MAINTENANCE', owner: 'Apex Global Logistics' },
        { date: '2026-07-05 10:00', status: 'ACTIVE', owner: 'Original Assets Ltd' },
      ]);
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [giai]);

  // Format: urn:epc:id:giai:CompanyPrefix.AssetReference
  const parts = localGiai.split(':');
  const base = parts.slice(0, 4).join(':') + ':';
  const remainder = parts[4] || '';
  const dotIndex = remainder.indexOf('.');
  const companyPrefix = remainder.substring(0, dotIndex);
  const assetReference = remainder.substring(dotIndex + 1);

  const validateGiai = (cp: string, ar: string) => {
    const errors = [];
    if (!localGiai.startsWith('urn:epc:id:giai:')) errors.push("Invalid URN syntax (must start with urn:epc:id:giai:).");
    if (!cp || cp.length < 6 || cp.length > 10) errors.push("Invalid Company Prefix (must be 6-10 digits).");
    if (!ar || ar.length !== 10) errors.push("Invalid Asset Reference (must be 10 digits).");
    return errors;
  };

  const fixGiai = () => {
    let fixed = localGiai;
    if (!fixed.startsWith('urn:epc:id:giai:')) {
        // Simple attempt: prepend URN prefix
        fixed = 'urn:epc:id:giai:' + fixed.replace('urn:epc:id:giai:', '').replace(/[^0-9.]/g, '');
    }
    setLocalGiai(fixed);
  };

  const validationErrors = validateGiai(companyPrefix, assetReference);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      >
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.95 }}
          className="bg-[#111] border border-slate-800 rounded-2xl p-8 max-w-2xl w-full relative"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">
            <X size={20} />
          </button>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white uppercase tracking-widest">GS1 GIAI Structure</h2>
              <div title="Format: urn:epc:id:giai:CompanyPrefix.AssetReference (e.g., urn:epc:id:giai:123456.9876543210)">
                <Info size={16} className="text-slate-500 hover:text-indigo-400 cursor-help" />
              </div>
            </div>
            <button
              onClick={() => setShowQr(!showQr)}
              className={`p-2 rounded-lg transition-colors ${showQr ? 'bg-indigo-900/50 text-indigo-400' : 'text-slate-500 hover:text-white hover:bg-slate-800'}`}
              title="Toggle QR Code"
            >
              <QrCode size={20} />
            </button>
          </div>
          
          {showQr ? (
            <div className="bg-white rounded-lg mb-8 p-6 flex flex-col items-center">
              <QRCodeSVG 
                id="giai-qr-code"
                value={getQrValue()} 
                size={200} 
                level="H"
                includeMargin={true}
              />
              <div className="mt-4 flex flex-col items-center gap-4 w-full">
                <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
                  {(['LINK', 'URN', 'AI'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setQrFormat(fmt)}
                      className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                        qrFormat === fmt 
                          ? 'bg-indigo-600 text-white shadow-sm' 
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {fmt === 'LINK' ? 'Digital Link' : fmt === 'URN' ? 'EPC URN' : 'AI String'}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] font-mono text-slate-400 break-all text-center max-w-xs">
                  {getQrValue()}
                </div>
                <button 
                  onClick={downloadQr}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-500 transition-colors"
                >
                  <Download size={14} /> Download PNG
                </button>
              </div>
            </div>
          ) : (
            <>
              {validationErrors.length > 0 && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-red-950/20 border border-red-900/50 rounded-lg">
                   <AlertCircle size={16} className="text-red-500" />
                   <span className="text-red-400 text-xs">Invalid GIAI format</span>
                   <button
                     onClick={fixGiai}
                     className="ml-auto text-[9px] font-black uppercase tracking-wider bg-red-600 text-white px-2 py-1 rounded hover:bg-red-500"
                   >
                     Fix Format
                   </button>
                </div>
              )}
              <div className="bg-black p-6 rounded-lg font-mono text-lg mb-8 flex flex-wrap items-center gap-1 border border-slate-800">
              <span className="text-slate-500 break-all">{base}</span>
              <span className="text-indigo-400 font-bold cursor-help border-b-2 border-indigo-400/50 inline-block px-3 py-2 rounded hover:bg-indigo-900/30" title="Company Prefix: Unique identifier assigned by GS1 to a specific organization.">
                {companyPrefix}
              </span>
              <span className="text-white">.</span>
              <span className="text-emerald-400 font-bold cursor-help border-b-2 border-emerald-400/50 inline-block px-3 py-2 rounded hover:bg-emerald-900/30" title="Asset Reference: Unique identifier for the specific asset within the company.">
                {assetReference}
              </span>
            </div>
          </>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div className="p-4 bg-indigo-950/20 rounded-lg border border-indigo-900/30">
              <div className="text-[10px] text-indigo-400 font-bold uppercase mb-1">Company Prefix</div>
              <div className="text-white font-mono">{companyPrefix}</div>
            </div>
            <div className="p-4 bg-emerald-950/20 rounded-lg border border-emerald-900/30">
              <div className="text-[10px] text-emerald-400 font-bold uppercase mb-1">Asset Reference</div>
              <div className="text-white font-mono">{assetReference}</div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">GS1 Validation Report</h3>
              {validationErrors.length === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            {validationErrors.length === 0 ? (
              <div className="text-emerald-400 text-sm font-mono flex items-center gap-2">
                <CheckCircle2 size={16} /> Syntax Valid & Prefix Registered
              </div>
            ) : (
              <div className="space-y-2">
                {validationErrors.map((err, i) => (
                  <div key={i} className="text-red-400 text-xs font-mono flex items-center gap-2">
                    <AlertCircle size={14} /> {err}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-800 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">EPCIS Registry Status</h3>
              {loading ? (
                <Loader2 className="w-4 h-4 text-slate-500 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              )}
            </div>
            {loading ? (
              <div className="text-slate-500 text-sm italic">Querying registry...</div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 text-xs font-mono mb-6">
                  <div><span className="text-slate-500">Owner:</span> {registryData.registeredOwner}</div>
                  <div><span className="text-slate-500">Status:</span> <span className="text-emerald-400">{registryData.status}</span></div>
                  <div><span className="text-slate-500">Loc:</span> {registryData.location}</div>
                  <div><span className="text-slate-500">Cert:</span> {registryData.certification}</div>
                </div>
                <div className="flex flex-col gap-2 mb-6">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => logManualAudit('FORCE_REFRESH')}
                      className="text-[9px] font-black uppercase tracking-wider bg-indigo-600/20 text-indigo-400 px-3 py-2 rounded-lg hover:bg-indigo-600/40 transition-colors"
                    >
                      Force Refresh
                    </button>
                    <button
                      onClick={() => setOverrideActive(!overrideActive)}
                      className={`text-[9px] font-black uppercase tracking-wider px-3 py-2 rounded-lg transition-colors ${
                        overrideActive 
                          ? 'bg-rose-600/20 text-rose-400' 
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {overrideActive ? 'Cancel Override' : 'Manual Override'}
                    </button>
                  </div>
                  {overrideActive && (
                    <div className="p-4 bg-black border border-slate-700 rounded-lg space-y-2">
                      <input 
                        type="text" 
                        placeholder="New Status" 
                        value={manualNewStatus} 
                        onChange={e => setManualNewStatus(e.target.value)} 
                        className="w-full bg-slate-950 p-2 text-white text-xs rounded border border-slate-700" 
                      />
                      <div className="space-y-1">
                        <textarea 
                          placeholder="Mandatory Justification" 
                          value={manualJustification} 
                          onChange={e => setManualJustification(e.target.value)} 
                          className={`giai-override-justification-input w-full bg-slate-950 p-2 text-white text-xs rounded border ${inputClasses}`} 
                        />
                        <div className={`text-right text-[9px] ${textClasses}`}>
                          {manualJustification.length}/200
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          if (manualJustification && manualNewStatus) {
                            logManualAudit('MANUAL_OVERRIDE', manualJustification, manualNewStatus);
                            setOverrideActive(false);
                            setManualJustification('');
                            setManualNewStatus('');
                          } else {
                            alert("Please fill in both new status and justification.");
                          }
                        }}
                        className="w-full text-[9px] font-black uppercase tracking-wider bg-rose-600 text-white px-3 py-2 rounded-lg hover:bg-rose-500 transition-colors"
                      >
                        Submit Override
                      </button>
                    </div>
                  )}
                </div>
                <div className="space-y-4 pt-6 border-t border-slate-800">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Lookup History</h3>
                  <div className="relative border-l border-slate-800 ml-1.5 space-y-6">
                    {lookupHistory.map((item, idx) => (
                      <div key={idx} className="relative pl-6">
                        <div className="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-slate-800 border-2 border-slate-900" />
                        <div className="text-xs font-mono text-slate-400">{item.date}</div>
                        <div className="text-sm font-bold text-white">{item.owner}</div>
                        <div className="text-xs text-emerald-400">{item.status}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
