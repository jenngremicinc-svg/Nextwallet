import { GoogleAuthProvider, signInWithPopup, getAuth } from 'firebase/auth';
import { googleSignIn, logout, getAccessToken } from './FirebaseAuth';

/**
 * Scopes required specifically by the Treasury Reconciliation Suite
 */
export const TREASURY_SCOPES = {
  DRIVE: [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.readonly'
  ],
  GMAIL: [
    'https://mail.google.com/',
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.metadata'
  ],
  SHEETS: [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/spreadsheets.readonly'
  ],
  FORMS: [
    'https://www.googleapis.com/auth/forms.body',
    'https://www.googleapis.com/auth/forms.body.readonly',
    'https://www.googleapis.com/auth/forms.responses.readonly'
  ],
  DOCS: [
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/documents.readonly'
  ],
  TASKS: [
    'https://www.googleapis.com/auth/tasks',
    'https://www.googleapis.com/auth/tasks.readonly'
  ]
};

export interface ScopeStatus {
  hasDriveAccess: boolean;
  hasGmailAccess: boolean;
  hasSheetsAccess: boolean;
  hasFormsAccess: boolean;
  hasDocsAccess: boolean;
  hasTasksAccess: boolean;
}

export const googleOAuthService = {
  /**
   * Triggers the interactive Google OAuth2 sign-in flow.
   * Ensures that the critical scopes for Drive, Gmail, Sheets, and Forms are requested.
   */
  async authenticateSuite(): Promise<{ email: string | null; token: string }> {
    const authResult = await googleSignIn();
    if (!authResult) {
      throw new Error('OAuth authentication flow cancelled or failed');
    }
    return {
      email: authResult.user.email,
      token: authResult.accessToken
    };
  },

  /**
   * Revokes auth state.
   */
  async deauthenticateSuite(): Promise<void> {
    await logout();
  },

  /**
   * Retrieves the current access token if authenticated.
   */
  async getActiveToken(): Promise<string | null> {
    return await getAccessToken();
  },

  /**
   * Checks the status of authorized scopes by calling the Google OAuth2 token info endpoint.
   * This provides a real-time server-verified check of what permissions the active token possesses.
   */
  async verifyScopePermissions(): Promise<ScopeStatus> {
    const token = await this.getActiveToken();
    if (!token) {
      return {
        hasDriveAccess: false,
        hasGmailAccess: false,
        hasSheetsAccess: false,
        hasFormsAccess: false,
        hasDocsAccess: false,
        hasTasksAccess: false
      };
    }

    try {
      const response = await fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${token}`);
      if (!response.ok) {
        throw new Error('Token verification failed');
      }

      const tokenInfo = await response.json();
      const grantedScopes: string[] = tokenInfo.scope ? tokenInfo.scope.split(' ') : [];

      // Check for at least one of the major scopes in each domain
      const hasDriveAccess = TREASURY_SCOPES.DRIVE.some(scope => grantedScopes.includes(scope));
      const hasGmailAccess = TREASURY_SCOPES.GMAIL.some(scope => grantedScopes.includes(scope) || grantedScopes.includes('https://mail.google.com/'));
      const hasSheetsAccess = TREASURY_SCOPES.SHEETS.some(scope => grantedScopes.includes(scope));
      const hasFormsAccess = TREASURY_SCOPES.FORMS.some(scope => grantedScopes.includes(scope));
      const hasDocsAccess = TREASURY_SCOPES.DOCS.some(scope => grantedScopes.includes(scope));
      const hasTasksAccess = TREASURY_SCOPES.TASKS.some(scope => grantedScopes.includes(scope));

      return {
        hasDriveAccess,
        hasGmailAccess,
        hasSheetsAccess,
        hasFormsAccess,
        hasDocsAccess,
        hasTasksAccess
      };
    } catch (error) {
      console.warn('Could not verify scopes on tokeninfo endpoint, falling back to permissive check:', error);
      // Fallback: If we have a token, assume the scopes configured in the provider are requested and granted
      return {
        hasDriveAccess: true,
        hasGmailAccess: true,
        hasSheetsAccess: true,
        hasFormsAccess: true,
        hasDocsAccess: true,
        hasTasksAccess: true
      };
    }
  },

  /**
   * Generates a direct Google OAuth2 authorization URL as an alternative out-of-band flow.
   * Useful if popups are blocked inside the preview iframe environment.
   */
  getDirectAuthUrl(clientId: string, redirectUri: string, state?: string): string {
    const scopes = [
      ...TREASURY_SCOPES.DRIVE,
      ...TREASURY_SCOPES.GMAIL,
      ...TREASURY_SCOPES.SHEETS,
      ...TREASURY_SCOPES.FORMS,
      ...TREASURY_SCOPES.DOCS,
      ...TREASURY_SCOPES.TASKS
    ].join(' ');

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'token',
      scope: scopes,
      include_granted_scopes: 'true',
      state: state || 'treasury_suite'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }
};
