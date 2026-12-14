import { Router, Request, Response } from 'express';
import { createHash } from 'crypto';
import { Client } from 'xrpl';
import { enforceIdempotency } from '../middleware/idempotency';
import { getDb } from '../services/FirestoreService';
import { isDatabaseConfigured } from '../lib/neon';
import { NeonLedgerService } from '../services/NeonLedgerService';
import {
  isKmsSigningConfigured,
  KmsConfigurationError,
  signXrplTxWithKms,
} from '../services/XrplKmsService';

export const xrplIpRouter = Router();

export type XrplNetworkKey = 'mainnet' | 'testnet';

export const XRPL_ENDPOINTS: Record<XrplNetworkKey, string> = {
  mainnet: 'wss://xrplcluster.com',
  testnet: 'wss://s.altnet.rippletest.net:51233',
};

// Standard 40-char hex currency code for RLUSD ("RLUSD" padded with 0x00)
export const RLUSD_HEX = '524C555344000000000000000000000000000000';

// Ripple USD (RLUSD) issuers per network
export const RLUSD_ISSUERS: Record<XrplNetworkKey, string> = {
  mainnet: 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De',
  testnet: 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV',
};

// XLS-33 MPTokenIssuanceCreate flags
const TF_MPT_CAN_LOCK = 0x00000002;
const TF_MPT_REQUIRE_AUTH = 0x00000004;
const TF_MPT_CAN_ESCROW = 0x00000008;
const TF_MPT_CAN_TRADE = 0x00000010;
const TF_MPT_CAN_TRANSFER = 0x00000020;
const TF_MPT_CAN_CLAWBACK = 0x00000040;

// XLS-33 Ledger MPToken flags
const LSF_MPT_LOCKED = 0x0001;

// XRPL account / issuance validators
const CLASSIC_ADDRESS_RE = /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/;
const MPT_ISSUANCE_ID_RE = /^[0-9A-Fa-f]{48}$/;

export interface SnapshotHolder {
  account: string;
  units: string;
  shareRatio: number;
  locked: boolean;
}

function normalizeNetwork(input: unknown): XrplNetworkKey {
  return input === 'mainnet' ? 'mainnet' : 'testnet';
}

function toUtf8Hex(input: string): string {
  return Buffer.from(input, 'utf8').toString('hex').toUpperCase();
}

export function buildIpMetadataHex(params: {
  ticker?: string;
  name?: string;
  assetClass?: string;
  legalDocSha256: string;
  jurisdiction?: string;
  uri?: string;
}): string {
  const payload = {
    t: (params.ticker || 'IPMPT').slice(0, 12),
    n: (params.name || 'Sentinel IP Royalty Token').slice(0, 64),
    c: params.assetClass || 'ip_royalty',
    h: params.legalDocSha256,
    j: params.jurisdiction || 'US-DE',
    ...(params.uri ? { u: params.uri.slice(0, 180) } : {}),
  };
  const hex = toUtf8Hex(JSON.stringify(payload));
  // XRPL MPTokenMetadata limit is 1024 bytes (2048 hex chars)
  if (hex.length > 2048) {
    throw new Error('Encoded MPTokenMetadata exceeds XRPL 1024-byte limit');
  }
  return hex;
}

function extractMptIssuanceIdFromMeta(meta: unknown): string | null {
  if (!meta || typeof meta !== 'object') return null;
  const record = meta as Record<string, any>;
  if (typeof record.mpt_issuance_id === 'string') {
    return record.mpt_issuance_id;
  }
  const affectedNodes = Array.isArray(record.AffectedNodes) ? record.AffectedNodes : [];
  for (const node of affectedNodes) {
    const created = node?.CreatedNode;
    if (created?.LedgerEntryType === 'MPTokenIssuance') {
      const fields = created.NewFields || {};
      if (typeof fields.MPTokenIssuanceID === 'string') {
        return fields.MPTokenIssuanceID;
      }
      if (typeof created.LedgerIndex === 'string') {
        return created.LedgerIndex;
      }
    }
  }
  return null;
}

function parseDestinationTag(raw: unknown): number | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 4294967295) {
    throw new Error('DestinationTag must be an unsigned 32-bit integer (0..4294967295)');
  }
  return parsed;
}

