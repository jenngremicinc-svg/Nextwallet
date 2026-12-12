import React, { useState } from 'react';
import { getAuth } from 'firebase/auth';
import { ShieldAlert, Trash2, CheckCircle2, Loader2, Mail } from 'lucide-react';

export const AccountDeletionPage: React.FC = () => {
  const [confirmText, setConfirmText] = useState('');
  const [emailFallback, setEmailFallback] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  let currentUser = null;
  try {
    currentUser = getAuth().currentUser;
  } catch {
    currentUser = null;
  }

  const handleInstantAuthenticatedDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || confirmText !== 'DELETE') return;

    setLoading(true);
    setErrorMessage(null);
    setResultMessage(null);

    try {
      const idToken = await currentUser.getIdToken(true);
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Account deletion failed');

      await getAuth().signOut();
      setResultMessage(data.message);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnauthenticatedRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setResultMessage(null);

    try {
      const res = await fetch('/api/account/delete-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailFallback, reason }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit request');

      setResultMessage(`${data.message} (Reference ID: ${data.ticketId})`);
      setEmailFallback('');
      setReason('');
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 text-rose-500" />
          <div>
            <h1 className="text-2xl font-bold text-white">Sentinel Trust Account & Data Deletion</h1>
            <p className="text-sm text-slate-400">Google Play & Institutional Privacy Compliance Portal</p>
          </div>
        </div>

        <div className="mb-6 space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
          <p className="font-semibold text-white">What happens when you delete your account:</p>
          <ul className="list-disc space-y-1 pl-5 text-slate-400">
            <li>Your <strong>Google Workspace OAuth tokens</strong> are immediately revoked and erased.</li>
            <li>Your provisioned <strong>Google Wallet</strong> and <strong>Samsung Wallet</strong> pass references are unlinked.</li>
            <li>Your user profile and authentication credentials are permanently deleted.</li>
            <li><em>Note:</em> Regulated double-entry settlement audit logs required by financial law are retained in anonymized cold archive for 7 years.</li>
          </ul>
        </div>

        {resultMessage && (
          <div className="mb-6 flex items-start gap-2 rounded-xl border border-emerald-800 bg-emerald-950/50 p-4 text-sm text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <span>{resultMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-800 bg-rose-950/50 p-4 text-sm text-rose-300">
            {errorMessage}
          </div>
        )}

        {currentUser ? (
          <form onSubmit={handleInstantAuthenticatedDelete} className="space-y-4">
            <p className="text-sm text-slate-300">
              Signed in as <span className="font-mono text-white">{currentUser.email}</span>. Type{' '}
              <span className="font-mono font-bold text-rose-400">DELETE</span> below to permanently erase your account now.
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE to confirm"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-rose-500 focus:outline-none"
              required
            />
            <button
              type="submit"
              disabled={loading || confirmText !== 'DELETE'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Permanently Delete Account & Revoke Tokens
            </button>
          </form>
        ) : (
          <form onSubmit={handleUnauthenticatedRequest} className="space-y-4">
            <p className="text-sm text-slate-300">
              Not currently signed in? Submit your registered email address below to initiate verified account and data deletion.
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Account Email Address</label>
              <input
                type="email"
                value={emailFallback}
                onChange={(e) => setEmailFallback(e.target.value)}
                placeholder="name@institution.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Reason (Optional)</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Optional feedback or compliance reference..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !emailFallback}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              Submit Verified Deletion Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
