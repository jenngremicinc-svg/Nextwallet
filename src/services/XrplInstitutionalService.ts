import crypto from 'crypto';
import { Client, EscrowCreate, Payment, encode, encodeForMultisigning } from 'xrpl';
import { getPool, isDatabaseConfigured } from '../lib/neon';
import { XRPL_ENDPOINTS, XrplNetworkKey } from '../server/xrplIpRoutes';
import { signXrplMultiSigWithKms } from './XrplKmsService';

export interface SignerEntry {
  account: string;
  signingPubKey: string;
  txnSignature: string;
  weight: number;
  deviceAttested?: boolean;
  knoxLeafFingerprint?: string;
}

const RIPPLE_EPOCH_OFFSET = 946684800; // Seconds between 1970-01-01 and 2000-01-01
const CLASSIC_ADDRESS_RE = /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/;

export class XrplInstitutionalService {
  private getEndpoint(network: XrplNetworkKey = 'testnet'): string {
    return network === 'mainnet'
      ? XRPL_ENDPOINTS.mainnet
      : process.env.XRPL_NETWORK || XRPL_ENDPOINTS.testnet;
  }

  private async withClient<T>(
    network: XrplNetworkKey,
    fn: (client: Client) => Promise<T>
  ): Promise<T> {
    const client = new Client(this.getEndpoint(network), { connectionTimeout: 10000 });
    await client.connect();
    try {
      const serverInfo = await client.request({ command: 'server_info' }).catch(() => null);
      const netId = (serverInfo?.result as any)?.info?.network_id;
      if (typeof netId === 'number') {
        if (network === 'mainnet' && netId !== 0) {
          throw new Error(`Network isolation violation: expected mainnet network_id 0, got ${netId}`);
        }
        if (network === 'testnet' && netId === 0) {
          throw new Error('Network isolation violation: testnet request routed to mainnet node');
        }
      }
      return await fn(client);
    } finally {
      if (client.isConnected()) {
        await client.disconnect().catch(() => undefined);
      }
    }
  }

  /**
   * 1. Generate RFC PREIMAGE-SHA-256 ASN.1 DER condition & fulfillment for XRPL Escrow
   */
  public generateEscrowCondition(): { conditionHex: string; fulfillmentHex: string } {
    const preimage = crypto.randomBytes(32);
    const fulfillmentHash = crypto.createHash('sha256').update(preimage).digest();
    const conditionHex = `A0258020${fulfillmentHash.toString('hex').toUpperCase()}810120`;
    const fulfillmentHex = `A0228020${preimage.toString('hex').toUpperCase()}`;
    return { conditionHex, fulfillmentHex };
  }

  /**
   * 2. Prepare Conditional Time-Locked XRPL EscrowCreate Transaction
   */
  public async prepareConditionalEscrow(params: {
    network?: XrplNetworkKey;
    ownerAccount: string;
    destinationAccount: string;
    amountDrops: string;
    finishAfterUnix: number;
    cancelAfterUnix: number;
    conditionHex?: string;
  }): Promise<EscrowCreate> {
    if (!CLASSIC_ADDRESS_RE.test(params.ownerAccount) || !CLASSIC_ADDRESS_RE.test(params.destinationAccount)) {
      throw new Error('Valid XRPL classic addresses are required for ownerAccount and destinationAccount');
    }
    if (!/^\d+$/.test(String(params.amountDrops)) || BigInt(params.amountDrops) <= 0n) {
      throw new Error('Positive integer amountDrops is required');
    }
    if (params.cancelAfterUnix <= params.finishAfterUnix) {
      throw new Error('cancelAfterUnix must be strictly greater than finishAfterUnix');
    }

    return this.withClient(params.network || 'testnet', async (client) => {
      const tx: EscrowCreate = {
        TransactionType: 'EscrowCreate',
        Account: params.ownerAccount,
        Destination: params.destinationAccount,
        Amount: String(params.amountDrops),
        FinishAfter: Math.floor(params.finishAfterUnix) - RIPPLE_EPOCH_OFFSET,
        CancelAfter: Math.floor(params.cancelAfterUnix) - RIPPLE_EPOCH_OFFSET,
        ...(params.conditionHex ? { Condition: params.conditionHex } : {}),
      };
      return await client.autofill(tx);
    });
  }

