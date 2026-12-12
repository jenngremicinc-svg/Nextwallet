import { Asset, AssetType, Loan, LoanStatus, Payout, Jurisdiction, DebtInstrument, TokenStatus, Pool, MultiSigTransaction, Token, InfrastructureEndpoint, CapTable, TokenHolder, CreditProduct, CircleWalletSet, FacilityTransaction, PayoutTransaction } from './types';

export const CAF_AGENT_ID = import.meta.env?.VITE_CAF_AGENT_ID || '031663709';

// Client-safe public/non-secret configuration sourced strictly from Vite environment variables.
// Sensitive API keys (Circle, Evervault, Kaleido, QuickNode private keys) belong exclusively on the backend.
export const SECURE_CONFIG = {
  QUICKNODE_RPC: import.meta.env?.VITE_QUICKNODE_RPC_URL || '',
  QUICKNODE_WSS: import.meta.env?.VITE_QUICKNODE_WSS_URL || '',
  QUICKNODE_API_KEY: import.meta.env?.VITE_QUICKNODE_PUBLIC_ID || 'UNCONFIGURED',
  CIRCLE_API_KEY: '',
  EVERVAULT_KEY: '',
  EVERVAULT_APP_ID: import.meta.env?.VITE_EVERVAULT_APP_ID || '',
  EVERVAULT_ENCRYPT_URL: 'https://api.evervault.com/encrypt',
  SUPABASE_URL: import.meta.env?.VITE_SUPABASE_URL || '',
  KALEIDO_API_KEY: '',
  KALEIDO_ENVIRONMENT_ID: import.meta.env?.VITE_KALEIDO_ENVIRONMENT_ID || '',
  KALEIDO_CONSORTIUM_ID: import.meta.env?.VITE_KALEIDO_CONSORTIUM_ID || '',
  VISA_MERCHANT_ID: import.meta.env?.VITE_VISA_MERCHANT_ID || '',
  VISA_TOKEN_REQUESTOR_ID: import.meta.env?.VITE_VISA_TOKEN_REQUESTOR_ID || '',
  CAS_NAME: import.meta.env?.VITE_CAS_NAME || 'jgarcia_remic_ops',
  CAS_MID: import.meta.env?.VITE_CAS_MID || '',
  CAS_TERMINAL_ID: import.meta.env?.VITE_CAS_TERMINAL_ID || '',
  CREDIT_GATEWAY: import.meta.env?.VITE_CREDIT_GATEWAY_ID || 'UNCONFIGURED',
  INFURA_GAS_API: '',
  DELAWARE_TAX_ID: import.meta.env?.VITE_DELAWARE_TAX_ID || '',
  DE_ADDRESS: '1209 Orange St, Wilmington DE 19801',
  NV_ADDRESS: '8200 Offenhauser Dr, Reno NV 89511',
  SCA_ADDRESS_1: import.meta.env?.VITE_SCA_ADDRESS_1 || ''
};

export const liveCapTable: CapTable = {
  totalCommon: 0,
  totalPreferred: 0,
  parValue: 1.00,
  asOfDate: new Date().toISOString().split('T')[0],
  shareholders: []
};

export const liveAssets: Asset[] = [];

export const liveCircleBalances: any[] = [];

export const liveTokenHolders: TokenHolder[] = [];

export const liveDebtInstruments: DebtInstrument[] = [];

export const liveInfrastructure: InfrastructureEndpoint[] = [];
export const liveTokens: Token[] = [];
export const liveLoans: Loan[] = [];
export const livePayouts: Payout[] = [];
export const livePools: Pool[] = [];
export const liveMultiSigQueue: MultiSigTransaction[] = [];
export const liveCreditProducts: CreditProduct[] = [];
export const liveWalletSets: CircleWalletSet[] = [];
export const liveFacilityTransactions: FacilityTransaction[] = [];
export const livePayoutTransactions: PayoutTransaction[] = [];
export const securityIncidents: any[] = [];
