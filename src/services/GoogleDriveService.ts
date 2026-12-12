import { getAccessToken } from './FirebaseAuth';

const BACKUP_FOLDER_NAME = 'Treasury Fiduciary Backups';

export const googleDriveService = {
  /**
   * Retrieves the ID of the backup folder, creating it if it doesn't exist.
   */
  async getOrCreateBackupFolder(): Promise<string> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    // 1. Check if folder exists
    const q = encodeURIComponent(`name='${BACKUP_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&spaces=drive`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!searchRes.ok) throw new Error('Failed to search Drive for backup folder');
    const searchData = await searchRes.json();
    
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    // 2. Create if not exists
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: BACKUP_FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder'
      })
    });
    
    if (!createRes.ok) throw new Error('Failed to create backup folder');
    const createData = await createRes.json();
    return createData.id;
  },

  /**
   * Uploads a text-based file (report, log, certificate) to the backup folder.
   */
  async backupDocument(name: string, content: string, mimeType: string = 'text/plain'): Promise<{ id: string, webViewLink: string }> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const folderId = await this.getOrCreateBackupFolder();

    const metadata = {
      name,
      parents: [folderId]
    };

    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      `Content-Type: ${mimeType}\r\n\r\n` +
      content +
      closeDelimiter;

    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartRequestBody
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Upload error', errorText);
      throw new Error(`Failed to upload document to Drive: ${res.statusText}`);
    }

    return await res.json();
  },

  /**
   * Initiates a standard audit report backup
   */
  async syncAuditReport(reportData: any): Promise<void> {
    const timestamp = new Date().toISOString();
    const fileName = `Audit_Report_${timestamp}.json`;
    await this.backupDocument(fileName, JSON.stringify(reportData, null, 2), 'application/json');
  },

  /**
   * Initiates a security log backup
   */
  async syncSecurityLogs(logs: string[]): Promise<void> {
    const timestamp = new Date().toISOString();
    const fileName = `Security_Log_${timestamp}.txt`;
    await this.backupDocument(fileName, logs.join('\n'));
  },

  /**
   * Initiates a fiduciary certificate backup
   */
  async syncFiduciaryCertificate(certificateHtml: string): Promise<void> {
    const timestamp = new Date().toISOString();
    const fileName = `Fiduciary_Certificate_${timestamp}.html`;
    await this.backupDocument(fileName, certificateHtml, 'text/html');
  }
};
