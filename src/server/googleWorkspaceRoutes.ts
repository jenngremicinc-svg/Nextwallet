import express from 'express';
import { getDb, initFirestoreService } from '../services/FirestoreService';

const router = express.Router();

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

function getOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/workspace/google/callback';
  return { clientId, clientSecret, redirectUri };
}

async function getFirestoreDb() {
  return getDb() || (await initFirestoreService());
}

async function getValidGoogleAccessToken(userId: string): Promise<string> {
  const db = await getFirestoreDb();
  if (!db) {
    throw new Error('Firestore not initialized');
  }

  const docRef = db.collection('google_oauth_tokens').doc(userId);
  const snap = await docRef.get();
  if (!snap.exists) {
    throw new Error('Google Workspace account is not linked for this user');
  }

  const data = snap.data() || {};
  const expiresAt = Number(data.expiry_date || 0);
  if (data.access_token && expiresAt > Date.now() + 60_000) {
    return data.access_token as string;
  }

  if (!data.refresh_token) {
    if (data.access_token) return data.access_token as string;
    throw new Error('Google Workspace session expired and no refresh token is available (not linked)');
  }

  const { clientId, clientSecret } = getOAuthConfig();
  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not configured');
  }

  const refreshRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: data.refresh_token,
      grant_type: 'refresh_token',
    }).toString(),
  });

  if (!refreshRes.ok) {
    const errText = await refreshRes.text();
    throw new Error(`Failed to refresh Google OAuth token: ${errText}`);
  }

  const refreshed = (await refreshRes.json()) as {
    access_token: string;
    expires_in?: number;
    scope?: string;
    token_type?: string;
  };

  await docRef.set(
    {
      access_token: refreshed.access_token,
      expiry_date: Date.now() + (refreshed.expires_in || 3600) * 1000,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return refreshed.access_token;
}

/**
 * 1. Generate Google OAuth Consent URL (forces refresh_token issuance)
 */
router.get('/api/workspace/google/auth-url', (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: 'Missing userId query parameter' });
  }

  const { clientId, redirectUri } = getOAuthConfig();
  if (!clientId) {
    return res.status(503).json({ error: 'GOOGLE_CLIENT_ID is not configured on the server' });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES.join(' '),
    state: Buffer.from(JSON.stringify({ userId })).toString('base64url'),
  });

  res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

/**
 * 2. OAuth 2.0 Callback Handler (exchanges code & persists tokens in Firestore)
 */
router.get('/api/workspace/google/callback', async (req, res) => {
  try {
    const code = req.query.code as string;
    const stateRaw = req.query.state as string;
    if (!code || !stateRaw) {
      return res.status(400).send('Missing authorization code or state');
    }

    const { userId } = JSON.parse(Buffer.from(stateRaw, 'base64url').toString('utf8'));
    if (!userId) {
      return res.status(400).send('Invalid OAuth state payload');
    }

    const { clientId, clientSecret, redirectUri } = getOAuthConfig();
    if (!clientId || !clientSecret) {
      return res.status(503).send('Google OAuth client credentials not configured');
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      return res.status(502).send(`Token exchange failed: ${errText}`);
    }

    const tokens = (await tokenRes.json()) as Record<string, any>;
    const db = await getFirestoreDb();
    if (!db) {
      return res.status(503).send('Firestore unavailable');
    }

    await db.collection('google_oauth_tokens').doc(userId).set(
      {
        ...tokens,
        expiry_date: tokens.expires_in ? Date.now() + Number(tokens.expires_in) * 1000 : Date.now() + 3600_000,
        connectedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    const frontendUrl = process.env.APP_ORIGIN || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/?google_workspace=connected`);
  } catch (err: any) {
    console.error('Google OAuth callback error:', err);
    res.status(500).send(`OAuth Connection Failed: ${err.message}`);
  }
});

/**
 * 3. Check Connection Status
 */
router.get('/api/workspace/google/status', async (req, res) => {
  try {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ connected: false });

    const db = await getFirestoreDb();
    if (!db) return res.json({ connected: false });

    const doc = await db.collection('google_oauth_tokens').doc(userId).get();
    res.json({
      connected: doc.exists && Boolean(doc.data()?.refresh_token || doc.data()?.access_token),
      updatedAt: doc.data()?.updatedAt || null,
    });
  } catch (err: any) {
    res.status(500).json({ connected: false, error: err.message });
  }
});

/**
 * 4. Export Double-Entry Ledger or K-1 Schedule to Google Sheets
 */
router.post('/api/workspace/google/export-ledger', async (req, res) => {
  try {
    const { userId, ledgerTitle, entries } = req.body;
    if (!userId || !Array.isArray(entries)) {
      return res.status(400).json({ error: 'userId and entries array are required' });
    }

    const accessToken = await getValidGoogleAccessToken(userId);
    const title = ledgerTitle || 'Sentinel Institutional Ledger';

    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: { title },
        sheets: [{ properties: { title: 'Ledger' } }],
      }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      return res.status(createRes.status).json({ error: `Google Sheets create failed: ${errText}` });
    }

    const sheetData = (await createRes.json()) as { spreadsheetId: string; spreadsheetUrl: string };
    const values: Array<Array<string | number>> = [
      ['Timestamp', 'Account', 'Reference', 'Debit', 'Credit'],
      ...entries.map((e: any) => [
        e.timestamp || new Date().toISOString(),
        String(e.account || 'Unassigned'),
        String(e.reference || e.id || ''),
        Number(e.debit || 0),
        Number(e.credit || 0),
      ]),
    ];

    const writeRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetData.spreadsheetId}/values/Ledger!A1:E${values.length}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: `Ledger!A1:E${values.length}`,
          majorDimension: 'ROWS',
          values,
        }),
      }
    );

    if (!writeRes.ok) {
      const errText = await writeRes.text();
      return res.status(writeRes.status).json({ error: `Google Sheets write failed: ${errText}` });
    }

    res.json({
      success: true,
      spreadsheetId: sheetData.spreadsheetId,
      spreadsheetUrl: sheetData.spreadsheetUrl,
    });
  } catch (err: any) {
    const needsAuth = err.message?.includes('not linked');
    res.status(needsAuth ? 401 : 500).json({
      error: err.message,
      needsAuth,
    });
  }
});

/**
 * 5. Archive Compliance / Audit JSON or CSV Snapshot to Google Drive
 */
router.post('/api/workspace/google/archive-drive', async (req, res) => {
  try {
    const { userId, fileName, mimeType, content } = req.body;
    if (!userId || !fileName || !content) {
      return res.status(400).json({ error: 'userId, fileName, and content are required' });
    }

    const accessToken = await getValidGoogleAccessToken(userId);
    const resolvedMime = mimeType || 'application/json';
    const bodyString = typeof content === 'string' ? content : JSON.stringify(content, null, 2);

    const boundary = 'sentinel_drive_boundary_90421';
    const metadata = JSON.stringify({ name: fileName, mimeType: resolvedMime });
    const multipartBody =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
      `--${boundary}\r\nContent-Type: ${resolvedMime}\r\n\r\n${bodyString}\r\n--${boundary}--`;

    const uploadRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartBody,
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      return res.status(uploadRes.status).json({ error: `Google Drive upload failed: ${errText}` });
    }

    const uploaded = (await uploadRes.json()) as { id: string; webViewLink: string };
    res.json({
      success: true,
      fileId: uploaded.id,
      webViewLink: uploaded.webViewLink,
    });
  } catch (err: any) {
    const needsAuth = err.message?.includes('not linked');
    res.status(needsAuth ? 401 : 500).json({ error: err.message, needsAuth });
  }
});

export default router;
