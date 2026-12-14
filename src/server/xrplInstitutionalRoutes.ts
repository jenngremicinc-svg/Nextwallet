import { Router, Request, Response } from 'express';
import { enforceIdempotency } from '../middleware/idempotency';
import { verifyKnoxHardwareAttestation } from '../middleware/mobileAttestation';
import { XrplInstitutionalService } from '../services/XrplInstitutionalService';
import { ProofOfReserveService } from '../services/ProofOfReserveService';
import { KmsConfigurationError } from '../services/XrplKmsService';

export const xrplInstitutionalRouter = Router();

const xrplService = new XrplInstitutionalService();
const porService = new ProofOfReserveService();

function sendError(res: Response, err: unknown, status = 400) {
  if (err instanceof KmsConfigurationError) {
    return res.status(503).json({ ok: false, error: err.message, code: 'KMS_NOT_CONFIGURED' });
  }
  const msg = err instanceof Error ? err.message : 'Institutional XRPL operation failed';
  return res.status(status).json({ ok: false, error: msg });
}

// Create persistent multi-sig proposal in Neon
xrplInstitutionalRouter.post('/multisig/propose', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    const idempotencyKey =
      (req.header('Idempotency-Key') || req.header('X-Idempotency-Key') || '').trim() ||
      `msig-${Date.now()}`;
    const result = await xrplService.createMultisigProposal({
      network: req.body?.network === 'mainnet' ? 'mainnet' : 'testnet',
      idempotencyKey,
      sourceAccount: String(req.body?.sourceAccount || process.env.XRPL_ISSUER_ADDRESS || ''),
      destinationAccount: String(req.body?.destinationAccount || ''),
      amountDrops: String(req.body?.amountDrops || ''),
      currency: req.body?.currency ? String(req.body.currency) : 'XRP',
      issuer: req.body?.issuer ? String(req.body.issuer) : undefined,
      txJson: req.body?.txJson,
      requiredWeight: req.body?.requiredWeight ? Number(req.body.requiredWeight) : 2,
      signerCount: req.body?.signerCount ? Number(req.body.signerCount) : 2,
      createdBy: (req.user as any)?.email || 'operator',
    });

    res.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    sendError(res, err, 400);
  }
});

// Submit raw XRPL secp256k1 / Ed25519 co-signature (external hardware or KMS signer)
xrplInstitutionalRouter.post('/multisig/:proposalId/sign', async (req: Request, res: Response) => {
  try {
    const { proposalId } = req.params;
    const { account, signingPubKey, txnSignature, weight, network } = req.body;
    if (!account || !signingPubKey || !txnSignature) {
      return res.status(400).json({ ok: false, error: 'account, signingPubKey, and txnSignature are required' });
    }
    const result = await xrplService.attachMultiSigAndSubmit(
      proposalId,
      {
        account: String(account),
        signingPubKey: String(signingPubKey),
        txnSignature: String(txnSignature),
        weight: Number(weight || 1),
      },
      network === 'mainnet' ? 'mainnet' : 'testnet'
    );
    res.json({ ok: true, ...result });
  } catch (err) {
    sendError(res, err, 400);
  }
});

// Hardware-attested Android Knox Vault biometric co-sign approval triggering Cloud KMS secp256k1 co-signer
xrplInstitutionalRouter.post(
  '/multisig/:proposalId/knox-cosign',
  verifyKnoxHardwareAttestation,
  async (req: Request, res: Response) => {
    try {
      const { proposalId } = req.params;
      const cosignerAccount = String(
        req.body?.cosignerAccount || process.env.XRPL_COSIGNER_ADDRESS || ''
      ).trim();
      const cosignerPubKeyHex = String(
        req.body?.cosignerPubKeyHex || process.env.XRPL_COSIGNER_PUBKEY_HEX || process.env.XRPL_OPS_PUBKEY_HEX || ''
      ).trim();

      if (!cosignerAccount || !cosignerPubKeyHex) {
        return res.status(400).json({
          ok: false,
          error: 'cosignerAccount and cosignerPubKeyHex (or XRPL_COSIGNER_ADDRESS / XRPL_COSIGNER_PUBKEY_HEX) are required',
        });
      }

      const result = await xrplService.cosignProposalWithKmsAfterKnox({
        proposalId,
        cosignerAccount,
        cosignerPubKeyHex,
        kmsKeyResourceName: req.body?.kmsKeyResourceName ? String(req.body.kmsKeyResourceName) : undefined,
        weight: req.body?.weight ? Number(req.body.weight) : 1,
        knoxLeafFingerprint: String((req as any).knoxVerifiedLeafFingerprint || ''),
        network: req.body?.network === 'mainnet' ? 'mainnet' : 'testnet',
      });

      res.json({
        ok: true,
        hardwareAttested: true,
        knoxLeafFingerprint: (req as any).knoxVerifiedLeafFingerprint,
        ...result,
      });
    } catch (err) {
      sendError(res, err, 400);
    }
  }
);

