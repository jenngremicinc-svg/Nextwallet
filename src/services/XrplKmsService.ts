import crypto from 'crypto';
import { KeyManagementServiceClient } from '@google-cloud/kms';
import { encode, encodeForMultisigning, encodeForSigning, hashes } from 'xrpl';

// Secp256k1 curve order N for BIP-62 / XRPL canonical low-S normalization
const SECP256K1_N = BigInt(
  '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141'
);
const SECP256K1_HALF_N = SECP256K1_N / 2n;

export class KmsConfigurationError extends Error {
  public readonly statusCode = 503;
  constructor(message: string) {
    super(message);
    this.name = 'KmsConfigurationError';
  }
}

let cachedKmsClient: KeyManagementServiceClient | null = null;

function getKmsClient(): KeyManagementServiceClient {
  if (!cachedKmsClient) {
    cachedKmsClient = new KeyManagementServiceClient();
  }
  return cachedKmsClient;
}

export function resolveKmsKeyResourceName(overrideName?: string): string {
  const keyName = (overrideName || process.env.GCP_KMS_KEY_RESOURCE_NAME || '').trim();
  if (!keyName) {
    throw new KmsConfigurationError(
      'Cloud KMS signing key is not configured. Set GCP_KMS_KEY_RESOURCE_NAME (projects/.../locations/.../keyRings/.../cryptoKeys/.../cryptoKeyVersions/...).'
    );
  }
  return keyName;
}

export function isKmsSigningConfigured(): boolean {
  return Boolean((process.env.GCP_KMS_KEY_RESOURCE_NAME || '').trim());
}

function encodeDerPositiveInteger(value: bigint): Buffer {
  let hex = value.toString(16);
  if (hex.length % 2 !== 0) hex = `0${hex}`;
  const raw = Buffer.from(hex, 'hex');
  // Strip redundant leading zero bytes while keeping at least one byte
  let start = 0;
  while (start < raw.length - 1 && raw[start] === 0x00) {
    start++;
  }
  const trimmed = raw.subarray(start);
  // Prepend 0x00 if MSB is set so ASN.1 INTEGER stays non-negative
  if ((trimmed[0] & 0x80) !== 0) {
    return Buffer.concat([Buffer.from([0x00]), trimmed]);
  }
  return Buffer.from(trimmed);
}

/**
 * Parses an ASN.1 DER ECDSA signature, enforces XRPL / BIP-62 canonical low-S
 * (`s <= SECP256K1_N / 2`), and re-encodes as uppercase ASN.1 DER hex expected
 * by XRPL secp256k1 `TxnSignature` validation.
 */
export function derSignatureToXrplCanonicalHex(derSig: Uint8Array): string {
  if (derSig.length < 8 || derSig[0] !== 0x30) {
    throw new Error('Invalid ASN.1 DER signature sequence header from KMS');
  }

  let offset = 2;
  if ((derSig[1] & 0x80) !== 0) {
    const lenBytes = derSig[1] & 0x7f;
    offset = 2 + lenBytes;
  }

  if (derSig[offset] !== 0x02) {
    throw new Error('Invalid ASN.1 DER integer tag for R');
  }
  const rLen = derSig[offset + 1];
  const rStart = offset + 2;
  const rBytes = derSig.subarray(rStart, rStart + rLen);

  const sTagOffset = rStart + rLen;
  if (derSig[sTagOffset] !== 0x02) {
    throw new Error('Invalid ASN.1 DER integer tag for S');
  }
  const sLen = derSig[sTagOffset + 1];
  const sStart = sTagOffset + 2;
  const sBytes = derSig.subarray(sStart, sStart + sLen);

  const rBigInt = BigInt(`0x${Buffer.from(rBytes).toString('hex')}`);
  let sBigInt = BigInt(`0x${Buffer.from(sBytes).toString('hex')}`);

  if (sBigInt > SECP256K1_HALF_N) {
    sBigInt = SECP256K1_N - sBigInt;
  }

  const rDer = encodeDerPositiveInteger(rBigInt);
  const sDer = encodeDerPositiveInteger(sBigInt);

  const seqBody = Buffer.concat([
    Buffer.from([0x02, rDer.length]),
    rDer,
    Buffer.from([0x02, sDer.length]),
    sDer,
  ]);
  const fullDer = Buffer.concat([Buffer.from([0x30, seqBody.length]), seqBody]);
  return fullDer.toString('hex').toUpperCase();
}

/**
 * Signs a 32-byte digest with Google Cloud KMS secp256k1 key and normalizes to XRPL canonical DER hex.
 */
export async function signSecp256k1DigestWithKms(
  digest32: Uint8Array,
  kmsKeyResourceName?: string
): Promise<string> {
  if (digest32.length !== 32) {
    throw new Error(`Expected 32-byte digest for secp256k1 signing, received ${digest32.length} bytes`);
  }

  const keyName = resolveKmsKeyResourceName(kmsKeyResourceName);
  const client = getKmsClient();
  const [signResponse] = await client.asymmetricSign({
    name: keyName,
    digest: { sha256: digest32 },
  });

  if (!signResponse.signature) {
    throw new Error('Cloud KMS returned empty signature buffer');
  }

  const derBytes =
    signResponse.signature instanceof Uint8Array
      ? signResponse.signature
      : Buffer.from(signResponse.signature as string, 'base64');

  return derSignatureToXrplCanonicalHex(derBytes);
}

/**
 * Produces an XRPL multi-sign partial signature (`TxnSignature`) for a specific signer account.
 */
export async function signXrplMultiSigWithKms(
  txJson: Record<string, unknown>,
  signerAccount: string,
  kmsKeyResourceName?: string
): Promise<string> {
  const txToSign: Record<string, unknown> = {
    ...txJson,
    SigningPubKey: '',
  };
  delete txToSign.TxnSignature;
  delete txToSign.Signers;

  const signingHex = encodeForMultisigning(txToSign as any, signerAccount);
  const sha512Half = crypto
    .createHash('sha512')
    .update(Buffer.from(signingHex, 'hex'))
    .digest()
    .subarray(0, 32);

  return signSecp256k1DigestWithKms(sha512Half, kmsKeyResourceName);
}

/**
 * Computes XRPL SHA-512Half signing digest, signs using Cloud KMS secp256k1 HSM,
 * embeds `SigningPubKey` and `TxnSignature`, and returns `{ tx_blob, hash }`.
 */
export async function signXrplTxWithKms(
  txJson: Record<string, unknown>,
  publicKeyHex: string,
  kmsKeyResourceName?: string
): Promise<{ tx_blob: string; hash: string }> {
  const normalizedPubKey = publicKeyHex.trim().toUpperCase();
  if (!/^(02|03)[0-9A-F]{64}$/.test(normalizedPubKey)) {
    throw new Error(
      'Invalid XRPL compressed secp256k1 public key hex (expected 33-byte 02/03 prefixed compressed key)'
    );
  }

  const txToSign: Record<string, unknown> = {
    ...txJson,
    SigningPubKey: normalizedPubKey,
  };
  delete txToSign.TxnSignature;

  const signingHex = encodeForSigning(txToSign as any);
  const sha512Half = crypto
    .createHash('sha512')
    .update(Buffer.from(signingHex, 'hex'))
    .digest()
    .subarray(0, 32);

  const txnSignature = await signSecp256k1DigestWithKms(sha512Half, kmsKeyResourceName);
  const signedTx = {
    ...txToSign,
    TxnSignature: txnSignature,
  };

  const tx_blob = encode(signedTx as any);
  const hash = hashes.hashSignedTx(tx_blob);
  return { tx_blob, hash };
}
