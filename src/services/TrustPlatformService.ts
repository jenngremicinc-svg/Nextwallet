export interface TrustEntity {
  id: string;
  name: string;
  grantor: string;
  trustee: string;
  protector: string;
  jurisdiction: string;
  status: 'ACTIVE' | 'PENDING_FORMATION' | 'AMENDED' | 'TERMINATED';
  formationDate: string;
  totalAssetValue: number;
  auditHash: string;
}

export interface Beneficiary {
  id: string;
  trustId: string;
  name: string;
  relationship: string;
  ownershipPercentage: number;
  vestingSchedule: string;
  distributionRule: string;
  status: 'ACTIVE' | 'PENDING_VERIFICATION';
}

export interface TrustAsset {
  id: string;
  trustId: string;
  assetName: string;
  assetType: 'CASH' | 'SECURITIES' | 'REAL_ESTATE' | 'DIGITAL_ASSETS' | 'IP_RIGHTS';
  valuation: number;
  custodian: string;
  acquisitionDate: string;
  ledgerAccountCode: string;
}

export interface TrustDocument {
  id: string;
  trustId: string;
  title: string;
  category: 'DEED' | 'IDENTIFICATION' | 'SIGNED_AGREEMENT' | 'TAX_REPORT';
  version: string;
  uploadedAt: string;
  checksum: string;
}

export interface TrustDistribution {
  id: string;
  trustId: string;
  beneficiaryId: string;
  amount: number;
  currency: string;
  status: 'PENDING_APPROVAL' | 'PROCESSED' | 'FAILED';
  paymentRail: string;
  timestamp: string;
  auditHash: string;
}

class TrustPlatformEngine {
  private trusts: Map<string, TrustEntity> = new Map();
  private beneficiaries: Map<string, Beneficiary[]> = new Map();
  private assets: Map<string, TrustAsset[]> = new Map();
  private documents: Map<string, TrustDocument[]> = new Map();
  private distributions: TrustDistribution[] = [];

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData() {
    const tId = 'TRST-2026-001';
    this.trusts.set(tId, {
      id: tId,
      name: 'Sovereign Family Dynasty Trust Alpha',
      grantor: 'Alexander Vance',
      trustee: 'Centurion Fiduciary Services LLC',
      protector: 'Vanguard Trust Oversight Council',
      jurisdiction: 'Delaware / Cayman Islands',
      status: 'ACTIVE',
      formationDate: '2025-01-15',
      totalAssetValue: 24500000.00,
      auditHash: '0x9b4e2c1a8f7d3e6b5a4c3f2e1d0c9b8a'
    });

    this.beneficiaries.set(tId, [
      { id: 'BEN-101', trustId: tId, name: 'Victoria Vance', relationship: 'Primary Heir', ownershipPercentage: 50, vestingSchedule: 'Immediate Distribution Rights', distributionRule: 'Quarterly Net Income Yield', status: 'ACTIVE' },
      { id: 'BEN-102', trustId: tId, name: 'Vance Family Foundation', relationship: 'Philanthropic Beneficiary', ownershipPercentage: 50, vestingSchedule: 'Annual Endowment Vesting', distributionRule: 'Annual 5% Charitable Grant', status: 'ACTIVE' }
    ]);

    this.assets.set(tId, [
      { id: 'AST-501', trustId: tId, name: 'JPM Treasury Reserve Portfolio', assetType: 'CASH', valuation: 14500000, custodian: 'JPMorgan Chase & Co.', acquisitionDate: '2025-01-15', ledgerAccountCode: '1010' },
      { id: 'AST-502', trustId: tId, name: 'Manhattan Commercial Real Estate Equity', assetType: 'REAL_ESTATE', valuation: 8000000, custodian: 'Centurion Custody Vault', acquisitionDate: '2025-03-10', ledgerAccountCode: '1020' },
      { id: 'AST-503', trustId: tId, name: 'Tokenized Patent IP & Sovereign Tech', assetType: 'DIGITAL_ASSETS', valuation: 2000000, custodian: 'Sovereign Digital Asset Registry', acquisitionDate: '2025-06-01', ledgerAccountCode: '1030' }
    ]);

    this.documents.set(tId, [
      { id: 'DOC-901', trustId: tId, title: 'Executed Trust Deed & Indenture', category: 'DEED', version: 'v1.4', uploadedAt: '2025-01-15T10:00:00Z', checksum: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa9d649284abf4def843b0f51' },
      { id: 'DOC-902', trustId: tId, title: 'Grantor Verification & KYC Records', category: 'IDENTIFICATION', version: 'v1.0', uploadedAt: '2025-01-15T10:05:00Z', checksum: 'sha256:3a7629b31f01c62f4b238f921a97d4c1f9b3e218274092b7c628189312784b12' }
    ]);
  }

  public getAllTrusts(): TrustEntity[] {
    return Array.from(this.trusts.values());
  }

  public getTrustById(id: string): { trust: TrustEntity; beneficiaries: Beneficiary[]; assets: TrustAsset[]; documents: TrustDocument[] } | null {
    const trust = this.trusts.get(id);
    if (!trust) return null;
    return {
      trust,
      beneficiaries: this.beneficiaries.get(id) || [],
      assets: this.assets.get(id) || [],
      documents: this.documents.get(id) || []
    };
  }

  public createTrust(data: Omit<TrustEntity, 'id' | 'totalAssetValue' | 'auditHash'>): TrustEntity {
    const id = `TRST-2026-${String(this.trusts.size + 1).padStart(3, '0')}`;
    const newTrust: TrustEntity = {
      ...data,
      id,
      totalAssetValue: 0,
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}`
    };
    this.trusts.set(id, newTrust);
    this.beneficiaries.set(id, []);
    this.assets.set(id, []);
    this.documents.set(id, []);
    return newTrust;
  }

  public addAsset(trustId: string, asset: Omit<TrustAsset, 'id'>): TrustAsset {
    const list = this.assets.get(trustId) || [];
    const newAsset: TrustAsset = {
      ...asset,
      id: `AST-${Math.floor(100 + Math.random() * 900)}`
    };
    list.push(newAsset);
    this.assets.set(trustId, list);

    // Update total asset valuation
    const trust = this.trusts.get(trustId);
    if (trust) {
      trust.totalAssetValue = list.reduce((sum, a) => sum + a.valuation, 0);
    }

    return newAsset;
  }

  public addBeneficiary(trustId: string, ben: Omit<Beneficiary, 'id'>): Beneficiary {
    const list = this.beneficiaries.get(trustId) || [];
    const newBen: Beneficiary = {
      ...ben,
      id: `BEN-${Math.floor(100 + Math.random() * 900)}`
    };
    list.push(newBen);
    this.beneficiaries.set(trustId, list);
    return newBen;
  }

  public recordDistribution(dist: Omit<TrustDistribution, 'id' | 'timestamp' | 'auditHash'>): TrustDistribution {
    const newDist: TrustDistribution = {
      ...dist,
      id: `DIST-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      auditHash: `0x${Math.random().toString(16).substring(2, 15)}`
    };
    this.distributions.unshift(newDist);
    return newDist;
  }

  public getDistributions(): TrustDistribution[] {
    return this.distributions;
  }
}

export const trustPlatformEngine = new TrustPlatformEngine();