async function assertNetworkIsolation(client: Client, network: XrplNetworkKey): Promise<void> {
  try {
    const info = await client.request({ command: 'server_info' });
    const netId = (info.result as any)?.info?.network_id;
    if (typeof netId === 'number') {
      if (network === 'mainnet' && netId !== 0) {
        throw new Error(`Network isolation violation: expected mainnet network_id 0, got ${netId}`);
      }
      if (network === 'testnet' && netId === 0) {
        throw new Error('Network isolation violation: testnet request connected to mainnet node (network_id 0)');
      }
    }
  } catch (err) {
    if ((err as Error).message.startsWith('Network isolation violation')) {
      throw err;
    }
  }
}

async function assertAccountReserve(
  client: Client,
  account: string,
  extraBufferDrops = 200_000n
): Promise<{ sequence: number; balanceDrops: bigint; requiredReserveDrops: bigint }> {
  const acctInfo = await client.request({
    command: 'account_info',
    account,
    ledger_index: 'validated',
  });
  const data = acctInfo.result.account_data as any;
  const balanceDrops = BigInt(data.Balance || '0');
  const ownerCount = BigInt(data.OwnerCount || 0);
  const requiredReserveDrops = 1_000_000n + ownerCount * 200_000n;
  if (balanceDrops < requiredReserveDrops + extraBufferDrops) {
    throw new Error(
      `Insufficient spendable XRP reserve on ${account}: balance ${balanceDrops} drops < required reserve+buffer ${requiredReserveDrops + extraBufferDrops} drops`
    );
  }
  return {
    sequence: Number(data.Sequence),
    balanceDrops,
    requiredReserveDrops,
  };
}

async function ensureValidatedFinality(
  client: Client,
  submitResp: any,
  fallbackHash: string
): Promise<{ txHash: string; ledgerIndex: number; txResultCode: string; validated: true }> {
  const txHash = String(submitResp?.result?.hash || fallbackHash);
  let validated = Boolean(submitResp?.result?.validated);
  let ledgerIndex = Number(submitResp?.result?.ledger_index || 0);
  let txResultCode = String((submitResp?.result?.meta as any)?.TransactionResult || 'UNKNOWN');

  if (!validated) {
    for (let attempt = 0; attempt < 5; attempt++) {
      await new Promise((r) => setTimeout(r, 1200));
      const txLookup = await client.request({
        command: 'tx',
        transaction: txHash,
      });
      const res = txLookup.result as any;
      if (res?.validated === true) {
        validated = true;
        ledgerIndex = Number(res.ledger_index || ledgerIndex);
        txResultCode = String(res.meta?.TransactionResult || txResultCode);
        break;
      }
    }
  }

  if (!validated) {
    throw new Error(`XRPL transaction ${txHash} not yet validated on a closed ledger`);
  }
  if (txResultCode !== 'tesSUCCESS') {
    throw new Error(`XRPL validated transaction failed (${txResultCode})`);
  }

  return { txHash, ledgerIndex, txResultCode, validated: true };
}

async function withXrplClient<T>(
  network: XrplNetworkKey,
  fn: (client: Client) => Promise<T>
): Promise<T> {
  const endpoint =
    network === 'mainnet'
      ? XRPL_ENDPOINTS.mainnet
      : process.env.XRPL_NETWORK || XRPL_ENDPOINTS.testnet;
  const client = new Client(endpoint, { connectionTimeout: 10000 });
  await client.connect();
  try {
    await assertNetworkIsolation(client, network);
    return await fn(client);
  } finally {
    if (client.isConnected()) {
      await client.disconnect().catch(() => undefined);
    }
  }
}

