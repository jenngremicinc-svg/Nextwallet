import crypto from 'crypto';
import { Client } from 'xrpl';
import { getPool, isDatabaseConfigured } from '../lib/neon';
import { XRPL_ENDPOINTS, XrplNetworkKey } from '../server/xrplIpRoutes';
import { signSecp256k1DigestWithKms } from './XrplKmsService';

export class ProofOfReserveService {
  private getEndpoint(network: XrplNetworkKey = 'testnet'): string {
    return network === 'mainnet'
      ? XRPL_ENDPOINTS.mainnet
      : process.env.XRPL_NETWORK || XRPL_ENDPOINTS.testnet;
  }

  /**
   * Computes a SHA-256 Merkle Root of Neon ledger XRP liabilities (`ledger_entries` +
   * `ledger_transactions`), compares against live validated on-chain XRP reserves,
   * signs via Google Cloud KMS, and records into `proof_of_reserve_attestations`.
   */
  public async generateAndStoreAttestation(params: {
    custodialAddresses: string[];
    network?: XrplNetworkKey;
    kmsKeyResourceName?: string;
    kmsSignFn?: (digest32: Uint8Array) => Promise<string>;
  }) {
    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured for Proof-of-Reserve ledger queries');
    }
    if (!params.custodialAddresses.length) {
      throw new Error('At least one custodial XRPL address is required for Proof-of-Reserve');
    }

    const client = new Client(this.getEndpoint(params.network || 'testnet'), {
      connectionTimeout: 10000,
    });
    await client.connect();

    let onchainTotalDrops = 0n;
    let latestLedgerIndex = 0;

    try {
      for (const address of params.custodialAddresses) {
        const info = await client.request({
          command: 'account_info',
          account: address.trim(),
          ledger_index: 'validated',
        });
        onchainTotalDrops += BigInt((info.result.account_data as any).Balance || '0');
        latestLedgerIndex = Math.max(latestLedgerIndex, Number((info.result as any).ledger_index || 0));
      }
    } finally {
      if (client.isConnected()) {
        await client.disconnect().catch(() => undefined);
      }
    }

    const pool = getPool();
    // Query posted XRP liability accounts from our double-entry Neon schema
    const liabilityRes = await pool.query(
      `SELECT e.account_code,
              GREATEST(0, COALESCE(SUM(CASE WHEN e.direction = 'CREDIT' THEN e.amount_cents ELSE -e.amount_cents END), 0))::bigint AS balance_drops
       FROM ledger_entries e
       JOIN ledger_transactions t ON t.id = e.transaction_id
       WHERE t.status = 'POSTED'
         AND e.currency = 'XRP'
         AND (e.account_code LIKE '2%' OR e.account_code ILIKE '%LIABILITY%' OR e.account_code ILIKE '%CUSTODY%')
       GROUP BY e.account_code
       ORDER BY e.account_code ASC`
    );

    let neonTotalLiabilities = 0n;
    const leaves: string[] = [];

    for (const row of liabilityRes.rows) {
      const bal = BigInt(row.balance_drops || 0);
      neonTotalLiabilities += bal;
      const leafHash = crypto
        .createHash('sha256')
        .update(`${row.account_code}:${bal.toString()}`)
        .digest('hex');
      leaves.push(leafHash);
    }

    const merkleRoot = this.computeMerkleRoot(leaves);
    const reserveRatio =
      neonTotalLiabilities === 0n
        ? 1.0
        : Number((onchainTotalDrops * 1_000_000n) / neonTotalLiabilities) / 1_000_000;

    if (reserveRatio < 1.0) {
      throw new Error(
        `CRITICAL_SOLVENCY_ALERT: On-chain XRP reserves (${onchainTotalDrops} drops) < Neon liabilities (${neonTotalLiabilities} drops)`
      );
    }

    const attestationPayload = `${latestLedgerIndex}:${onchainTotalDrops}:${neonTotalLiabilities}:${merkleRoot}`;
    const digest32 = crypto.createHash('sha256').update(attestationPayload).digest();
    const kmsSignature = params.kmsSignFn
      ? await params.kmsSignFn(digest32)
      : await signSecp256k1DigestWithKms(digest32, params.kmsKeyResourceName);

    const insertRes = await pool.query(
      `INSERT INTO proof_of_reserve_attestations
       (ledger_index, onchain_assets_drops, neon_liabilities_drops, reserve_ratio, merkle_root, kms_signature)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        latestLedgerIndex,
        onchainTotalDrops.toString(),
        neonTotalLiabilities.toString(),
        reserveRatio,
        merkleRoot,
        kmsSignature,
      ]
    );

    return {
      ...insertRes.rows[0],
      liabilityAccountsAudited: liabilityRes.rowCount || 0,
    };
  }

  private computeMerkleRoot(hashes: string[]): string {
    if (hashes.length === 0) {
      return crypto.createHash('sha256').update('EMPTY_TREE').digest('hex');
    }
    let layer = [...hashes];
    while (layer.length > 1) {
      const nextLayer: string[] = [];
      for (let i = 0; i < layer.length; i += 2) {
        const left = layer[i];
        const right = i + 1 < layer.length ? layer[i + 1] : left;
        nextLayer.push(crypto.createHash('sha256').update(left + right).digest('hex'));
      }
      layer = nextLayer;
    }
    return layer[0];
  }

  /**
   * Enforce FinCEN Travel Rule ($3,000+ USD threshold) and persist IVMS101 packet in Neon
   */
  public async enforceTravelRuleIfRequired(params: {
    txReference: string;
    usdEquivalent: number;
    originatorIvms101?: Record<string, unknown>;
    beneficiaryIvms101?: Record<string, unknown>;
    vaspDid?: string;
  }) {
    if (!Number.isFinite(params.usdEquivalent) || params.usdEquivalent < 0) {
      throw new Error('Valid non-negative usdEquivalent is required');
    }
    if (params.usdEquivalent < 3000) {
      return { required: false, status: 'EXEMPT_UNDER_THRESHOLD' };
    }

    if (!params.originatorIvms101 || !params.beneficiaryIvms101) {
      throw new Error(
        'TRAVEL_RULE_VIOLATION: IVMS101 originatorIvms101 and beneficiaryIvms101 payloads required for transfers >= $3,000 USD'
      );
    }

    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured to store FinCEN Travel Rule packets');
    }

    await getPool().query(
      `INSERT INTO travel_rule_packets
       (tx_reference, usd_equivalent, originator_ivms101, beneficiary_ivms101, vasp_did)
       VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)
       ON CONFLICT (tx_reference) DO NOTHING`,
      [
        params.txReference,
        params.usdEquivalent,
        JSON.stringify(params.originatorIvms101),
        JSON.stringify(params.beneficiaryIvms101),
        params.vaspDid ?? null,
      ]
    );

    return { required: true, status: 'VERIFIED' };
  }
}
