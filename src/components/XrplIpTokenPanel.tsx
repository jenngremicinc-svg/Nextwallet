import React, { useEffect, useMemo, useState } from 'react';
import {
  WalletManager,
  XamanAdapter,
  CrossmarkAdapter,
  GemWalletAdapter,
} from '@xrpl-commons/xrpl-connect';
import { Client } from 'xrpl';
import {
  ShieldCheck,
  Coins,
  Camera,
  Send,
  AlertTriangle,
  Wallet,
  Lock,
  CheckCircle2,
  RefreshCw,
  FileCode,
  LogOut,
} from 'lucide-react';
import { sentinelApi } from '../lib/api';

const RLUSD_HEX = '524C555344000000000000000000000000000000';
const DEFAULT_RLUSD_ISSUERS = {
  mainnet: 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De',
  testnet: 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV',
};
const WS_ENDPOINTS = {
  mainnet: 'wss://xrplcluster.com',
  testnet: 'wss://s.altnet.rippletest.net:51233',
};

export interface XrplIpTokenPanelProps {
  defaultNetwork?: 'testnet' | 'mainnet';
  initialIssuanceId?: string;
  initialIssuerAddress?: string;
  initialPubKeyHex?: string;
}

interface SnapshotHolderRow {
  account: string;
  units: string;
  shareRatio: number;
  locked: boolean;
}