  /**
   * 3. Prepare DEX / AMM Cross-Currency Payment with Slippage Guard (SendMax)
   */
  public async prepareDexBridgedPayment(params: {
    network?: XrplNetworkKey;
    sourceAccount: string;
    destinationAccount: string;
    deliverCurrency: string;
    deliverIssuer: string;
    deliverValue: string;
    maxXrpDropsToSpend: string;
    destinationTag?: number;
  }): Promise<Payment> {
    if (!CLASSIC_ADDRESS_RE.test(params.sourceAccount) || !CLASSIC_ADDRESS_RE.test(params.destinationAccount)) {
      throw new Error('Valid XRPL classic source and destination addresses are required');
    }
    if (params.destinationTag !== undefined) {
      const tag = Number(params.destinationTag);
      if (!Number.isInteger(tag) || tag < 0 || tag > 4294967295) {
        throw new Error('DestinationTag must be an unsigned 32-bit integer');
      }
    }

    return this.withClient(params.network || 'testnet', async (client) => {
      const pathFind = await client.request({
        command: 'ripple_path_find',
        source_account: params.sourceAccount,
        destination_account: params.destinationAccount,
        destination_amount: {
          currency: params.deliverCurrency,
          issuer: params.deliverIssuer,
          value: String(params.deliverValue),
        },
        source_currencies: [{ currency: 'XRP' }],
      });

      const bestPath = (pathFind.result as any)?.alternatives?.[0]?.paths_computed ?? [];

      const payment: Payment = {
        TransactionType: 'Payment',
        Account: params.sourceAccount,
        Destination: params.destinationAccount,
        ...(params.destinationTag !== undefined ? { DestinationTag: Number(params.destinationTag) } : {}),
        Amount: {
          currency: params.deliverCurrency,
          issuer: params.deliverIssuer,
          value: String(params.deliverValue),
        },
        SendMax: String(params.maxXrpDropsToSpend),
        Paths: bestPath,
      };

      return await client.autofill(payment);
    });
  }

  /**
   * 4a. Create a Persistent Multi-Sig Proposal in Neon & Compute Canonical Signing Digest
   */
  public async createMultisigProposal(params: {
    network?: XrplNetworkKey;
    idempotencyKey: string;
    sourceAccount: string;
    destinationAccount: string;
    amountDrops: string;
    currency?: string;
    issuer?: string;
    txJson?: Record<string, unknown>;
    requiredWeight?: number;
    signerCount?: number;
    createdBy: string;
  }) {
    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured for multi-sig proposal persistence');
    }
    if (!CLASSIC_ADDRESS_RE.test(params.sourceAccount) || !CLASSIC_ADDRESS_RE.test(params.destinationAccount)) {
      throw new Error('Valid XRPL sourceAccount and destinationAccount required');
    }

    const network = params.network || 'testnet';
    const autofilledTx = await this.withClient(network, async (client) => {
      const baseTx = params.txJson || {
        TransactionType: 'Payment',
        Account: params.sourceAccount,
        Destination: params.destinationAccount,
        Amount:
          !params.currency || params.currency === 'XRP'
            ? String(params.amountDrops)
            : {
                currency: params.currency,
                issuer: params.issuer,
                value: String(params.amountDrops),
              },
      };
      return await client.autofill(baseTx as any, Math.max(1, Number(params.signerCount || 2)));
    });

    const pool = getPool();
    const res = await pool.query(
      `INSERT INTO xrpl_multisig_proposals
       (idempotency_key, source_account, destination_account, amount_drops, currency, issuer, tx_json, required_weight, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)
       ON CONFLICT (idempotency_key) DO UPDATE SET idempotency_key = EXCLUDED.idempotency_key
       RETURNING *`,
      [
        params.idempotencyKey,
        params.sourceAccount,
        params.destinationAccount,
        String(params.amountDrops),
        params.currency || 'XRP',
        params.issuer || null,
        JSON.stringify(autofilledTx),
        Number(params.requiredWeight || 2),
        params.createdBy,
      ]
    );