async function fetchValidatedMptSnapshot(
  client: Client,
  mptIssuanceId: string,
  issuerAddress?: string,
  excludeLocked = true,
  targetLedgerIndex: number | 'validated' = 'validated'
): Promise<{
  ledgerIndex: number | string;
  ledgerHash?: string;
  totalUnits: bigint;
  holders: SnapshotHolder[];
}> {
  let marker: unknown = undefined;
  let ledgerIndex: number | string = targetLedgerIndex;
  let ledgerHash: string | undefined;
  const rawHolders: Array<{ account: string; units: bigint; locked: boolean }> = [];

  do {
    const resp = await client.request({
      command: 'ledger_data',
      ledger_index: targetLedgerIndex,
      type: 'mptoken',
      limit: 512,
      ...(marker ? { marker } : {}),
    });

    const result = resp.result as any;
    if (result.ledger_index) ledgerIndex = result.ledger_index;
    if (result.ledger_hash) ledgerHash = result.ledger_hash;
    const stateEntries = Array.isArray(result.state) ? result.state : [];

    for (const entry of stateEntries) {
      if (
        String(entry.MPTokenIssuanceID || '').toUpperCase() !== mptIssuanceId.toUpperCase()
      ) {
        continue;
      }
      const account = String(entry.Account || '');
      if (!account || (issuerAddress && account === issuerAddress)) {
        continue;
      }
      const locked = (Number(entry.Flags || 0) & LSF_MPT_LOCKED) !== 0;
      if (excludeLocked && locked) {
        continue;
      }
      const amount = BigInt(entry.MPTAmount || '0');
      if (amount <= 0n) continue;
      rawHolders.push({ account, units: amount, locked });
    }

    marker = result.marker;
  } while (marker);

  const totalUnits = rawHolders.reduce((sum, item) => sum + item.units, 0n);
  const holders: SnapshotHolder[] = rawHolders.map((h) => ({
    account: h.account,
    units: h.units.toString(),
    locked: h.locked,
    shareRatio: totalUnits > 0n ? Number((h.units * 1_000_000n) / totalUnits) / 1_000_000 : 0,
  }));

  return { ledgerIndex, ledgerHash, totalUnits, holders };
}

async function recordXrplAuditEvent(eventType: string, details: Record<string, unknown>) {
  try {
    const firestoreDb = getDb();
    if (!firestoreDb) return;
    await firestoreDb.collection('audit_logs').add({
      eventType,
      ...details,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('[XRPL] Audit log write skipped:', (err as Error).message);
  }
}

function handleXrplError(res: Response, err: unknown, fallbackMessage: string) {
  if (err instanceof KmsConfigurationError) {
    return res.status(503).json({ ok: false, error: err.message, code: 'KMS_NOT_CONFIGURED' });
  }
  const message = err instanceof Error ? err.message : fallbackMessage;
  return res.status(500).json({ ok: false, error: message });
}

// ---------------------------------------------------------------------------
// GET /api/xrpl/status — Check KMS & XRPL config readiness
// ---------------------------------------------------------------------------
xrplIpRouter.get('/status', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    kmsConfigured: isKmsSigningConfigured(),
    defaultIssuerAddress: process.env.XRPL_ISSUER_ADDRESS || null,
    defaultPubKeyConfigured: Boolean((process.env.XRPL_OPS_PUBKEY_HEX || '').trim()),
    defaultNetwork: process.env.XRPL_NETWORK || XRPL_ENDPOINTS.testnet,
    rlusdHex: RLUSD_HEX,
    rlusdIssuers: {
      mainnet: process.env.XRPL_RLUSD_ISSUER_MAINNET || RLUSD_ISSUERS.mainnet,
      testnet: process.env.XRPL_RLUSD_ISSUER_TESTNET || RLUSD_ISSUERS.testnet,
    },
  });
});

