export interface CloudflareMatrixService {
  id: string;
  name: string;
  compatibility: 'COMPATIBLE' | 'INCOMPATIBLE';
}

export interface CloudflareMatrixResponse {
  status: 'ACTIVE' | 'INVALID' | 'API_ERROR';
  message: string;
  matrix: CloudflareMatrixService[];
}

export interface CloudflareZone {
  id: string;
  name: string;
  status: string;
  plan?: { name: string };
}

export interface CloudflareZeroTrustData {
  policies: Array<{ id: string; name: string; action: string; requirement: string }>;
  activeSessions: number;
  blockedAttempts24h: number;
}

export const cloudflareService = {
  async fetchCompatibilityMatrix(): Promise<CloudflareMatrixResponse> {
    const response = await fetch('/api/cloudflare/compatibility');
    if (!response.ok) {
        throw new Error('Failed to fetch Cloudflare matrix');
    }
    return response.json();
  },
  async fetchZones(): Promise<{ success: boolean; zones: CloudflareZone[]; message?: string }> {
    const response = await fetch('/api/cloudflare/zones');
    if (!response.ok) throw new Error('Failed to fetch Cloudflare zones');
    return response.json();
  },
  async fetchZeroTrust(): Promise<{ success: boolean } & CloudflareZeroTrustData> {
    const response = await fetch('/api/cloudflare/zero-trust');
    if (!response.ok) throw new Error('Failed to fetch Cloudflare zero trust data');
    return response.json();
  }
};
