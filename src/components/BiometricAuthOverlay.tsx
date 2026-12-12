
import React, { useState } from 'react';
import { Fingerprint, Lock, X } from 'lucide-react';
import { webAuthn } from '../utils/webAuthn';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

const BiometricAuthOverlay: React.FC<Props> = ({ onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);

  const logAttempt = async (status: 'SUCCESS' | 'FAILURE') => {
    try {
        await addDoc(collection(db, 'biometric_audit_logs'), {
            timestamp: new Date().toISOString(),
            action: 'Vault Action Authorization',
            status,
            deviceInfo: navigator.userAgent,
            userId: 'current-user-id' // Should come from Auth context
        });
    } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, 'biometric_audit_logs');
    }
  }

  const handleAuth = async () => {
    setLoading(true);
    try {
      if (!webAuthn.isSupported()) {
        alert('WebAuthn not supported');
        await logAttempt('FAILURE');
        return;
      }
      await webAuthn.authenticate();
      await logAttempt('SUCCESS');
      onSuccess();
    } catch (e) {
      console.error('Biometric auth failed', e);
      await logAttempt('FAILURE');
      alert('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-black uppercase tracking-widest text-slate-900">Biometric Verification</h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-900"><X size={20}/></button>
        </div>
        <div className="flex flex-col items-center gap-4 text-center">
            <div className="p-4 bg-indigo-100 rounded-full text-indigo-600">
                <Fingerprint size={48} />
            </div>
            <p className="text-sm text-slate-600 font-bold">Please verify your identity to proceed with this high-value vault action.</p>
        </div>
        <button 
          onClick={handleAuth}
          disabled={loading}
          className="w-full py-4 bg-slate-900 text-white font-black uppercase rounded-2xl shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
        >
          {loading ? 'Verifying...' : 'Authorize Action'}
        </button>
      </div>
    </div>
  );
};

export default BiometricAuthOverlay;