// ---------------------------------------------------------------------------
// POST /api/xrpl/ip/issue — Issue XLS-33 MPTokenIssuance bound to IP SHA-256
// ---------------------------------------------------------------------------
xrplIpRouter.post('/ip/issue', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    const network = normalizeNetwork(req.body?.network);
    const issuer = String(req.body?.issuer || process.env.XRPL_ISSUER_ADDRESS || '').trim();
    const pubKeyHex = String(req.body?.pubKeyHex || process.env.XRPL_OPS_PUBKEY_HEX || '').trim();
    const legalDocText = req.body?.legalDocText ? String(req.body.legalDocText) : '';
    const legalDocSha256Input = req.body?.legalDocSha256 ? String(req.body.legalDocSha256).trim() : '';

    if (!CLASSIC_ADDRESS_RE.test(issuer)) {
      return res.status(400).json({ ok: false, error: 'Valid classic XRPL issuer address is required' });
    }
    if (!pubKeyHex) {
      return res.status(400).json({ ok: false, error: 'Operational compressed public key hex (pubKeyHex) is required' });
    }
    if (!legalDocText && !/^[0-9a-fA-F]{64}$/.test(legalDocSha256Input)) {
      return res.status(400).json({
        ok: false,
        error: 'Provide legalDocText or a 64-char SHA-256 hex digest (legalDocSha256)',
      });
    }

    const legalDocSha256 = legalDocSha256Input
      ? legalDocSha256Input.toLowerCase()
      : createHash('sha256').update(legalDocText, 'utf8').digest('hex');

    const metadataHex = buildIpMetadataHex({
      ticker: req.body?.ticker ? String(req.body.ticker) : undefined,
      name: req.body?.name ? String(req.body.name) : undefined,
      assetClass: req.body?.assetClass ? String(req.body.assetClass) : 'ip_royalty',
      legalDocSha256,
      jurisdiction: req.body?.jurisdiction ? String(req.body.jurisdiction) : 'US-DE',
      uri: req.body?.metadataUri ? String(req.body.metadataUri) : undefined,
    });

    const assetScale = Math.max(0, Math.min(19, Number(req.body?.assetScale ?? 2)));
    const transferFee = Math.max(0, Math.min(50000, Number(req.body?.transferFee ?? 0)));
    const maximumAmount = String(req.body?.maxAmount || '1000000');

    const flags =
      TF_MPT_CAN_LOCK |
      TF_MPT_REQUIRE_AUTH |
      TF_MPT_CAN_ESCROW |
      TF_MPT_CAN_TRADE |
      TF_MPT_CAN_TRANSFER |
      TF_MPT_CAN_CLAWBACK;

    const txResult = await withXrplClient(network, async (client) => {
      await assertAccountReserve(client, issuer, 250_000n);
      const prepared = await client.autofill({
        TransactionType: 'MPTokenIssuanceCreate',
        Account: issuer,
        AssetScale: assetScale,
        MaximumAmount: maximumAmount,
        TransferFee: transferFee,
        Flags: flags,
        MPTokenMetadata: metadataHex,
      } as any);

      const { tx_blob, hash } = await signXrplTxWithKms(
        prepared as unknown as Record<string, unknown>,
        pubKeyHex,
        req.body?.kmsKeyResourceName ? String(req.body.kmsKeyResourceName) : undefined
      );

      const submitResp = await client.submitAndWait(tx_blob);
      const finality = await ensureValidatedFinality(client, submitResp, hash);
      const mptIssuanceId = extractMptIssuanceIdFromMeta(submitResp.result.meta);
      return {
        ...finality,
        mptIssuanceId,
      };
    });

    await recordXrplAuditEvent('XRPL_IP_MPT_ISSUED', {
      network,
      issuer,
      mptIssuanceId: txResult.mptIssuanceId,
      legalDocSha256,
      txHash: txResult.txHash,
      actor: (req.user as any)?.email || 'operator',
    });

    res.json({
      ok: true,
      network,
      issuer,
      legalDocSha256,
      metadataHex,
      ...txResult,
    });
  } catch (err) {
    handleXrplError(res, err, 'Failed to issue XRPL IP MPToken');
  }
});

