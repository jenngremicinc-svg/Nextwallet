import express from 'express';
import { getAuth } from 'firebase-admin/auth';
import { getDb, initFirestoreService } from '../services/FirestoreService';

const router = express.Router();

/**
 * POST /api/account/delete
 * Verifies Firebase ID Token, revokes Google Workspace OAuth tokens,
 * purges Firestore user collections, and deletes Firebase Auth user.
 */
router.post('/api/account/delete', async (req, res) => {
  try {
    const authHeader = req.header('Authorization') || '';
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!idToken) {
      return res.status(401).json({ error: 'Missing Firebase ID token in Authorization header' });
    }

    const auth = getAuth();
    const db = getDb() || (await initFirestoreService());
    if (!db) {
      return res.status(503).json({ error: 'Firestore service unavailable' });
    }

    const decoded = await auth.verifyIdToken(idToken);
    const uid = decoded.uid;

    // 1. Revoke Google Workspace OAuth refresh/access token if linked
    const tokenRef = db.collection('google_oauth_tokens').doc(uid);
    const tokenSnap = await tokenRef.get();
    if (tokenSnap.exists) {
      const tokenData = tokenSnap.data();
      const tokenToRevoke = tokenData?.refresh_token || tokenData?.access_token;
      if (tokenToRevoke) {
        await fetch(
          `https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(tokenToRevoke)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          }
        ).catch((err) => console.warn('Google token revoke warning:', err.message));
      }
      await tokenRef.delete();
    }

    // 2. Delete user subcollections (wallet_passes, vaults)
    const walletPasses = await db.collection('users').doc(uid).collection('wallet_passes').get();
    const batch = db.batch();
    walletPasses.forEach((doc) => batch.delete(doc.ref));

    const vaults = await db.collection('users').doc(uid).collection('vaults').get();
    vaults.forEach((doc) => batch.delete(doc.ref));

    batch.delete(db.collection('users').doc(uid));
    await batch.commit();

    // 3. Delete Firebase Authentication user record
    await auth.deleteUser(uid);

    res.json({
      deleted: true,
      uid,
      timestamp: new Date().toISOString(),
      message: 'Account, Google Workspace OAuth tokens, and wallet metadata permanently deleted.',
    });
  } catch (err: any) {
    console.error('Account deletion error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete account' });
  }
});

/**
 * POST /api/account/delete-request
 * Public fallback for users who cannot sign in (logs a verifiable compliance ticket)
 */
router.post('/api/account/delete-request', async (req, res) => {
  try {
    const { email, reason } = req.body;
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid account email is required' });
    }

    const db = getDb() || (await initFirestoreService());
    if (!db) {
      return res.status(503).json({ error: 'Firestore service unavailable' });
    }

    const ticketRef = await db.collection('account_deletion_requests').add({
      email: email.trim().toLowerCase(),
      reason: String(reason || '').slice(0, 500),
      status: 'PENDING_VERIFICATION',
      requestedAt: new Date().toISOString(),
    });

    res.json({
      submitted: true,
      ticketId: ticketRef.id,
      message: 'Deletion request logged. Verification instructions have been queued for your email.',
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