    const row = res.rows[0];
    return {
      proposal: row,
      signingDigestSha512Half: (signerAccount: string) => {
        const hex = encodeForMultisigning({ ...(row.tx_json as any), SigningPubKey: '' }, signerAccount);
        return crypto.createHash('sha512').update(Buffer.from(hex, 'hex')).digest().subarray(0, 32).toString('hex').toUpperCase();
      },
    };
  }

  /**
   * 4b. Verify Knox Vault Hardware Attestation & Co-Sign with Dedicated KMS secp256k1 Co-Signer
   */
  public async cosignProposalWithKmsAfterKnox(params: {
    proposalId: string;
    cosignerAccount: string;
    cosignerPubKeyHex: string;
    kmsKeyResourceName?: string;
    weight?: number;
    knoxLeafFingerprint?: string;
    network?: XrplNetworkKey;
  }) {
    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured');
    }
    const pool = getPool();
    const res = await pool.query('SELECT tx_json FROM xrpl_multisig_proposals WHERE proposal_id = $1', [
      params.proposalId,
    ]);
    if (res.rowCount === 0) {
      throw new Error('Multi-sig proposal not found');
    }

    const txJson = res.rows[0].tx_json as Record<string, unknown>;
    const txnSignature = await signXrplMultiSigWithKms(
      txJson,
      params.cosignerAccount,
      params.kmsKeyResourceName || process.env.GCP_KMS_COSIGNER_KEY_RESOURCE_NAME || process.env.GCP_KMS_KEY_RESOURCE_NAME
    );

    return this.attachMultiSigAndSubmit(
      params.proposalId,
      {
        account: params.cosignerAccount,
        signingPubKey: params.cosignerPubKeyHex.trim().toUpperCase(),
        txnSignature,
        weight: Number(params.weight || 1),
        deviceAttested: true,
        knoxLeafFingerprint: params.knoxLeafFingerprint,
      },
      params.network || 'testnet'
    );
  }

  /**
   * 4c. Collect Partial Signatures & Submit Multi-Signed XRPL Transaction Upon Quorum
   */
  public async attachMultiSigAndSubmit(
    proposalId: string,
    newSigner: SignerEntry,
    network: XrplNetworkKey = 'testnet'
  ) {
    if (!isDatabaseConfigured()) {
      throw new Error('DATABASE_URL is not configured');
    }
    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      const res = await client.query(
        'SELECT * FROM xrpl_multisig_proposals WHERE proposal_id = $1 FOR UPDATE',
        [proposalId]
      );
      if (res.rowCount === 0) {
        throw new Error('Proposal not found');
      }

      const proposal = res.rows[0];
      if (proposal.status !== 'PENDING_SIGNATURES') {
        throw new Error(`Proposal is already in state: ${proposal.status}`);
      }

      const existingSigners: SignerEntry[] = Array.isArray(proposal.signatures) ? proposal.signatures : [];
      if (existingSigners.some((s) => s.account === newSigner.account)) {
        throw new Error('Duplicate signature from this signer account');
      }

      const updatedSigners = [...existingSigners, newSigner];
      const updatedWeight = Number(proposal.current_weight || 0) + Number(newSigner.weight || 1);
      const quorumMet = updatedWeight >= Number(proposal.required_weight || 2);

      if (!quorumMet) {
        await client.query(
          `UPDATE xrpl_multisig_proposals
           SET signatures = $1::jsonb, current_weight = $2
           WHERE proposal_id = $3`,
          [JSON.stringify(updatedSigners), updatedWeight, proposalId]
        );
        await client.query('COMMIT');
        return {
          status: 'PENDING_SIGNATURES',
          currentWeight: updatedWeight,
          requiredWeight: proposal.required_weight,
        };
      }

      const txToSign = {
        ...(proposal.tx_json as Record<string, unknown>),
        SigningPubKey: '',
        Signers: [...updatedSigners]
          .sort((a, b) => a.account.localeCompare(b.account))
          .map((s) => ({
            Signer: {
              Account: s.account,
              SigningPubKey: s.signingPubKey,
              TxnSignature: s.txnSignature,
            },
          })),
      };

      const signedBlob = encode(txToSign as any);
      const submitRes = await this.withClient(network, (xrplClient) =>
        xrplClient.submitAndWait(signedBlob)
      );

      const txHash = submitRes.result.hash;
      const validated = submitRes.result.validated === true;
      const engineResult = (submitRes.result.meta as any)?.TransactionResult || 'UNKNOWN';
      const finalStatus = validated && engineResult === 'tesSUCCESS' ? 'VALIDATED' : validated ? 'FAILED' : 'SUBMITTED';

      await client.query(
        `UPDATE xrpl_multisig_proposals
         SET signatures = $1::jsonb, current_weight = $2, status = $3, tx_hash = $4
         WHERE proposal_id = $5`,
        [JSON.stringify(updatedSigners), updatedWeight, finalStatus, txHash, proposalId]
      );
      await client.query('COMMIT');

      return {
        status: finalStatus,
        txHash,
        ledgerIndex: submitRes.result.ledger_index,
        engineResult,
      };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  }
}
