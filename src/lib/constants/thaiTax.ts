// T017: Define Thai tax constants (2025)

export const TAX_BRACKETS = [
  { min: 0, max: 150000, rate: 0 },
  { min: 150001, max: 300000, rate: 0.05 },
  { min: 300001, max: 500000, rate: 0.10 },
  { min: 500001, max: 750000, rate: 0.15 },
  { min: 750001, max: 1000000, rate: 0.20 },
  { min: 1000001, max: 2000000, rate: 0.25 },
  { min: 2000001, max: 5000000, rate: 0.30 },
  { min: 5000001, max: Infinity, rate: 0.35 }
] as const;

export const TAX_LIMITS = {
  personalAllowance: 60000,
  spouseAllowance: 60000,
  childAllowance: 30000,
  childAllowanceMax: 500000,
  lifeInsurance: 100000,
  providentFund: 500000,
  elderCare: 200000,
  mortgageInterest: 100000,
  donationPercentage: 0.10
} as const;

export const DEFAULT_INFLATION_RATE = 0.025; // 2.5%