// ---------------------------------------------------------------------------
// POST /api/xrpl/ip/authorize — Issuer whitelist or compliance lock/unlock
// ---------------------------------------------------------------------------
xrplIpRouter.post('/ip/authorize', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    const network = normalizeNetwork(req.body?.network);
    const issuer = String(req.body?.issuer || process.env.XRPL_ISSUER_ADDRESS || '').trim();
    const pubKeyHex = String(req.body?.pubKeyHex || process.env.XRPL_OPS_PUBKEY_HEX || '').trim();
    const mptIssuanceId = String(req.body?.mptIssuanceId || '').trim();
    const holder = req.body?.holder ? String(req.body.holder).trim() : undefined;
    const action = String(req.body?.action || 'authorize').toLowerCase();

    if (!CLASSIC_ADDRESS_RE.test(issuer)) {
      return res.status(400).json({ ok: false, error: 'Valid issuer address required' });
    }
    if (!MPT_ISSUANCE_ID_RE.test(mptIssuanceId)) {
      return res.status(400).json({ ok: false, error: 'Valid 48-char hex MPTokenIssuanceID required' });
    }
    if (holder && !CLASSIC_ADDRESS_RE.test(holder)) {
      return res.status(400).json({ ok: false, error: 'Invalid holder XRPL address' });
    }
    if (!pubKeyHex) {
      return res.status(400).json({ ok: false, error: 'pubKeyHex is required for KMS signing' });
    }

    const txResult = await withXrplClient(network, async (client) => {
      let baseTx: Record<string, unknown>;
      if (action === 'lock' || action === 'unlock') {
        baseTx = {
          TransactionType: 'MPTokenIssuanceSet',
          Account: issuer,
          MPTokenIssuanceID: mptIssuanceId.toUpperCase(),
          Flags: action === 'lock' ? 0x00000001 : 0x00000002,
          ...(holder ? { Holder: holder } : {}),
        };
      } else {
        if (!holder) {
          throw new Error('holder address is required for authorize/unauthorize');
        }
        baseTx = {
          TransactionType: 'MPTokenAuthorize',
          Account: issuer,
          MPTokenIssuanceID: mptIssuanceId.toUpperCase(),
          Holder: holder,
          Flags: action === 'unauthorize' ? 0x00000001 : 0,
        };
      }

      const prepared = await client.autofill(baseTx as any);
      const { tx_blob, hash } = await signXrplTxWithKms(
        prepared as unknown as Record<string, unknown>,
        pubKeyHex,
        req.body?.kmsKeyResourceName ? String(req.body.kmsKeyResourceName) : undefined
      );
      const submitResp = await client.submitAndWait(tx_blob);
      return await ensureValidatedFinality(client, submitResp, hash);
    });

    await recordXrplAuditEvent(`XRPL_MPT_${action.toUpperCase()}`, {
      network,
      issuer,
      mptIssuanceId,
      holder: holder || 'ALL_HOLDERS',
      txHash: txResult.txHash,
      actor: (req.user as any)?.email || 'operator',
    });

    res.json({ ok: true, action, mptIssuanceId, holder: holder || null, ...txResult });
  } catch (err) {
    handleXrplError(res, err, 'Failed to authorize or update XRPL MPToken holder state');
  }
});

// ---------------------------------------------------------------------------
// POST /api/xrpl/ip/snapshot — Validated-ledger cap-table snapshot
// ---------------------------------------------------------------------------
xrplIpRouter.post('/ip/snapshot', async (req: Request, res: Response) => {
  try {
    const network = normalizeNetwork(req.body?.network);
    const mptIssuanceId = String(req.body?.mptIssuanceId || '').trim();
    const issuerAddress = req.body?.issuerAddress
      ? String(req.body.issuerAddress).trim()
      : process.env.XRPL_ISSUER_ADDRESS || undefined;
    const excludeLocked = req.body?.excludeLocked !== false;
    const requestedLedgerIndex = req.body?.ledgerIndex;
    const targetLedgerIndex: number | 'validated' =
      typeof requestedLedgerIndex === 'number' && Number.isInteger(requestedLedgerIndex) && requestedLedgerIndex > 0
        ? requestedLedgerIndex
        : 'validated';

    if (!MPT_ISSUANCE_ID_RE.test(mptIssuanceId)) {
      return res.status(400).json({ ok: false, error: 'Valid 48-char hex MPTokenIssuanceID required' });
    }

    const snapshot = await withXrplClient(network, (client) =>
      fetchValidatedMptSnapshot(
        client,
        mptIssuanceId,
        issuerAddress,
        excludeLocked,
        targetLedgerIndex
      )
    );

    res.json({
      ok: true,
      network,
      mptIssuanceId: mptIssuanceId.toUpperCase(),
      ledgerIndex: snapshot.ledgerIndex,
      ledgerHash: snapshot.ledgerHash,
      totalUnits: snapshot.totalUnits.toString(),
      holderCount: snapshot.holders.length,
      holders: snapshot.holders,
    });
  } catch (err) {
    handleXrplError(res, err, 'Failed to capture XRPL MPToken cap-table snapshot');
  }
});