// Prepare conditional time-locked XRPL EscrowCreate transaction
xrplInstitutionalRouter.post('/escrow/prepare', async (req: Request, res: Response) => {
  try {
    const { conditionHex, fulfillmentHex } = xrplService.generateEscrowCondition();
    const preparedTx = await xrplService.prepareConditionalEscrow({
      network: req.body?.network === 'mainnet' ? 'mainnet' : 'testnet',
      ownerAccount: String(req.body?.ownerAccount || ''),
      destinationAccount: String(req.body?.destinationAccount || ''),
      amountDrops: String(req.body?.amountDrops || ''),
      finishAfterUnix: Number(req.body?.finishAfterUnix),
      cancelAfterUnix: Number(req.body?.cancelAfterUnix),
      conditionHex,
    });
    res.json({ ok: true, preparedTx, conditionHex, fulfillmentHex });
  } catch (err) {
    sendError(res, err, 400);
  }
});

// Prepare DEX/AMM cross-currency payment with Travel Rule ($3,000+ USD) enforcement
xrplInstitutionalRouter.post('/dex-payment/prepare', enforceIdempotency, async (req: Request, res: Response) => {
  try {
    const { txReference, usdEquivalent, originatorIvms101, beneficiaryIvms101, vaspDid, ...paymentParams } = req.body;
    const travelRule = await porService.enforceTravelRuleIfRequired({
      txReference: String(txReference || `dex-${Date.now()}`),
      usdEquivalent: Number(usdEquivalent ?? 0),
      originatorIvms101,
      beneficiaryIvms101,
      vaspDid,
    });
    const preparedTx = await xrplService.prepareDexBridgedPayment({
      network: paymentParams.network === 'mainnet' ? 'mainnet' : 'testnet',
      sourceAccount: String(paymentParams.sourceAccount || ''),
      destinationAccount: String(paymentParams.destinationAccount || ''),
      deliverCurrency: String(paymentParams.deliverCurrency || ''),
      deliverIssuer: String(paymentParams.deliverIssuer || ''),
      deliverValue: String(paymentParams.deliverValue || ''),
      maxXrpDropsToSpend: String(paymentParams.maxXrpDropsToSpend || ''),
      destinationTag: paymentParams.destinationTag !== undefined ? Number(paymentParams.destinationTag) : undefined,
    });
    res.json({ ok: true, travelRule, preparedTx });
  } catch (err) {
    sendError(res, err, 400);
  }
});

// Trigger daily / on-demand Proof-of-Reserve cryptographic attestation
xrplInstitutionalRouter.post('/proof-of-reserve/attest', async (req: Request, res: Response) => {
  try {
    const bodyAddresses = Array.isArray(req.body?.custodialAddresses)
      ? req.body.custodialAddresses.map((a: unknown) => String(a).trim()).filter(Boolean)
      : [];
    const envAddresses = (process.env.XRPL_CUSTODIAL_ADDRESSES || process.env.XRPL_ISSUER_ADDRESS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const custodialAddresses = bodyAddresses.length > 0 ? bodyAddresses : envAddresses;
    const attestation = await porService.generateAndStoreAttestation({
      custodialAddresses,
      network: req.body?.network === 'mainnet' ? 'mainnet' : 'testnet',
      kmsKeyResourceName: req.body?.kmsKeyResourceName ? String(req.body.kmsKeyResourceName) : undefined,
    });
    res.json({ ok: true, attestation });
  } catch (err) {
    sendError(res, err, 500);
  }
});
