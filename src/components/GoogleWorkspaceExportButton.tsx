import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, HardDriveUpload, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';

export interface LedgerExportRow {
  id?: string;
  timestamp: string;
  account: string;
  reference: string;
  debit: number;
  credit: number;
}

interface GoogleWorkspaceExportButtonProps {
  userId: string;
  ledgerTitle: string;
  entries: LedgerExportRow[];
}

export const GoogleWorkspaceExportButton: React.FC<GoogleWorkspaceExportButtonProps> = ({
  userId,
  ledgerTitle,
  entries,
}) => {
  const [connected, setConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/workspace/google/status?userId=${encodeURIComponent(userId)}`)
      .then((res) => res.json())
      .then((data) => setConnected(Boolean(data.connected)))
      .catch(() => setConnected(false));
  }, [userId]);

  const handleConnectGoogle = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/workspace/google/auth-url?userId=${encodeURIComponent(userId)}`);
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setStatusMessage(data.error || 'OAuth URL unavailable');
        setLoading(false);
      }
    } catch (err: any) {
      setStatusMessage(`Connection error: ${err.message}`);
      setLoading(false);
    }
  };

  const handleExportToSheets = async () => {
    setLoading(true);
    setStatusMessage(null);
    setExportedUrl(null);

    try {
      const res = await fetch('/api/workspace/google/export-ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ledgerTitle,
          entries,
        }),
      });

      const data = await res.json();
      if (res.status === 401 && data.needsAuth) {
        setConnected(false);
        setStatusMessage('Session expired. Please reconnect Google Workspace.');
        return;
      }

      if (!res.ok) throw new Error(data.error || 'Failed to export to Google Sheets');

      setExportedUrl(data.spreadsheetUrl);
      setStatusMessage('Exported to Google Sheets');
    } catch (err: any) {
      setStatusMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleArchiveToDrive = async () => {
    setLoading(true);
    setStatusMessage(null);
    setExportedUrl(null);

    try {
      const res = await fetch('/api/workspace/google/archive-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          fileName: `${ledgerTitle.replace(/\s+/g, '_')}_${Date.now()}.json`,
          mimeType: 'application/json',
          content: {
            exportedAt: new Date().toISOString(),
            ledgerTitle,
            rowCount: entries.length,
            entries,
          },
        }),
      });

      const data = await res.json();
      if (res.status === 401 && data.needsAuth) {
        setConnected(false);
        setStatusMessage('Session expired. Please reconnect Google Workspace.');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Drive archive failed');

      setExportedUrl(data.webViewLink);
      setStatusMessage('Audit JSON archived to Google Drive');
    } catch (err: any) {
      setStatusMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!connected ? (
        <button
          onClick={handleConnectGoogle}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 text-emerald-400" />}
          Connect Google Workspace
        </button>
      ) : (
        <>
          <button
            onClick={handleExportToSheets}
            disabled={loading || entries.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
            Export to Google Sheets ({entries.length})
          </button>

          <button
            onClick={handleArchiveToDrive}
            disabled={loading || entries.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            <HardDriveUpload className="h-4 w-4 text-sky-400" />
            Archive to Drive
          </button>
        </>
      )}

      {statusMessage && (
        <span className="inline-flex items-center gap-1 text-xs text-slate-300">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          {statusMessage}
        </span>
      )}

      {exportedUrl && (
        <a
          href={exportedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:underline"
        >
          Open in Workspace <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
};
