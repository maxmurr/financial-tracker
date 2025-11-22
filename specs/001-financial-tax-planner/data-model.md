# Data Model

**Feature**: Financial & Tax Planner
**Date**: 2025-11-22
**Status**: Phase 1 Design

## Overview

This document defines the core entities, their fields, relationships, validation rules, and state transitions for the Financial & Tax Planner application. All data is stored client-side in IndexedDB with localStorage fallback.

---

## Entity Diagrams

```
┌─────────────────┐
│  CashFlowProfile│
├─────────────────┤
│ id              │
│ monthlyIncome   │
│ expenses        │
│ debt            │
│ investments     │
│ (calculated)    │
│ updatedAt       │
└─────────────────┘

┌─────────────────┐
│  TaxCalculation │
├─────────────────┤
│ id              │
│ year            │
│ annualIncome    │
│ deductions      │◄──┐
│ (calculated)    │   │
│ updatedAt       │   │
└─────────────────┘   │
                      │
                 ┌────┴──────┐
                 │ Deduction │
                 ├───────────┤
                 │ type      │
                 │ amount    │
                 │ limit     │
                 └───────────┘

┌─────────────────┐
│ RetirementPlan  │
├─────────────────┤
│ id              │
│ currentAge      │
│ retirementAge   │
│ lifeExpectancy  │
│ monthlySavings  │
│ returnRate      │
│ assetAllocation │◄──┐
│ (calculated)    │   │
│ updatedAt       │   │
└─────────────────┘   │
                      │
                 ┌────┴──────────┐
                 │ AssetCategory │
                 ├───────────────┤
                 │ type          │
                 │ amount        │
                 │ percentage    │
                 └───────────────┘
```

---

## Entity Definitions

### 1. CashFlowProfile

**Description**: Represents a user's monthly financial allocation and health metrics.

**Fields**:

| Field | Type | Required | Default | Validation | Description |
|-------|------|----------|---------|------------|-------------|
| `id` | string | Yes | UUID | - | Unique identifier |
| `userId` | string | Yes | 'default' | - | User identifier (single-user: 'default') |
| `monthlyIncome` | number | Yes | 0 | > 0, <= 10000000 | Monthly income in THB |
| `expenses` | number | Yes | 0 | >= 0, <= monthlyIncome | Monthly expense allocation |
| `debt` | number | Yes | 0 | >= 0, <= monthlyIncome | Monthly debt payment |
| `investments` | number | Yes | 0 | >= 0, <= monthlyIncome | Monthly investment/savings |
| `createdAt` | Date | Yes | now() | - | Creation timestamp |
| `updatedAt` | Date | Yes | now() | - | Last update timestamp |

**Calculated Fields** (not stored):

