import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const EXPECTED_PACKAGE_NAME = process.env.ANDROID_PACKAGE_NAME || 'com.sentineltrust.wallet';
const EXPECTED_CERT_DIGEST = process.env.ANDROID_SIGNING_CERT_SHA256 || '';

async function getGoogleApiAccessToken(scope: string): Promise<string> {
  if (process.env.GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN) {
    return process.env.GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN;
  }

  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!clientEmail || !privateKeyRaw) {
    throw new Error('Play Integrity verification requires GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY');
  }

  const privateKey = privateKeyRaw.replace(/\\n/g, '\n');
  const now = Math.floor(Date.now() / 1000);
  const assertion = jwt.sign(
    {
      iss: clientEmail,
      scope,
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    },
    privateKey,
    { algorithm: 'RS256' }
  );

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${encodeURIComponent(assertion)}`,
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Google OAuth2 token exchange failed: ${errText}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token: string };
  return tokenData.access_token;
}

/**
 * 1. Verifies Google Play Integrity Token sent in X-Play-Integrity-Token
 */
export async function verifyPlayIntegrity(req: Request, res: Response, next: NextFunction) {
  const integrityToken = req.header('X-Play-Integrity-Token');
  if (!integrityToken) {
    return res.status(401).json({ error: 'Missing X-Play-Integrity-Token header' });
  }

  try {
    const accessToken = await getGoogleApiAccessToken('https://www.googleapis.com/auth/playintegrity');

    const response = await fetch(
      `https://playintegrity.googleapis.com/v1/${encodeURIComponent(EXPECTED_PACKAGE_NAME)}:decodeIntegrityToken`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ integrityToken }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(403).json({ error: 'Play Integrity decode failed', details: errText });
    }

    const data = (await response.json()) as any;
    const payload = data.tokenPayloadExternal;
    if (!payload) {
      return res.status(403).json({ error: 'Empty Play Integrity payload' });
    }

    const appVerdict = payload.appIntegrity?.appRecognitionVerdict;
    const packageName = payload.appIntegrity?.packageName;
    const certDigests: string[] = payload.appIntegrity?.certificateSha256Digest || [];

    if (packageName !== EXPECTED_PACKAGE_NAME || appVerdict !== 'PLAY_RECOGNIZED') {
      return res.status(403).json({
        error: 'Unrecognized or tampered Android application',
        verdict: appVerdict,
      });
    }

    if (EXPECTED_CERT_DIGEST && !certDigests.includes(EXPECTED_CERT_DIGEST)) {
      return res.status(403).json({ error: 'App signing certificate mismatch' });
    }

    const deviceVerdicts: string[] = payload.deviceIntegrity?.deviceRecognitionVerdict || [];
    const hasStrongOrDeviceIntegrity =
      deviceVerdicts.includes('MEETS_STRONG_INTEGRITY') ||
      deviceVerdicts.includes('MEETS_DEVICE_INTEGRITY');

    if (!hasStrongOrDeviceIntegrity) {
      return res.status(403).json({
        error: 'Device failed Play Integrity check (rooted, emulator, or unlocked bootloader)',
        deviceVerdicts,
      });
    }

    (req as any).playIntegrity = payload;
    next();
  } catch (err: any) {
    console.error('Play Integrity verification failed:', err);
    return res.status(403).json({ error: 'Invalid Play Integrity token', details: err.message });
  }
}

/**
 * 2. Verifies Android Keystore / Samsung Knox Vault X.509 Certificate Chain & Signature
 */
export function verifyKnoxHardwareAttestation(req: Request, res: Response, next: NextFunction) {
  try {
    const { certChainBase64, payloadBase64, signatureBase64 } = req.body;

    if (!Array.isArray(certChainBase64) || certChainBase64.length < 2) {
      return res.status(400).json({ error: 'Invalid hardware attestation certificate chain' });
    }
    if (!payloadBase64 || !signatureBase64) {
      return res.status(400).json({ error: 'Missing payloadBase64 or signatureBase64' });
    }

    const certs = certChainBase64.map(
      (b64: string) => new crypto.X509Certificate(Buffer.from(b64, 'base64'))
    );

    const now = new Date();
    for (let i = 0; i < certs.length; i++) {
      const cert = certs[i];
      if (now < new Date(cert.validFrom) || now > new Date(cert.validTo)) {
        return res.status(403).json({ error: `Attestation certificate at index ${i} is expired` });
      }
      if (i + 1 < certs.length) {
        const isSignedByIssuer = cert.verify(certs[i + 1].publicKey);
        if (!isSignedByIssuer) {
          return res.status(403).json({ error: `Broken certificate chain at index ${i}` });
        }
      }
    }

    const rootCertEnv = process.env.GOOGLE_ATTESTATION_ROOT_CERT;
    if (rootCertEnv) {
      const rootPem = rootCertEnv.includes('BEGIN CERTIFICATE')
        ? rootCertEnv.replace(/\\n/g, '\n')
        : `-----BEGIN CERTIFICATE-----\n${rootCertEnv.replace(/\\n/g, '\n')}\n-----END CERTIFICATE-----`;
      const rootCert = new crypto.X509Certificate(rootPem);
      const topCert = certs[certs.length - 1];
      if (topCert.fingerprint256 !== rootCert.fingerprint256 && !topCert.verify(rootCert.publicKey)) {
        return res.status(403).json({ error: 'Root certificate is not trusted Google/Knox Hardware Root' });
      }
    }

    const leafCert = certs[0];
    const verifier = crypto.createVerify('SHA256');
    verifier.update(Buffer.from(payloadBase64, 'base64'));
    verifier.end();

    const isSignatureValid = verifier.verify(
      leafCert.publicKey,
      Buffer.from(signatureBase64, 'base64')
    );

    if (!isSignatureValid) {
      return res.status(403).json({ error: 'Hardware cryptographic signature verification failed' });
    }

    (req as any).knoxVerifiedLeafFingerprint = leafCert.fingerprint256;
    next();
  } catch (err: any) {
    console.error('Knox attestation verification error:', err);
    return res.status(403).json({ error: 'Hardware attestation failed', details: err.message });
  }
}