export default function XrplIpTokenPanel({
  defaultNetwork = 'testnet',
  initialIssuanceId = '',
  initialIssuerAddress = '',
  initialPubKeyHex = '',
}: XrplIpTokenPanelProps) {
  const [network, setNetwork] = useState<'testnet' | 'mainnet'>(defaultNetwork);
  const [kmsStatus, setKmsStatus] = useState<{
    kmsConfigured: boolean;
    defaultIssuerAddress: string | null;
    defaultPubKeyConfigured: boolean;
    rlusdIssuers: { mainnet: string; testnet: string };
  } | null>(null);

  // Wallet connect state
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [walletFunded, setWalletFunded] = useState<boolean | null>(null);
  const [hasRlusdTrustLine, setHasRlusdTrustLine] = useState<boolean | null>(null);
  const [walletBusy, setWalletBusy] = useState(false);

  // Issuer / MPT params
  const [issuerAddress, setIssuerAddress] = useState(initialIssuerAddress);
  const [pubKeyHex, setPubKeyHex] = useState(initialPubKeyHex);
  const [mptIssuanceId, setMptIssuanceId] = useState(initialIssuanceId);

  // Issuance form
  const [ipName, setIpName] = useState('Sentinel IP Royalty Series A');
  const [ipTicker, setIpTicker] = useState('IPRS');
  const [legalDocText, setLegalDocText] = useState('');
  const [maxAmount, setMaxAmount] = useState('1000000');
  const [assetScale, setAssetScale] = useState('2');

  // Holder governance / Auth / Clawback
  const [targetHolder, setTargetHolder] = useState('');
  const [clawbackAmount, setClawbackAmount] = useState('100');
  const [clawbackReason, setClawbackReason] = useState('Compliance revocation / court order');

  // Snapshot & Royalty Payout
  const [snapshotLedgerIndex, setSnapshotLedgerIndex] = useState<string | number | null>(null);
  const [snapshotTotalUnits, setSnapshotTotalUnits] = useState<string>('0');
  const [holders, setHolders] = useState<SnapshotHolderRow[]>([]);
  const [rlusdTotal, setRlusdTotal] = useState('1000');
  const [distributionId, setDistributionId] = useState('ROYALTY-2026-Q4');
  const [payoutResults, setPayoutResults] = useState<Array<Record<string, any>>>([]);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusLog, setStatusLog] = useState<string>('Ready. Connect wallet or execute KMS-signed XRPL issuer operation.');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const walletManager = useMemo(() => {
    const xamanKey = (import.meta as any)?.env?.VITE_XAMAN_API_KEY || '';
    const adapters: any[] = [new CrossmarkAdapter(), new GemWalletAdapter()];
    if (xamanKey) {
      adapters.unshift(new XamanAdapter({ apiKey: xamanKey }));
    }
    return new WalletManager({
      adapters,
      network,
    });
  }, [network]);

  useEffect(() => {
    sentinelApi
      .getXrplStatus()
      .then((res) => {
        if (res?.ok) {
          setKmsStatus(res);
          if (!issuerAddress && res.defaultIssuerAddress) {
            setIssuerAddress(res.defaultIssuerAddress);
          }
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const onConnect = (acc: { address?: string }) => {
      if (acc?.address) {
        setConnectedAddress(acc.address);
        setTargetHolder((prev) => prev || acc.address!);
        void inspectWalletReadiness(acc.address);
      }
    };
    const onDisconnect = () => {
      setConnectedAddress(null);
      setWalletFunded(null);
      setHasRlusdTrustLine(null);
    };

    walletManager.on('connect', onConnect as any);
    walletManager.on('disconnect', onDisconnect as any);
    return () => {
      try {
        (walletManager as any).off?.('connect', onConnect);
        (walletManager as any).off?.('disconnect', onDisconnect);
      } catch {
        // Ignore cleanup mismatch across adapter versions
      }
    };
  }, [walletManager, network]);

  const activeRlusdIssuer =
    kmsStatus?.rlusdIssuers?.[network] || DEFAULT_RLUSD_ISSUERS[network];

  const inspectWalletReadiness = async (address: string) => {
    setWalletBusy(true);
    setErrorBanner(null);
    const client = new Client(WS_ENDPOINTS[network]);
    try {
      await client.connect();
      try {
        await client.request({
          command: 'account_info',
          account: address,
          ledger_index: 'validated',
        });
        setWalletFunded(true);
      } catch {
        setWalletFunded(false);
        setHasRlusdTrustLine(false);
        setStatusLog(`Wallet ${address} is unfunded on ${network}. Requires >= 1.2 XRP reserve.`);
        return;
      }

      const linesResp = await client.request({
        command: 'account_lines',
        account: address,
        peer: activeRlusdIssuer,
        ledger_index: 'validated',
      });
      const enabled = (linesResp.result.lines || []).some(
        (line: any) => line.currency === RLUSD_HEX
      );
      setHasRlusdTrustLine(enabled);
      setStatusLog(
        enabled
          ? `Connected ${address} — funded & RLUSD trust line active.`
          : `Connected ${address} — RLUSD trust line missing (enable before payout).`
      );
    } catch (err: any) {
      setErrorBanner(err?.message || 'Failed to inspect wallet readiness on XRPL');
    } finally {
      if (client.isConnected()) {
        await client.disconnect().catch(() => undefined);
      }
      setWalletBusy(false);
    }
  };

  const handleConnectWallet = async (adapterId: 'xaman' | 'crossmark' | 'gemwallet') => {
    setErrorBanner(null);
    setWalletBusy(true);
    try {
      await walletManager.connect(adapterId);
    } catch (err: any) {
      setErrorBanner(err?.message || `Failed to connect ${adapterId}`);
    } finally {
      setWalletBusy(false);
    }
  };

  const handleDisconnectWallet = async () => {
    try {
      await walletManager.disconnect();
    } catch {
      setConnectedAddress(null);
    }
  };

  const handleInvestorOptIn = async () => {
    if (!connectedAddress || !mptIssuanceId.trim()) {
      setErrorBanner('Connect an XRPL wallet and enter an MPTokenIssuanceID first.');
      return;
    }
    setWalletBusy(true);
    setErrorBanner(null);
    try {
      setStatusLog('Requesting MPTokenAuthorize opt-in signature in connected wallet...');
      const result: any = await walletManager.signAndSubmit({
        TransactionType: 'MPTokenAuthorize',
        Account: connectedAddress,
        MPTokenIssuanceID: mptIssuanceId.trim().toUpperCase(),
      } as any);
      setStatusLog(`Investor MPTokenAuthorize submitted (${result?.hash || 'pending ledger confirmation'}).`);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Investor MPTokenAuthorize signature rejected or failed');
    } finally {
      setWalletBusy(false);
    }
  };

  const handleEnableRlusdTrustLine = async () => {
    if (!connectedAddress) return;
    setWalletBusy(true);
    setErrorBanner(null);
    try {
      setStatusLog('Requesting RLUSD TrustSet signature in connected wallet...');
      const result: any = await walletManager.signAndSubmit({
        TransactionType: 'TrustSet',
        Account: connectedAddress,
        LimitAmount: {
          currency: RLUSD_HEX,
          issuer: activeRlusdIssuer,
          value: '10000000',
        },
      } as any);
      setHasRlusdTrustLine(true);
      setStatusLog(`RLUSD TrustSet submitted (${result?.hash || 'ok'}).`);
    } catch (err: any) {
      setErrorBanner(err?.message || 'RLUSD TrustSet failed');
    } finally {
      setWalletBusy(false);
    }
  };

  const handleIssueIpMpt = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setBusyAction('issue');
    try {
      const res = await sentinelApi.issueXrplIpMpt({
        network,
        issuer: issuerAddress.trim() || undefined,
        pubKeyHex: pubKeyHex.trim() || undefined,
        name: ipName.trim(),
        ticker: ipTicker.trim(),
        legalDocText: legalDocText.trim(),
        maxAmount: maxAmount.trim(),
        assetScale: Number(assetScale),
      });
      if (!res.ok) throw new Error(res.error || 'XRPL IP issuance failed');
      if (res.mptIssuanceId) setMptIssuanceId(res.mptIssuanceId);
      setStatusLog(
        `Issued IP MPT ${res.mptIssuanceId || ''} | SHA-256 ${res.legalDocSha256?.slice(0, 14)}... | Tx ${res.txHash}`
      );
    } catch (err: any) {
      setErrorBanner(err?.message || 'Failed to issue XRPL IP MPT');
    } finally {
      setBusyAction(null);
    }
  };

  const handleHolderAction = async (action: 'authorize' | 'unauthorize' | 'lock' | 'unlock') => {
    setErrorBanner(null);
    setBusyAction(action);
    try {
      const res = await sentinelApi.authorizeXrplHolder({
        network,
        issuer: issuerAddress.trim() || undefined,
        pubKeyHex: pubKeyHex.trim() || undefined,
        mptIssuanceId: mptIssuanceId.trim(),
        holder: targetHolder.trim() || undefined,
        action,
      });
      if (!res.ok) throw new Error(res.error || `XRPL ${action} failed`);
      setStatusLog(`Issuer ${action.toUpperCase()} confirmed in ledger ${res.ledgerIndex} | Tx ${res.txHash}`);
    } catch (err: any) {
      setErrorBanner(err?.message || `Failed to run ${action}`);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSnapshot = async () => {
    setErrorBanner(null);
    setBusyAction('snapshot');
    try {
      const res = await sentinelApi.snapshotXrplIpHolders({
        network,
        mptIssuanceId: mptIssuanceId.trim(),
        issuerAddress: issuerAddress.trim() || undefined,
        excludeLocked: true,
      });
      if (!res.ok) throw new Error(res.error || 'Cap-table snapshot failed');
      setSnapshotLedgerIndex(res.ledgerIndex);
      setSnapshotTotalUnits(res.totalUnits || '0');
      setHolders(res.holders || []);
      setStatusLog(
        `Snapshot captured at ledger #${res.ledgerIndex}: ${res.holderCount} unlocked holders (${res.totalUnits} total units).`
      );
    } catch (err: any) {
      setErrorBanner(err?.message || 'Snapshot failed');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePayoutRlusd = async () => {
    setErrorBanner(null);
    setBusyAction('payout');
    try {
      const res = await sentinelApi.payoutXrplRlusd({
        network,
        issuer: issuerAddress.trim() || undefined,
        pubKeyHex: pubKeyHex.trim() || undefined,
        mptIssuanceId: mptIssuanceId.trim(),
        rlusdTotal: Number(rlusdTotal),
        distributionId: distributionId.trim() || undefined,
      });
      if (!res.ok) throw new Error(res.error || 'RLUSD royalty payout failed');
      setPayoutResults(res.results || []);
      setStatusLog(
        `RLUSD Run ${res.distributionId}: distributed ${res.totalDistributed} RLUSD across ${res.distributedCount} holders (${res.skippedCount} skipped/accrued).`
      );
    } catch (err: any) {
      setErrorBanner(err?.message || 'RLUSD payout failed');
    } finally {
      setBusyAction(null);
    }
  };

  const handleClawback = async () => {
    setErrorBanner(null);
    setBusyAction('clawback');
    try {
      const res = await sentinelApi.clawbackXrplMpt({
        network,
        issuer: issuerAddress.trim() || undefined,
        pubKeyHex: pubKeyHex.trim() || undefined,
        mptIssuanceId: mptIssuanceId.trim(),
        holder: targetHolder.trim(),
        amount: clawbackAmount.trim(),
        reason: clawbackReason.trim(),
      });
      if (!res.ok) throw new Error(res.error || 'Clawback failed');
      setStatusLog(`Clawed back ${res.amount} units from ${res.holder} | Tx ${res.txHash}`);
    } catch (err: any) {
      setErrorBanner(err?.message || 'Clawback failed');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Status & Network Config Banner */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Coins size={18} className="text-indigo-400" />
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              XRPL IP Tokenization (XLS-33 MPT) & RLUSD Royalties
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                kmsStatus?.kmsConfigured
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              {kmsStatus?.kmsConfigured ? 'GCP KMS ACTIVE' : 'KMS KEY REQUIRED'}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            RLUSD Issuer ({network}): <span className="text-slate-200">{activeRlusdIssuer}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(['testnet', 'mainnet'] as const).map((net) => (
            <button
              key={net}
              onClick={() => setNetwork(net)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all ${
                network === net
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {net}
            </button>
          ))}
        </div>
      </div>

      {errorBanner && (
        <div className="bg-rose-500/10 border border-rose-500/40 text-rose-200 rounded-xl p-3.5 text-xs font-mono flex items-center gap-2">
          <AlertTriangle size={15} className="text-rose-400 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Status Log Bar */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl px-4 py-2.5 text-[11px] font-mono text-indigo-300 flex items-center justify-between gap-4">
        <span className="truncate">{statusLog}</span>
        {busyAction && <RefreshCw size={14} className="animate-spin text-indigo-400 shrink-0" />}
      </div>

      {/* Shared Issuer / MPT Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
            Issuer XRPL Address
          </label>
          <input
            value={issuerAddress}
            onChange={(e) => setIssuerAddress(e.target.value)}
            placeholder="rIssuer..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
            Ops Compressed PubKey (Hex)
          </label>
          <input
            value={pubKeyHex}
            onChange={(e) => setPubKeyHex(e.target.value)}
            placeholder="02/03 + 64 hex chars (from Cloud KMS)"
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
            MPToken Issuance ID (48 Hex)
          </label>
          <input
            value={mptIssuanceId}
            onChange={(e) => setMptIssuanceId(e.target.value)}
            placeholder="0000..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
          />
        </div>
      </div>

      {/* Investor Non-Custodial Wallet Portal (@xrpl-commons/xrpl-connect) */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wallet size={16} className="text-emerald-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-white">
              Investor Wallet Connect (Non-Custodial Opt-In & RLUSD Trust Line)
            </h4>
          </div>
          {connectedAddress && (
            <button
              onClick={handleDisconnectWallet}
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400 hover:text-white"
            >
              <LogOut size={12} /> Disconnect
            </button>
          )}
        </div>

        {!connectedAddress ? (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleConnectWallet('xaman')}
              disabled={walletBusy}
              className="px-3.5 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-xs font-bold text-indigo-200 disabled:opacity-50"
            >
              Connect Xaman
            </button>
            <button
              onClick={() => handleConnectWallet('crossmark')}
              disabled={walletBusy}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-50"
            >
              Connect Crossmark
            </button>
            <button
              onClick={() => handleConnectWallet('gemwallet')}
              disabled={walletBusy}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-50"
            >
              Connect GemWallet
            </button>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="space-y-1 text-xs font-mono">
              <div className="text-white font-bold">{connectedAddress}</div>
              <div className="flex items-center gap-3 text-[10px]">
                <span className={walletFunded ? 'text-emerald-400' : 'text-amber-400'}>
                  {walletFunded ? 'Account Activated' : 'Reserve Needed (>=1.2 XRP)'}
                </span>
                <span className={hasRlusdTrustLine ? 'text-emerald-400' : 'text-amber-400'}>
                  {hasRlusdTrustLine ? 'RLUSD Trust Line Active' : 'RLUSD Trust Line Missing'}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleInvestorOptIn}
                disabled={walletBusy || !mptIssuanceId.trim()}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold disabled:opacity-50"
              >
                Sign MPTokenAuthorize Opt-In
              </button>
              {hasRlusdTrustLine === false && (
                <button
                  onClick={handleEnableRlusdTrustLine}
                  disabled={walletBusy}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold disabled:opacity-50"
                >
                  Enable RLUSD Trust Line
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. IP MPT Issuance Form */}
        <form
          onSubmit={handleIssueIpMpt}
          className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2 mb-1">
            <FileCode size={16} className="text-indigo-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-white">
              1. Issue IP-Backed XLS-33 MPT
            </h4>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={ipName}
              onChange={(e) => setIpName(e.target.value)}
              placeholder="IP Offering Name"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
            />
            <input
              value={ipTicker}
              onChange={(e) => setIpTicker(e.target.value)}
              placeholder="Ticker (e.g. IPRS)"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
            />
            <input
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              placeholder="Max Units"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
            />
            <input
              value={assetScale}
              onChange={(e) => setAssetScale(e.target.value)}
              placeholder="Asset Scale (e.g. 2)"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
            />
          </div>
          <textarea
            value={legalDocText}
            onChange={(e) => setLegalDocText(e.target.value)}
            rows={3}
            placeholder="Paste executed IP assignment / license covenant text to anchor its SHA-256 hash inside MPTokenMetadata..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
            required
          />
          <button
            type="submit"
            disabled={busyAction !== null}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider disabled:opacity-50"
          >
            {busyAction === 'issue' ? 'Signing via Cloud KMS...' : 'Anchor Legal Hash & Issue MPT'}
          </button>
        </form>

        {/* 2. KYC Whitelist, Lock & Compliance Clawback */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={16} className="text-emerald-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-white">
              2. Holder Authorization, Lock & Clawback
            </h4>
          </div>
          <input
            value={targetHolder}
            onChange={(e) => setTargetHolder(e.target.value)}
            placeholder="Holder XRPL Address (rHolder...)"
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleHolderAction('authorize')}
              disabled={busyAction !== null || !targetHolder || !mptIssuanceId}
              className="py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold hover:bg-emerald-600/30 disabled:opacity-50"
            >
              Authorize
            </button>
            <button
              type="button"
              onClick={() => handleHolderAction('unauthorize')}
              disabled={busyAction !== null || !targetHolder || !mptIssuanceId}
              className="py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-bold hover:bg-slate-700 disabled:opacity-50"
            >
              Unauthorize
            </button>
            <button
              type="button"
              onClick={() => handleHolderAction('lock')}
              disabled={busyAction !== null || !mptIssuanceId}
              className="py-2 rounded-lg bg-amber-600/20 border border-amber-500/40 text-amber-300 text-[11px] font-bold hover:bg-amber-600/30 disabled:opacity-50 inline-flex items-center justify-center gap-1"
            >
              <Lock size={11} /> Lock
            </button>
            <button
              type="button"
              onClick={() => handleHolderAction('unlock')}
              disabled={busyAction !== null || !mptIssuanceId}
              className="py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-bold hover:bg-slate-700 disabled:opacity-50"
            >
              Unlock
            </button>
          </div>

          <div className="border-t border-slate-800 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={clawbackAmount}
              onChange={(e) => setClawbackAmount(e.target.value)}
              placeholder="Clawback Units"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
            />
            <input
              value={clawbackReason}
              onChange={(e) => setClawbackReason(e.target.value)}
              placeholder="Audit Reason"
              className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="button"
            onClick={handleClawback}
            disabled={busyAction !== null || !targetHolder || !mptIssuanceId}
            className="w-full py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-black uppercase tracking-wider disabled:opacity-50"
          >
            Execute Compliance Clawback
          </button>
        </div>
      </div>

      {/* 3. Cap-Table Snapshot & Pro-Rata RLUSD Royalty Batcher */}
      <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Camera size={16} className="text-indigo-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-white">
              3. Validated Cap-Table Snapshot & RLUSD Royalty Batch Payout
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={distributionId}
              onChange={(e) => setDistributionId(e.target.value)}
              placeholder="Distribution ID"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white w-36"
            />
            <input
              value={rlusdTotal}
              onChange={(e) => setRlusdTotal(e.target.value)}
              placeholder="RLUSD Pool"
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white w-28"
            />
            <button
              type="button"
              onClick={handleSnapshot}
              disabled={busyAction !== null || !mptIssuanceId}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold disabled:opacity-50"
            >
              Snapshot Ledger
            </button>
            <button
              type="button"
              onClick={handlePayoutRlusd}
              disabled={busyAction !== null || !mptIssuanceId}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send size={13} /> Distribute RLUSD
            </button>
          </div>
        </div>

        {snapshotLedgerIndex !== null && (
          <div className="text-[11px] font-mono text-slate-400">
            Validated Ledger: <span className="text-white">#{snapshotLedgerIndex}</span> | Total Unlocked Units:{' '}
            <span className="text-white">{snapshotTotalUnits}</span> | Eligible Holders:{' '}
            <span className="text-white">{holders.length}</span>
          </div>
        )}

        {holders.length > 0 && (
          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase">
                <tr>
                  <th className="p-2.5">Holder Account</th>
                  <th className="p-2.5 text-right">MPT Units</th>
                  <th className="p-2.5 text-right">Share %</th>
                  <th className="p-2.5 text-right">Est. RLUSD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {holders.map((h) => (
                  <tr key={h.account} className="text-slate-200">
                    <td className="p-2.5">{h.account}</td>
                    <td className="p-2.5 text-right">{h.units}</td>
                    <td className="p-2.5 text-right">{(h.shareRatio * 100).toFixed(4)}%</td>
                    <td className="p-2.5 text-right text-emerald-400">
                      {(Number(rlusdTotal || 0) * h.shareRatio).toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {payoutResults.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Latest Payout Execution Receipts
            </div>
            {payoutResults.map((r, idx) => (
              <div
                key={`${r.account}-${idx}`}
                className="flex items-center justify-between text-[11px] font-mono bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2"
              >
                <span className="text-slate-200">{r.account}</span>
                <span className="text-slate-400">
                  {r.value || r.unclaimedRlusd || '0'} RLUSD
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    r.status === 'tesSUCCESS' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {r.status === 'tesSUCCESS' && <CheckCircle2 size={12} />}
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