| Field | Type | Formula | Description |
|-------|------|---------|-------------|
| `remainingCash` | number | `monthlyIncome - expenses - debt - investments` | Cash left after allocations |
| `financialHealthScore` | number | See [Research 3](./research.md#3-financial-health-score-algorithm) | 0-100 score |
| `debtToEquityRatio` | number | `(debt / (monthlyIncome - debt)) * 100` | D/E ratio percentage |
| `savingRatio` | number | `(investments / monthlyIncome) * 100` | Savings percentage |
| `healthCategory` | string | Based on score: 80-100='Excellent', 60-79='Good', 40-59='Fair', <40='Poor' | Category label |

**Validation Rules**:
1. `expenses + debt + investments <= monthlyIncome` (total allocations cannot exceed income)
2. All monetary values must be non-negative
3. `monthlyIncome` must be positive (cannot calculate ratios with zero income)

**TypeScript Definition**:
```typescript
export interface CashFlowProfile {
  id: string;
  userId: string;
  monthlyIncome: number;
  expenses: number;
  debt: number;
  investments: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CashFlowMetrics extends CashFlowProfile {
  remainingCash: number;
  financialHealthScore: number;
  debtToEquityRatio: number;
  savingRatio: number;
  healthCategory: 'Excellent' | 'Good' | 'Fair' | 'Poor';
}
```

**State Transitions**:
- CREATE: User enters monthly income → enables allocation inputs
- UPDATE: User adjusts sliders → recalculates metrics in real-time (<500ms)
- DELETE: User clears data → resets to defaults (income=0)

---

### 2. TaxCalculation

**Description**: Represents a user's annual tax situation with deductions and liability.

**Fields**:

| Field | Type | Required | Default | Validation | Description |
|-------|------|----------|---------|------------|-------------|
| `id` | string | Yes | UUID | - | Unique identifier |
| `userId` | string | Yes | 'default' | - | User identifier |
| `year` | number | Yes | current year | >= 2025 | Tax year |
| `annualIncome` | number | Yes | 0 | > 0, <= 100000000 | Annual gross income |
| `personalDeduction` | number | Yes | 60000 | Fixed 60000 | Personal allowance |
| `spouseCount` | number | Yes | 0 | 0 or 1 | Number of spouses |
| `childCount` | number | Yes | 0 | >= 0, <= 20 | Number of children |
| `lifeInsurance` | number | Yes | 0 | >= 0, <= 100000 | Life insurance premium |
| `healthInsurance` | number | Yes | 0 | >= 0 | Health insurance premium |
| `providentFund` | number | Yes | 0 | >= 0, <= 500000 | Provident fund contribution |
| `socialSecurity` | number | Yes | 0 | >= 0 | Social security contribution |
| `rmf` | number | Yes | 0 | >= 0 | RMF contribution |
| `ssf` | number | Yes | 0 | >= 0 | SSF contribution |
| `elderlyCare` | number | Yes | 0 | >= 0, <= 200000 | Elderly care expenses |
| `mortgageInterest` | number | Yes | 0 | >= 0, <= 100000 | Mortgage interest |
| `donations` | number | Yes | 0 | >= 0 | Donation amount |
| `createdAt` | Date | Yes | now() | - | Creation timestamp |
| `updatedAt` | Date | Yes | now() | - | Last update timestamp |

**Calculated Fields**:

| Field | Type | Formula | Description |
|-------|------|---------|-------------|
| `spouseDeduction` | number | `spouseCount * 60000` | Spouse allowance |
| `childDeduction` | number | `min(childCount * 30000, 500000)` | Child allowance (capped) |
| `totalInsuranceDeduction` | number | `min(lifeInsurance, 100000) + healthInsurance` | Insurance deductions |
| `totalFundDeduction` | number | `min(providentFund + rmf + ssf, 500000)` | Fund deductions (capped) |
| `donationDeduction` | number | `min(donations, netIncome * 0.1)` | Donation deduction (max 10% net) |
| `totalDeductions` | number | Sum of all deductions | Total deductions |
| `netTaxableIncome` | number | `max(annualIncome - totalDeductions, 0)` | Income after deductions |
| `taxLiability` | number | Progressive tax calculation | Total tax owed |
| `marginalRate` | number | Tax bracket percentage | User's tax bracket |
| `effectiveRate` | number | `(taxLiability / annualIncome) * 100` | Average tax rate |

**Validation Rules**:
1. `providentFund + rmf + ssf <= 500000` (fund deduction cap)
2. `lifeInsurance <= 100000` (life insurance cap)
3. `elderlyCare <= 200000` (elderly care cap)
4. `mortgageInterest <= 100000` (mortgage interest cap)
5. `donations <= netIncome * 0.1` (donation must be <= 10% of net income)
6. All deductions must be non-negative

**TypeScript Definition**:
```typescript
export interface TaxCalculation {
  id: string;
  userId: string;
  year: number;
  annualIncome: number;
  personalDeduction: number;
  spouseCount: 0 | 1;
  childCount: number;
  lifeInsurance: number;
  healthInsurance: number;
  providentFund: number;
  socialSecurity: number;
  rmf: number;
  ssf: number;
  elderlyCare: number;
  mortgageInterest: number;
  donations: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxResult extends TaxCalculation {
  spouseDeduction: number;
  childDeduction: number;
  totalInsuranceDeduction: number;
  totalFundDeduction: number;
  donationDeduction: number;
  totalDeductions: number;
  netTaxableIncome: number;
  taxLiability: number;
  marginalRate: number;
  effectiveRate: number;
  optimizationTips: TaxTip[];
}

export interface TaxTip {
  category: string;
  suggestion: string;
  potentialSaving: number;
}
```

**State Transitions**:
- CREATE: User enters annual income → enables deduction inputs
- UPDATE: User adds deduction → validates against limits → recalculates tax
- OPTIMIZE: System analyzes inputs → generates tips (e.g., "Increase RMF by 50K to save 15K tax")

---

### 3. RetirementPlan

**Description**: Represents a user's retirement projection with wealth accumulation.

**Fields**:

| Field | Type | Required | Default | Validation | Description |
|-------|------|----------|---------|------------|-------------|
| `id` | string | Yes | UUID | - | Unique identifier |
| `userId` | string | Yes | 'default' | - | User identifier |
| `currentAge` | number | Yes | 30 | >= 18, <= 100 | Current age |
| `retirementAge` | number | Yes | 60 | > currentAge, <= 100 | Target retirement age |
| `lifeExpectancy` | number | Yes | 85 | > retirementAge, <= 120 | Expected lifespan |
| `monthlySavings` | number | Yes | 0 | >= 0, <= 1000000 | Monthly savings amount |
| `expectedReturnRate` | number | Yes | 3 | >= -10, <= 20 | Annual return % |
| `inflationAdjusted` | boolean | Yes | false | - | Real value toggle |
| `stocks` | number | Yes | 0 | >= 0 | Stock/equity allocation |
| `funds` | number | Yes | 0 | >= 0 | RMF/SSF/PVD allocation |
| `cash` | number | Yes | 0 | >= 0 | Cash equivalent allocation |
| `createdAt` | Date | Yes | now() | - | Creation timestamp |
| `updatedAt` | Date | Yes | now() | - | Last update timestamp |

**Calculated Fields**:

| Field | Type | Formula | Description |
|-------|------|---------|-------------|
| `yearsToRetirement` | number | `retirementAge - currentAge` | Accumulation period |
| `retirementYears` | number | `lifeExpectancy - retirementAge` | Withdrawal period |
| `totalInvested` | number | `monthlySavings * 12 * yearsToRetirement` | Total contributions |
| `projectedWealth` | number | Compound interest formula | Wealth at retirement |
| `targetWealth` | number | 4% rule: `monthlyExpenses * 12 * 25` | Needed retirement corpus |
| `gap` | number | `projectedWealth - targetWealth` | Surplus or shortfall |
| `gapStatus` | string | 'surplus' if gap > 0, else 'shortfall' | Gap category |
| `stockPercentage` | number | `(stocks / totalAllocated) * 100` | Stock % |
| `fundPercentage` | number | `(funds / totalAllocated) * 100` | Fund % |
| `cashPercentage` | number | `(cash / totalAllocated) * 100` | Cash % |

**Validation Rules**:
1. `retirementAge > currentAge` (cannot retire in the past)
2. `lifeExpectancy > retirementAge` (must live past retirement)
3. `stocks + funds + cash` should sum to meaningful total (informational, not enforced)
4. `expectedReturnRate` should be reasonable (-10% to 20%)
5. Age values must be integers

**TypeScript Definition**:
```typescript
export interface RetirementPlan {
  id: string;
  userId: string;
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  monthlySavings: number;
  expectedReturnRate: number;
  inflationAdjusted: boolean;
  stocks: number;
  funds: number;
  cash: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface RetirementProjection extends RetirementPlan {
  yearsToRetirement: number;
  retirementYears: number;
  totalInvested: number;
  projectedWealth: number;
  targetWealth: number;
  gap: number;
  gapStatus: 'surplus' | 'shortfall';
  stockPercentage: number;
  fundPercentage: number;
  cashPercentage: number;
  wealthTimeline: WealthDataPoint[];
}

export interface WealthDataPoint {
  age: number;
  year: number;
  wealth: number;
  phase: 'accumulation' | 'withdrawal';
}
```

**State Transitions**:
- CREATE: User enters age parameters → validates age logic → enables savings input
- UPDATE: User changes savings/return → recalculates projection → updates gap analysis
- TOGGLE: User enables inflation adjustment → converts nominal to real values
- REBALANCE: User adjusts asset allocation → updates percentages (must sum to 100%)

---

## Storage Schema (IndexedDB)

### Database Name
`financial-tracker-db`

### Version
`1`

### Object Stores

```typescript
const schema = {
  cashFlow: '&id, userId, updatedAt',
  taxData: '&id, userId, year, updatedAt',
  retirement: '&id, userId, updatedAt'
};
```

**Indexes**:
- Primary key: `id` (UUID)
- Secondary indexes: `userId`, `updatedAt` (for future multi-user support or historical tracking)

**Dexie.js Implementation**:
```typescript
import Dexie, { Table } from 'dexie';

export class FinancialTrackerDB extends Dexie {
  cashFlow!: Table<CashFlowProfile, string>;
  taxData!: Table<TaxCalculation, string>;
  retirement!: Table<RetirementPlan, string>;

  constructor() {
    super('financial-tracker-db');
    this.version(1).stores({
      cashFlow: '&id, userId, updatedAt',
      taxData: '&id, userId, year, updatedAt',
      retirement: '&id, userId, updatedAt'
    });
  }
}

export const db = new FinancialTrackerDB();
```

---

## Validation Schemas (Zod)

### CashFlowSchema
```typescript
import { z } from 'zod';

export const cashFlowSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().default('default'),
  monthlyIncome: z.number().positive().max(10000000),
  expenses: z.number().nonnegative(),
  debt: z.number().nonnegative(),
  investments: z.number().nonnegative(),
  createdAt: z.date(),
  updatedAt: z.date()
}).refine(
  (data) => data.expenses + data.debt + data.investments <= data.monthlyIncome,
  { message: 'รวมค่าใช้จ่ายเกินรายได้ (Total allocations exceed income)', path: ['expenses'] }
);
```

### TaxSchema
```typescript
export const taxSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().default('default'),
  year: z.number().int().min(2025),
  annualIncome: z.number().positive().max(100000000),
  personalDeduction: z.number().default(60000),
  spouseCount: z.union([z.literal(0), z.literal(1)]),
  childCount: z.number().int().nonnegative().max(20),
  lifeInsurance: z.number().nonnegative().max(100000),
  healthInsurance: z.number().nonnegative(),
  providentFund: z.number().nonnegative(),
  rmf: z.number().nonnegative(),
  ssf: z.number().nonnegative(),
  socialSecurity: z.number().nonnegative(),
  elderlyCare: z.number().nonnegative().max(200000),
  mortgageInterest: z.number().nonnegative().max(100000),
  donations: z.number().nonnegative(),
  createdAt: z.date(),
  updatedAt: z.date()
}).refine(
  (data) => data.providentFund + data.rmf + data.ssf <= 500000,
  { message: 'รวมกองทุนเกิน 500,000฿ (Total fund contributions exceed 500K limit)', path: ['providentFund'] }
);
```

### RetirementSchema
```typescript
export const retirementSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().default('default'),
  currentAge: z.number().int().min(18).max(100),
  retirementAge: z.number().int().max(100),
  lifeExpectancy: z.number().int().max(120),
  monthlySavings: z.number().nonnegative().max(1000000),
  expectedReturnRate: z.number().min(-10).max(20),
  inflationAdjusted: z.boolean().default(false),
  stocks: z.number().nonnegative(),
  funds: z.number().nonnegative(),
  cash: z.number().nonnegative(),
  createdAt: z.date(),
  updatedAt: z.date()
}).refine(
  (data) => data.retirementAge > data.currentAge,
  { message: 'อายุเกษียณต้องมากกว่าอายุปัจจุบัน (Retirement age must be greater than current age)', path: ['retirementAge'] }
).refine(
  (data) => data.lifeExpectancy > data.retirementAge,
  { message: 'อายุขัยต้องมากกว่าอายุเกษียณ (Life expectancy must be greater than retirement age)', path: ['lifeExpectancy'] }
);
```

---

## Constants

### Thai Tax Brackets (2025)
```typescript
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
```

### Tax Deduction Limits
```typescript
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
```

### Default Inflation Rate
```typescript
export const DEFAULT_INFLATION_RATE = 0.025; // 2.5%
```

---

## Error Handling

### Validation Errors
All validation errors return structured error objects:

```typescript
interface ValidationError {
  field: string;
  message: string;
  code: 'REQUIRED' | 'MIN' | 'MAX' | 'INVALID' | 'CONSTRAINT';
}
```

### Storage Errors
```typescript
interface StorageError {
  operation: 'READ' | 'WRITE' | 'DELETE';
  message: string;
  fallback: 'localStorage' | 'memory';
}
```

---

## Migration Strategy

**Version 1 (Current)**:
- Initial schema with three object stores

**Future Versions**:
- Use Dexie.js versioning: `db.version(2).stores({ ... }).upgrade(tx => { ... })`
- Maintain backward compatibility
- Handle data migrations for schema changes

---

## Summary

This data model provides:
- ✅ Type-safe entities with full TypeScript definitions
- ✅ Comprehensive validation with Zod schemas
- ✅ Calculated fields for derived metrics
- ✅ Clear state transitions for user workflows
- ✅ IndexedDB schema for persistent storage
- ✅ Error handling for validation and storage failures

All entities align with constitutional requirements for privacy (client-side only), offline-first (local storage), and type safety (strict TypeScript).
