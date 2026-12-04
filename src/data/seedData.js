export const BRANCHES = [
  { id: 'HQ-US', name: 'New York HQ', region: 'North America', baseCurrency: 'USD' },
  { id: 'EU-DE', name: 'Frankfurt Hub', region: 'Europe', baseCurrency: 'EUR' },
  { id: 'UK-LN', name: 'London Treasury', region: 'United Kingdom', baseCurrency: 'GBP' },
  { id: 'AP-IN', name: 'Bengaluru Ops', region: 'Asia-Pacific', baseCurrency: 'INR' },
  { id: 'AP-JP', name: 'Tokyo Entity', region: 'Asia-Pacific', baseCurrency: 'JPY' },
  { id: 'ME-AE', name: 'Dubai Clearing', region: 'Middle East', baseCurrency: 'AED' },
];

// Spot FX rates relative to 1 USD (Base Reporting Currency = USD)
export const SPOT_FX_TO_USD = {
  USD: 1.0,
  EUR: 1.085,
  GBP: 1.272,
  INR: 0.0119,
  JPY: 0.0066,
  AED: 0.2723,
};

export const CURRENCIES = Object.keys(SPOT_FX_TO_USD);

// Realistic initial transactions including a clear circular debt cycle (HQ-US -> EU-DE -> AP-IN -> HQ-US)
// plus an FX rate variance discrepancy and an unconfirmed counterparty receipt for audit testing.
export const RAW_INITIAL_TRANSACTIONS = [
  {
    id: 'TXN-2026-001',
    timestamp: '2026-12-01T09:14:00Z',
    fromBranch: 'HQ-US',
    toBranch: 'EU-DE',
    currency: 'EUR',
    amount: 50000,
    lockedFxToUsd: 1.08, // $54,000 USD
    reference: 'INV-EMEA-8812 // Cloud Infrastructure Licensing',
    counterpartyConfirmed: true,
    bankStatementUsd: 54000,
  },
  {
    id: 'TXN-2026-002',
    timestamp: '2026-12-01T14:32:00Z',
    fromBranch: 'EU-DE',
    toBranch: 'AP-IN',
    currency: 'INR',
    amount: 3781512.61,
    lockedFxToUsd: 0.0119, // $45,000 USD
    reference: 'INV-BLR-4409 // AI R&D Engineering Sprint',
    counterpartyConfirmed: true,
    bankStatementUsd: 45000,
  },
  {
    id: 'TXN-2026-003',
    timestamp: '2026-12-02T11:05:00Z',
    fromBranch: 'AP-IN',
    toBranch: 'HQ-US',
    currency: 'USD',
    amount: 40000,
    lockedFxToUsd: 1.0, // $40,000 USD -> Completes 3-way circular debt!
    reference: 'INV-US-1092 // Enterprise IP Royalty Allocation',
    counterpartyConfirmed: true,
    bankStatementUsd: 40000,
  },
  {
    id: 'TXN-2026-004',
    timestamp: '2026-12-02T16:48:00Z',
    fromBranch: 'UK-LN',
    toBranch: 'EU-DE',
    currency: 'GBP',
    amount: 20000,
    lockedFxToUsd: 1.27, // $25,400 USD
    reference: 'INV-LDN-7731 // Treasury Liquidity Swap',
    counterpartyConfirmed: true,
    bankStatementUsd: 24650, // Deliberate $750 bank clearing mismatch for reconciliation flagging
  },
  {
    id: 'TXN-2026-005',
    timestamp: '2026-12-03T08:20:00Z',
    fromBranch: 'AP-JP',
    toBranch: 'UK-LN',
    currency: 'JPY',
    amount: 3000000,
    lockedFxToUsd: 0.0066, // $19,800 USD
    reference: 'INV-TYO-5520 // Hardware Procurement Settlement',
    counterpartyConfirmed: false, // Unconfirmed by London Treasury
    bankStatementUsd: 19800,
  },
  {
    id: 'TXN-2026-006',
    timestamp: '2026-12-03T18:10:00Z',
    fromBranch: 'ME-AE',
    toBranch: 'AP-IN',
    currency: 'AED',
    amount: 60000,
    lockedFxToUsd: 0.2723, // $16,338 USD
    reference: 'INV-DXB-3104 // Regional Support Retainer',
    counterpartyConfirmed: true,
    bankStatementUsd: 16338,
  },
];