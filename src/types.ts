export enum AssetType {
  REAL_ESTATE = 'Real Estate',
  COMMODITY = 'Commodity',
  EQUITY = 'Equity',
  DEBT = 'Debt Instrument',
  CASH = 'Cash/Stablecoin'
}

export enum LoanStatus {
  ACTIVE = 'Active',
  PENDING = 'Pending',
  DEFAULTED = 'Defaulted',
  REPAID = 'Repaid'
}

export enum Jurisdiction {
  DELAWARE = 'Delaware',
  NEVADA = 'Nevada',
  OFFSHORE = 'Offshore'
}

export enum TokenStatus {
  ISSUED = 'ISSUED',
  PROVISIONED = 'PROVISIONED',
  ACTIVE = 'ACTIVE',
  REDEEMED = 'REDEEMED'
}

export enum AuditEventType {
  TRANSACTION_EXECUTED = 'TRANSACTION_EXECUTED',
  ASSET_ONBOARDED = 'ASSET_ONBOARDED',
  FACILITY_DRAW = 'FACILITY_DRAW',
  PAYOUT_DISTRIBUTED = 'PAYOUT_DISTRIBUTED',
  SYSTEM_ACCESS = 'SYSTEM_ACCESS',
  TOKEN_PROVISIONING = 'TOKEN_PROVISIONING',
  MINT = 'MINT',
  TRANSFER = 'TRANSFER',
  WATERFALL_DISTRIBUTION = 'WATERFALL_DISTRIBUTION',
  VISA_DIRECT_PUSH = 'VISA_DIRECT_PUSH',
  VISA_DIRECT_PULL = 'VISA_DIRECT_PULL',
  MARQETA_TOKENIZATION = 'MARQETA_TOKENIZATION',
  CARD_REVEAL_SENSITIVE = 'CARD_REVEAL_SENSITIVE'
}

// Added Asset interface
export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  jurisdiction: Jurisdiction;
  value: number;
  onChainAddress: string;
  custodian: string;
  documents: string[];
  trusteeApproval: boolean;
}

// Added Loan interface
export interface Loan {
  id: string;
  borrower: string;
  principal: number;
  interestRate: number;
  termMonths: number;
  collateralId: string;
  collateralType: string;
  jurisdiction: Jurisdiction;
  status: LoanStatus;
  startDate: string;
  remainingBalance: number;
  loanFacilityId: string;
}

// Added Payout interface
export interface Payout {
  id: string;
  poolId: string;
  amount: number;
  date: string;
  status: string;
  transactionHash: string;
}

// Added Pool interface
export interface Pool {
  id: string;
  name: string;
  description: string;
  totalAUM: number;
  tokenPrice: number;
  investors: number;
  notesIssued: number;
  capacity: number;
}

// Added MultiSigTransaction interface
export interface MultiSigTransaction {
  id: string;
  type: string;
  description: string;
  proposer: string;
  timestamp: string;
  requiredSignatures: number;
  currentSignatures: string[];
}

// Added Token interface
export interface Token {
  id: string;
  name: string;
  symbol: string;
  type: 'Fiduciary' | 'Asset' | 'Credit';
  supply: number;
  cusip: string;
  isin: string;
}

// Added InfrastructureEndpoint interface
export interface InfrastructureEndpoint {
  id: string;
  name: string;
  provider: string;
  url: string;
  status: 'Active' | 'Inactive';
  type: 'RPC' | 'Auth' | 'API' | 'Database' | 'Gateway';
  lastPing: string;
}

// Added CapTable interface
export interface CapTable {
  totalCommon: number;
  totalPreferred: number;
  parValue: number;
  asOfDate: string;
  shareholders: {
    name: string;
    commonShares: number;
    preferredShares: number;
    equityType: 'Investor' | 'Founder';
  }[];
}

// Added GeofenceZone and AccessAttempt interfaces
export interface GeofenceZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  allowed: boolean;
}

export interface AccessAttempt {
  id: string;
  ip: string;
  timestamp: string;
  status: 'ALLOWED' | 'BLOCKED';
  location: {
    lat: number;
    lng: number;
  };
}

export interface BiometricAuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  status: 'SUCCESS' | 'FAILURE';
  deviceInfo: string;
  userId: string;
}

export interface SecurityInterest {
  id: string;
  type: 'UCC-1' | 'UCC-9';
  jurisdiction: Jurisdiction;
  filingDate: string;
  referenceNumber: string;
  status: 'SECURED' | 'PERFECTED' | 'PENDING';
}

export interface AuditEnvelope {
  id: string;
  type: AuditEventType;
  timestamp: string;
  txHash: string;
  blockNumber: number;
  network: string;
  gasUsed: string;
  origin: string; 
  destination: string; 
  amount: string;
  tokenSymbol?: string;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
  cafAgentId: string;
  metadata?: Record<string, any>;
}