// ---------------------------------------------------------------------------
// POST /api/xrpl/ip/payout-rlusd — Pro-rata RLUSD royalty payouts
// ---------------------------------------------------------------------------
xrplIpRouter.post('/ip/payout-rlusd', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    const network = normalizeNetwork(req.body?.network);
    const issuer = String(req.body?.issuer || process.env.XRPL_ISSUER_ADDRESS || '').trim();
    const pubKeyHex = String(req.body?.pubKeyHex || process.env.XRPL_OPS_PUBKEY_HEX || '').trim();
    const mptIssuanceId = String(req.body?.mptIssuanceId || '').trim();
    const rlusdTotal = Number(req.body?.rlusdTotal);
    const distributionId = String(
      req.body?.distributionId || `ROYALTY-${new Date().toISOString().slice(0, 10)}`
    ).trim();
    const suppliedHolders = Array.isArray(req.body?.verifiedHolders)
      ? req.body.verifiedHolders
      : null;

    if (!CLASSIC_ADDRESS_RE.test(issuer)) {
      return res.status(400).json({ ok: false, error: 'Valid issuer XRPL address required' });
    }
    if (!pubKeyHex) {
      return res.status(400).json({ ok: false, error: 'pubKeyHex is required for KMS signing' });
    }
    if (!Number.isFinite(rlusdTotal) || rlusdTotal <= 0) {
      return res.status(400).json({ ok: false, error: 'Positive rlusdTotal amount is required' });
    }
    if (!MPT_ISSUANCE_ID_RE.test(mptIssuanceId)) {
      return res.status(400).json({ ok: false, error: 'Valid 48-char hex MPTokenIssuanceID required' });
    }

    const rlusdIssuer =
      network === 'mainnet'
        ? process.env.XRPL_RLUSD_ISSUER_MAINNET || RLUSD_ISSUERS.mainnet
        : process.env.XRPL_RLUSD_ISSUER_TESTNET || RLUSD_ISSUERS.testnet;

    const payoutSummary = await withXrplClient(network, async (client) => {
      let holdersToPay: SnapshotHolder[];
      let totalUnits: bigint;
      let ledgerIndex: number | string = 'validated';

      if (suppliedHolders && suppliedHolders.length > 0) {
        holdersToPay = suppliedHolders
          .filter((h: any) => CLASSIC_ADDRESS_RE.test(String(h?.account || h?.address || '')))
          .map((h: any) => ({
            account: String(h.account || h.address),
            units: String(h.units || h.mptBalance || '0'),
            locked: false,
            shareRatio: 0,
          }))
          .filter((h: SnapshotHolder) => BigInt(h.units) > 0n);
        totalUnits = holdersToPay.reduce((sum, h) => sum + BigInt(h.units), 0n);
      } else {
        const snapshot = await fetchValidatedMptSnapshot(client, mptIssuanceId, issuer, true);
        holdersToPay = snapshot.holders;
        totalUnits = snapshot.totalUnits;
        ledgerIndex = snapshot.ledgerIndex;
      }

      if (totalUnits <= 0n || holdersToPay.length === 0) {
        return {
          ledgerIndex,
          totalDistributed: '0.000000',
          unclaimedReserveRlusd: '0.000000',
          distributedCount: 0,
          skippedCount: 0,
          results: [] as Array<Record<string, unknown>>,
        };
      }

      const [reserveState, feeResp, ledgerResp] = await Promise.all([
        assertAccountReserve(client, issuer, 200_000n),
        client.request({ command: 'fee' }),
        client.request({ command: 'ledger_current' }),
      ]);
      const defaultDestinationTag = parseDestinationTag(req.body?.destinationTag);
      let nextSeq = reserveState.sequence;
      const baseFeeDrops = String((feeResp.result.drops as any)?.open_ledger_fee || '12');
      const lastLedgerSequence = Number(ledgerResp.result.ledger_current_index) + 75;

      const results: Array<Record<string, unknown>> = [];
      let distributedCount = 0;
      let skippedCount = 0;
      let totalDistributed = 0;
      let unclaimedReserve = 0;

      for (const holder of holdersToPay) {
        const shareAmount = (rlusdTotal * Number(holder.units)) / Number(totalUnits);
        const valueStr = shareAmount.toFixed(6);
        if (Number(valueStr) <= 0) {
          skippedCount++;
          results.push({ account: holder.account, status: 'SKIPPED_DUST', value: valueStr });
          continue;
        }

        const linesResp = await client.request({
          command: 'account_lines',
          account: holder.account,
          peer: rlusdIssuer,
          ledger_index: 'validated',
        });
        const hasRlusdTrustLine = (linesResp.result.lines || []).some(
          (l: any) => l.currency === RLUSD_HEX
        );
        if (!hasRlusdTrustLine) {
          skippedCount++;
          unclaimedReserve += Number(valueStr);
          results.push({
            account: holder.account,
            units: holder.units,
            status: 'SKIPPED_NO_RLUSD_TRUSTLINE',
            unclaimedRlusd: valueStr,
          });
          continue;
        }

        const memoPayload = JSON.stringify({
          dist_id: distributionId,
          mpt_id: mptIssuanceId.toUpperCase(),
          units: holder.units,
        });

        const holderDestTag = parseDestinationTag((holder as any).destinationTag ?? defaultDestinationTag);

        const paymentTx: Record<string, unknown> = {
          TransactionType: 'Payment',
          Account: issuer,
          Destination: holder.account,
          ...(holderDestTag !== undefined ? { DestinationTag: holderDestTag } : {}),
          Amount: {
            currency: RLUSD_HEX,
            issuer: rlusdIssuer,
            value: valueStr,
          },
          Sequence: nextSeq,
          Fee: baseFeeDrops,
          LastLedgerSequence: lastLedgerSequence,
          Memos: [
            {
              Memo: {
                MemoType: toUtf8Hex('rwa_royalty_payout'),
                MemoData: toUtf8Hex(memoPayload),
              },
            },
          ],
        };

        const { tx_blob, hash } = await signXrplTxWithKms(
          paymentTx,
          pubKeyHex,
          req.body?.kmsKeyResourceName ? String(req.body.kmsKeyResourceName) : undefined
        );
        try {
          const submitResp = await client.submitAndWait(tx_blob);
          const finality = await ensureValidatedFinality(client, submitResp, hash);
          nextSeq += 1;
          distributedCount++;
          totalDistributed += Number(valueStr);
          results.push({
            account: holder.account,
            units: holder.units,
            status: finality.txResultCode,
            validated: finality.validated,
            ledgerIndex: finality.ledgerIndex,
            txHash: finality.txHash,
            value: valueStr,
          });
        } catch (payoutErr: any) {
          skippedCount++;
          results.push({
            account: holder.account,
            units: holder.units,
            status: 'FAILED',
            error: payoutErr?.message || 'Validated finality not reached',
            value: valueStr,
          });
        }
      }

      return {
        ledgerIndex,
        totalDistributed: totalDistributed.toFixed(6),
        unclaimedReserveRlusd: unclaimedReserve.toFixed(6),
        distributedCount,
        skippedCount,
        results,
      };
    });

    if (isDatabaseConfigured() && Number(payoutSummary.totalDistributed) > 0) {
      const distributedCents = Math.round(Number(payoutSummary.totalDistributed) * 100);
      if (distributedCents > 0) {
        await NeonLedgerService.postTransaction({
          reference_id: `XRPL_RLUSD_${distributionId}`,
          entity_id: String(req.body?.entityId || 'DEFAULT_TRUST'),
          description: `Validated XRPL RLUSD royalty payout (${distributionId}) for MPT ${mptIssuanceId.toUpperCase()}`,
          status: 'POSTED',
          metadata: {
            network,
            issuer,
            mptIssuanceId: mptIssuanceId.toUpperCase(),
            distributedCount: payoutSummary.distributedCount,
          },
          lines: [
            { account_code: '5100-ROYALTY-DIST', direction: 'DEBIT', amount_cents: distributedCents, currency: 'USD' },
            { account_code: '1050-XRPL-RLUSD', direction: 'CREDIT', amount_cents: distributedCents, currency: 'USD' },
          ],
        }).catch((err) => console.warn('[XRPL->NEON] Ledger sync skipped:', (err as Error).message));
      }
    }

    await recordXrplAuditEvent('XRPL_RLUSD_ROYALTY_PAYOUT', {
      network,
      issuer,
      distributionId,
      mptIssuanceId,
      rlusdTotal,
      totalDistributed: payoutSummary.totalDistributed,
      distributedCount: payoutSummary.distributedCount,
      skippedCount: payoutSummary.skippedCount,
      actor: (req.user as any)?.email || 'operator',
    });

    res.json({
      ok: true,
      network,
      distributionId,
      currency: 'RLUSD',
      rlusdIssuer,
      mptIssuanceId: mptIssuanceId.toUpperCase(),
      ...payoutSummary,
    });
  } catch (err) {
    handleXrplError(res, err, 'Failed to distribute RLUSD royalties on XRPL');
  }
});

