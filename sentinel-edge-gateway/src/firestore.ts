const GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token";
const FIRESTORE_BASE_URL = "https://firestore.googleapis.com/v1/projects";

interface FirestoreAuthInput {
  clientEmail: string;
  privateKey: string;
}

/**
 * Generates an OAuth2 JWT Assertion and exchanges it for a Google Access Token
 * using Cloudflare Edge's native Web Crypto API (no external dependency like jose required)
 */
async function getAccessToken(auth: FirestoreAuthInput): Promise<string> {
  const { clientEmail, privateKey } = auth;
  
  // 1. Sanitize the private key PEM string
  const pemHeader = "-----BEGIN PRIVATE KEY-----";
  const pemFooter = "-----END PRIVATE KEY-----";
  let pemContents = privateKey.replace(/\\n/g, "\n").trim();
  
  if (pemContents.startsWith(pemHeader)) {
    pemContents = pemContents.substring(pemHeader.length);
  }
  if (pemContents.endsWith(pemFooter)) {
    pemContents = pemContents.substring(0, pemContents.length - pemFooter.length);
  }
  pemContents = pemContents.replace(/\s+/g, "");
  
  // 2. Decode Base64 to ArrayBuffer (PKCS#8 DER)
  const binaryString = atob(pemContents);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const keyBuffer = bytes.buffer;

  // 3. Import Key into Web Crypto API
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    keyBuffer,
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
    },
    false,
    ["sign"]
  );

  // 4. Construct JWT Header & Claims
  const header = { alg: "RS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const claimSet = {
    iss: clientEmail,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: GOOGLE_TOKEN_URI,
    exp: now + 3600,
    iat: now,
  };

  const textEncoder = new TextEncoder();
  const base64UrlEncode = (str: string) => {
    return btoa(str)
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaimSet = base64UrlEncode(JSON.stringify(claimSet));
  const signInput = `${encodedHeader}.${encodedClaimSet}`;

  // 5. Sign JWT assertion with RSA-SHA256
  const signatureBuffer = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    textEncoder.encode(signInput)
  );

  const signatureArray = new Uint8Array(signatureBuffer);
  let signatureString = "";
  for (let i = 0; i < signatureArray.length; i++) {
    signatureString += String.fromCharCode(signatureArray[i]);
  }
  const encodedSignature = btoa(signatureString)
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const assertion = `${signInput}.${encodedSignature}`;

  // 6. Post assertion payload to get bearer token
  const response = await fetch(GOOGLE_TOKEN_URI, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${assertion}`,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google OAuth2 assertion failed: ${errText}`);
  }

  const tokenData = (await response.json()) as { access_token: string };
  return tokenData.access_token;
}

/**
 * Interacts with Firebase Firestore via the REST API at the Cloudflare Edge
 */
export class FirestoreClient {
  private projectId: string;
  private clientEmail: string;
  private privateKey: string;
  private databaseId: string;
  private cachedToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(projectId: string, clientEmail: string, privateKey: string, databaseId: string = "(default)") {
    this.projectId = projectId;
    this.clientEmail = clientEmail;
    this.privateKey = privateKey;
    this.databaseId = databaseId || "(default)";
  }

  /**
   * Retrieves a valid token, utilizing memory caching if it hasn't expired
   */
  private async getValidToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    if (this.cachedToken && now < this.tokenExpiry) {
      return this.cachedToken;
    }

    const token = await getAccessToken({
      clientEmail: this.clientEmail,
      privateKey: this.privateKey,
    });

    this.cachedToken = token;
    this.tokenExpiry = now + 3500; // Cache for slightly less than 1 hour
    return token;
  }

  /**
   * Updates or patches a document in a collection (e.g., updating ledger state)
   */
  async updateDocument(collection: string, documentId: string, fields: Record<string, any>): Promise<any> {
    const token = await this.getValidToken();
    const url = `${FIRESTORE_BASE_URL}/${this.projectId}/databases/${encodeURIComponent(this.databaseId)}/documents/${collection}/${documentId}`;

    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fields }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Firestore PATCH Error: ${err}`);
    }

    return response.json();
  }

  /**
   * Fetches a specific document from a collection
   */
  async getDocument(collection: string, documentId: string): Promise<any> {
    const token = await this.getValidToken();
    const url = `${FIRESTORE_BASE_URL}/${this.projectId}/databases/${encodeURIComponent(this.databaseId)}/documents/${collection}/${documentId}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 404) return null;
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Firestore GET Error: ${err}`);
    }

    return response.json();
  }
}

/**
 * Maps raw JSON to Firestore Value schema
 */
export function mapToFirestoreValue(data: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') fields[key] = { stringValue: value };
    else if (typeof value === 'number') fields[key] = { doubleValue: value };
    else if (typeof value === 'boolean') fields[key] = { booleanValue: value };
    else if (value instanceof Date) fields[key] = { timestampValue: value.toISOString() };
    else if (typeof value === 'object' && value !== null) fields[key] = { mapValue: { fields: mapToFirestoreValue(value) } };
  }
  return fields;
}