export interface DebtInstrument {
  id: string;
  cusip: string;
  isin: string;
  lei: string;
  tokenName: string;
  name: string;
  tranche: 'SUPER-SENIOR' | 'SENIOR' | 'SECURED' | 'JUNIOR' | 'RESIDUAL';
  principal: number;
  unitsMinted: number;
  coupon: number;
  decimals: number;
  mintDate: string;
  maturityDate: string;
  status: 'Active' | 'Matured' | 'Defaulted' | 'Pending';
  tenorMonths: number;
  securityProfile: 'Senior' | 'Mezzanine' | 'Junior' | 'Subordinated';
  jurisdiction: Jurisdiction;
  txHash: string;
  destinationAddress: string;
  lifecycleStatus: TokenStatus;
  deployedBy: string;
  gatewayEndpoint: string;
  securityInterests?: SecurityInterest[];
}

export interface PayoutTransaction {
  id: string;
  cardId: string;
  type: string;
  timestamp: string;
  amount?: number;
  currency?: 'USD';
  status: string;
  mcc?: string;
  details: Record<string, any>;
}

export const MCC_CODES: Record<string, string> = {
  '5411': 'Grocery Stores',
  '5812': 'Restaurants',
  '4812': 'Telecommunication Services',
  '7399': 'Business Services',
};

export interface TokenHolder {
  id: string;
  name: string;
  email: string;
  walletAddress: string;
  kycStatus: 'verified' | 'pending' | 'failed';
  isAccredited: boolean;
  holdings: { symbol: string, amount: number }[];
  totalValue: number;
}

export interface PayoutCard {
  id: string;
  lastFour: string;
  holder: string;
  balance: number;
  status: 'Active' | 'Suspended' | 'Provisioning';
  pockets: { id: string, name: string, balance: number, lastUpdated: string }[];
}

export interface UserState {
  role: 'Admin' | 'Investor' | 'Auditor' | 'CAF Agent';
  isVerified: boolean;
  walletConnected: boolean;
  walletAddress?: string;
  entityName: string; 
  cafAgentId: string;
}

// Added CreditProduct interface
export interface CreditProduct {
  token: string;
  parent_product_token?: string;
  card_product_tokens: string[];
  name: string;
  description: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'REJECTED';
  created_time: string;
  updated_time: string;
  classification: string;
  product_type: string;
  product_sub_type: string;
  currency_code: string;
  credit_line: {
    min: number;
    max: number;
  };
  usage: string[];
  min_payment_percentage: number;
  min_payment_flat_amount: number;
  min_payment_calculation: {
    include_past_due_amount: boolean;
    include_overlimit_amount: boolean;
    min_payment_percentage: {
      percentage_of_balance: number;
      include_interest_charged: boolean;
      include_fees_charged: any[];
    };
    min_payment_flat_amount: number;
  };
  payment_allocation_order: string[];
  interest_calculation: {
    method: string;
    day_count: string;
    interest_application: string[];
    minimum_interest: number;
    interest_on_grace_reactivation: string;
    grace_days_application: string;
    exclude_tran_types: string[];
  };
  config: {
    billing_cycle_day: number;
    payment_due_day: number;
  };
}

// Added CircleWalletSet interface
export interface CircleWalletSet {
  id: string;
  name: string;
  wallets: {
    id: string;
    blockchain: 'MONAD' | 'MATIC-AMOY';
    address: string;
    balance: number;
    currency: 'USDC';
  }[];
}

// Added Delegate interface
export interface Delegate {
  id: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
}

// Added FacilityTransaction interface
export interface FacilityTransaction {
  id: string;
  type: 'DRAW' | 'REPAYMENT';
  amount: number;
  date: string;
  relatedNoteId?: string;
  status: 'SETTLED' | 'PENDING';
}

// Visa Direct & Marqeta Specific
export interface VisaPaymentRequest {
  amount: number;
  recipientPan: string;
  senderName: string;
  referenceId: string;
}

export interface MarqetaTokenizationRequest {
  pan: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  zip: string;
}
export interface CorporateResolution {
  id: string;
  entityName: string;
  registrationState: string;
  managingOfficer: string;
  capacity: 'Managing Officer' | 'Fiduciary Trustee';
  purpose: string;
  amount: number;
  beneficiary: string;
  fundingSource: string;
  imadOmad?: string;
  ratifiedAt: string;
  status: 'DRAFT' | 'RATIFIED' | 'REVOKED';
  signature?: string;
}

export interface Order {
  orderId: string;
  buyer: {
    name: string;
    email: string;
    phone?: string;
  };
  address: {
    line1: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  cart?: {
    items: {
      productId: string;
      name: string;
      quantity: number;
      price: number;
    }[];
  };
  product?: {
    id: string;
    name: string;
    description: string;
  };
  totalCost: number;
  subtotal: number;
  gatewayInformation: {
    provider: string;
    transactionId: string;
    status: string;
  };
  timestamp: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
}