// ---------------------------------------------------------------------------
// POST /api/xrpl/ip/clawback — Regulatory clawback with audit memo
// ---------------------------------------------------------------------------
xrplIpRouter.post('/ip/clawback', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    const network = normalizeNetwork(req.body?.network);
    const issuer = String(req.body?.issuer || process.env.XRPL_ISSUER_ADDRESS || '').trim();
    const pubKeyHex = String(req.body?.pubKeyHex || process.env.XRPL_OPS_PUBKEY_HEX || '').trim();
    const mptIssuanceId = String(req.body?.mptIssuanceId || '').trim();
    const holder = String(req.body?.holder || '').trim();
    const amount = String(req.body?.amount || '').trim();
    const reason = String(req.body?.reason || 'Compliance revocation').trim();

    if (!CLASSIC_ADDRESS_RE.test(issuer) || !CLASSIC_ADDRESS_RE.test(holder)) {
      return res.status(400).json({ ok: false, error: 'Valid issuer and holder XRPL addresses are required' });
    }
    if (!MPT_ISSUANCE_ID_RE.test(mptIssuanceId)) {
      return res.status(400).json({ ok: false, error: 'Valid 48-char hex MPTokenIssuanceID required' });
    }
    if (!amount || Number(amount) <= 0 || Number.isNaN(Number(amount))) {
      return res.status(400).json({ ok: false, error: 'Positive clawback amount is required' });
    }
    if (!pubKeyHex) {
      return res.status(400).json({ ok: false, error: 'pubKeyHex is required for KMS signing' });
    }

    const txResult = await withXrplClient(network, async (client) => {
      const prepared = await client.autofill({
        TransactionType: 'Clawback',
        Account: issuer,
        Holder: holder,
        Amount: {
          mpt_issuance_id: mptIssuanceId.toUpperCase(),
          value: amount,
        },
        Memos: [
          {
            Memo: {
              MemoType: toUtf8Hex('rwa_compliance_clawback'),
              MemoData: toUtf8Hex(reason.slice(0, 256)),
            },
          },
        ],
      } as any);

      const { tx_blob, hash } = await signXrplTxWithKms(
        prepared as unknown as Record<string, unknown>,
        pubKeyHex,
        req.body?.kmsKeyResourceName ? String(req.body.kmsKeyResourceName) : undefined
      );
      const submitResp = await client.submitAndWait(tx_blob);
      return await ensureValidatedFinality(client, submitResp, hash);
    });

    await recordXrplAuditEvent('XRPL_MPT_CLAWBACK', {
      network,
      issuer,
      mptIssuanceId,
      holder,
      amount,
      reason,
      txHash: txResult.txHash,
      actor: (req.user as any)?.email || 'operator',
    });

    res.json({
      ok: true,
      network,
      mptIssuanceId: mptIssuanceId.toUpperCase(),
      holder,
      amount,
      reason,
      ...txResult,
    });
  } catch (err) {
    handleXrplError(res, err, 'Failed to execute XRPL MPToken clawback');
  }
});
