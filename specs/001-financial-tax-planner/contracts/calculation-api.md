# Calculation API Contract

**Feature**: Financial & Tax Planner
**Date**: 2025-11-22
**Type**: Client-Side Function Contracts

## Overview

This document defines the public API surface for all calculation functions in the application. All functions are pure (no side effects), synchronous, and type-safe.

---

## Cash Flow Calculations

### `calculateFinancialHealthScore`

**Purpose**: Calculate 0-100 financial health score based on savings, debt, and liquidity.

**Signature**:
```typescript
function calculateFinancialHealthScore(
  income: number,
  expenses: number,
  debt: number,
  savings: number
): number
```

**Parameters**:
- `income` (number): Monthly income in THB, must be > 0
- `expenses` (number): Monthly expenses in THB, must be >= 0
- `debt` (number): Monthly debt payment in THB, must be >= 0
- `savings` (number): Monthly savings/investments in THB, must be >= 0

**Returns**:
- `number`: Score between 0-100

**Algorithm**: See [Research Doc Section 3](../research.md#3-financial-health-score-algorithm)

**Examples**:
```typescript
calculateFinancialHealthScore(100000, 40000, 20000, 30000) // => 75 (Good)
calculateFinancialHealthScore(100000, 50000, 40000, 5000)  // => 35 (Poor)
calculateFinancialHealthScore(100000, 30000, 10000, 50000) // => 92 (Excellent)
```

**Error Handling**:
- Throws `Error` if income <= 0
- Returns 0 if total allocations exceed income

**Test Coverage**: Required 100% (critical business logic)

---

### `calculateDebtToEquityRatio`

**Purpose**: Calculate debt-to-equity ratio as percentage.

**Signature**:
```typescript
function calculateDebtToEquityRatio(
  income: number,
  debt: number
): number
```

**Parameters**:
- `income` (number): Monthly income in THB, must be > 0
- `debt` (number): Monthly debt payment in THB, must be >= 0

**Returns**:
- `number`: Ratio as percentage (e.g., 25.5 for 25.5%)

**Formula**: `(debt / (income - debt)) * 100`

**Examples**:
```typescript
calculateDebtToEquityRatio(100000, 20000) // => 25.0
calculateDebtToEquityRatio(100000, 0)     // => 0.0
calculateDebtToEquityRatio(100000, 50000) // => 100.0
```

**Edge Cases**:
- If `debt === income`, returns `Infinity`
- If `debt > income`, returns `Infinity`

**Test Coverage**: Required 100%

---

### `calculateSavingRatio`

**Purpose**: Calculate savings as percentage of income.

**Signature**:
```typescript
function calculateSavingRatio(
  income: number,
  savings: number
): number
```

**Parameters**:
- `income` (number): Monthly income in THB, must be > 0
- `savings` (number): Monthly savings in THB, must be >= 0

**Returns**:
- `number`: Ratio as percentage (e.g., 30.0 for 30%)

**Formula**: `(savings / income) * 100`

**Examples**:
```typescript
calculateSavingRatio(100000, 30000) // => 30.0
calculateSavingRatio(100000, 0)     // => 0.0
calculateSavingRatio(100000, 50000) // => 50.0
```

**Test Coverage**: Required 100%

---

### `getCashFlowHealthCategory`

**Purpose**: Convert health score to human-readable category.

**Signature**:
```typescript
function getCashFlowHealthCategory(
  score: number
): 'Excellent' | 'Good' | 'Fair' | 'Poor'
```

**Parameters**:
- `score` (number): Health score 0-100

**Returns**:
- `'Excellent'`: 80-100
- `'Good'`: 60-79
- `'Fair'`: 40-59
- `'Poor'`: 0-39

**Examples**:
```typescript
getCashFlowHealthCategory(92) // => 'Excellent'
getCashFlowHealthCategory(65) // => 'Good'
getCashFlowHealthCategory(45) // => 'Fair'
getCashFlowHealthCategory(30) // => 'Poor'
```

**Test Coverage**: Required 100%

---

## Thai Tax Calculations

### `calculateThaiTax`

**Purpose**: Calculate total tax liability based on Thai progressive tax brackets.

**Signature**:
```typescript
function calculateThaiTax(
  netTaxableIncome: number
): {
  taxLiability: number;
  marginalRate: number;
  effectiveRate: number;
  bracketBreakdown: TaxBracketDetail[];
}
```

**Parameters**:
- `netTaxableIncome` (number): Income after all deductions, must be >= 0

**Returns**:
```typescript
{
  taxLiability: number;        // Total tax owed
  marginalRate: number;        // Highest tax bracket rate (0-35)
  effectiveRate: number;       // Average tax rate across all brackets
  bracketBreakdown: Array<{
    bracket: number;           // Bracket index 0-7
    min: number;               // Bracket minimum income
    max: number;               // Bracket maximum income
    rate: number;              // Tax rate for this bracket
    taxableInThisBracket: number;
    taxFromThisBracket: number;
  }>;
}
```

**Examples**:
```typescript
calculateThaiTax(0)
// => { taxLiability: 0, marginalRate: 0, effectiveRate: 0, ... }

calculateThaiTax(500000)
// => { taxLiability: 22500, marginalRate: 10, effectiveRate: 4.5, ... }
// Breakdown: 0-150K: 0฿, 150-300K: 7,500฿, 300-500K: 20,000฿

calculateThaiTax(2000000)
// => { taxLiability: 362500, marginalRate: 25, effectiveRate: 18.125, ... }
```

**Algorithm**:
```
For each tax bracket from lowest to highest:
  taxableInBracket = min(income, bracket.max) - bracket.min
  if taxableInBracket > 0:
    tax += taxableInBracket * bracket.rate
```

**Test Coverage**: Required 100% with Thai Revenue Department test cases

---

### `calculateTotalDeductions`

**Purpose**: Sum all allowable deductions with limit enforcement.

**Signature**:
```typescript
function calculateTotalDeductions(input: {
  personalDeduction: number;
  spouseCount: 0 | 1;
  childCount: number;
  lifeInsurance: number;
  healthInsurance: number;
  providentFund: number;
  rmf: number;
  ssf: number;
  socialSecurity: number;
  elderlyCare: number;
  mortgageInterest: number;
  donations: number;
  annualIncome: number;
}): {
  personal: number;
  spouse: number;
  child: number;
  insurance: number;
  funds: number;
  elderly: number;
  mortgage: number;
  donation: number;
  total: number;
  warnings: DeductionWarning[];
}
```

**Parameters**: See `TaxCalculation` entity in [data-model.md](../data-model.md#2-taxcalculation)

**Returns**:
- Individual deduction amounts (after applying limits)
- Total sum of all deductions
- Warnings array if user inputs exceed legal limits

**Deduction Rules**:
1. Personal: Fixed 60,000฿
2. Spouse: 60,000฿ per spouse (0 or 1)
3. Child: 30,000฿ per child, max 500,000฿ total
4. Life insurance: Input amount, max 100,000฿
5. Health insurance: Full amount (no limit)
6. Funds (Provident + RMF + SSF): Combined max 500,000฿
7. Social security: Full amount (no limit)
8. Elderly care: Input amount, max 200,000฿
9. Mortgage interest: Input amount, max 100,000฿
10. Donations: Input amount, max 10% of net income after other deductions

**Examples**:
```typescript
calculateTotalDeductions({
  personalDeduction: 60000,
  spouseCount: 1,
  childCount: 2,
  lifeInsurance: 120000, // Exceeds limit
  healthInsurance: 50000,
  providentFund: 300000,
  rmf: 150000,
  ssf: 100000, // Combined funds exceed 500K
  socialSecurity: 9000,
  elderlyCare: 100000,
  mortgageInterest: 80000,
  donations: 50000,
  annualIncome: 1000000
})
// Returns:
{
  personal: 60000,
  spouse: 60000,
  child: 60000,
  insurance: 150000,  // 100K life + 50K health
  funds: 500000,      // Capped at 500K
  elderly: 100000,
  mortgage: 80000,
  donation: 50000,
  total: 1060000,
  warnings: [
    { field: 'lifeInsurance', limit: 100000, input: 120000, message: 'ประกันชีวิตเกิน 100,000฿' },
    { field: 'funds', limit: 500000, input: 550000, message: 'รวมกองทุนเกิน 500,000฿' }
  ]
}
```

**Test Coverage**: Required 100% with all limit scenarios

---

### `generateTaxOptimizationTips`

**Purpose**: Analyze tax situation and suggest actionable optimizations.

**Signature**:
```typescript
function generateTaxOptimizationTips(
  currentTax: TaxResult
): TaxTip[]
```

**Parameters**:
- `currentTax` (TaxResult): Current tax calculation result

**Returns**:
```typescript
interface TaxTip {
  category: string;              // e.g., 'RMF', 'Donation', 'Life Insurance'
  suggestion: string;            // Thai language tip
  potentialSaving: number;       // Tax reduction in THB
  requiredContribution: number;  // Additional contribution needed
  priority: 'high' | 'medium' | 'low';
}
```

**Logic**:
1. Check if user has room in deduction limits
2. Calculate marginal tax rate
3. Suggest increasing contributions where limits not met
4. Prioritize by tax savings potential

**Examples**:
```typescript
// User earning 1M, only using 200K provident fund
generateTaxOptimizationTips(currentTax)
// Returns:
[
  {
    category: 'กองทุนสำรองเลี้ยงชีพ',
    suggestion: 'เพิ่มกองทุนสำรองเลี้ยงชีพ 300,000฿ เพื่อลดภาษี 75,000฿',
    potentialSaving: 75000,
    requiredContribution: 300000,
    priority: 'high'
  },
  {
    category: 'ประกันชีวิต',
    suggestion: 'ซื้อประกันชีวิตเพิ่ม 50,000฿ เพื่อลดภาษี 12,500฿',
    potentialSaving: 12500,
    requiredContribution: 50000,
    priority: 'medium'
  }
]
```

**Test Coverage**: Required 80% (heuristic logic)

---

## Retirement Calculations

### `calculateRetirementWealth`

**Purpose**: Project wealth at retirement using compound interest.

**Signature**:
```typescript
function calculateRetirementWealth(
  monthlyContribution: number,
  yearsToRetirement: number,
  annualReturnRate: number,
  inflationAdjusted: boolean = false
): number
```

**Parameters**:
- `monthlyContribution` (number): Monthly savings in THB, >= 0
- `yearsToRetirement` (number): Years until retirement, > 0
- `annualReturnRate` (number): Expected annual return %, -10 to 20
- `inflationAdjusted` (boolean): Apply inflation adjustment (default: false)

**Returns**:
- `number`: Projected wealth at retirement in THB

**Formula**:
```
monthlyRate = annualReturnRate / 12 / 100
months = yearsToRetirement * 12
futureValue = monthlyContribution * ((1 + monthlyRate)^months - 1) / monthlyRate * (1 + monthlyRate)

if inflationAdjusted:
  realValue = futureValue / (1 + 0.025)^yearsToRetirement
```

**Examples**:
```typescript
calculateRetirementWealth(50000, 30, 3, false)
// => 29,161,454 THB (nominal)

calculateRetirementWealth(50000, 30, 3, true)
// => 13,782,491 THB (inflation-adjusted)

calculateRetirementWealth(10000, 10, 5, false)
// => 1,552,823 THB
```

**Test Coverage**: Required 100% with verified financial calculator outputs

---

### `calculateTargetRetirementWealth`

**Purpose**: Calculate needed retirement corpus using 4% withdrawal rule.

**Signature**:
```typescript
function calculateTargetRetirementWealth(
  monthlyExpenses: number,
  retirementYears: number
): number
```

**Parameters**:
- `monthlyExpenses` (number): Expected monthly expenses in retirement, > 0
- `retirementYears` (number): Years in retirement, > 0

**Returns**:
- `number`: Target wealth needed in THB

**Formula**: `monthlyExpenses * 12 * 25`

**Rationale**: 4% safe withdrawal rate (Trinity Study)

**Examples**:
```typescript
calculateTargetRetirementWealth(50000, 25)
// => 15,000,000 THB (50K/month * 12 * 25)

calculateTargetRetirementWealth(100000, 30)
// => 30,000,000 THB
```

**Test Coverage**: Required 100%

---

### `calculateRetirementGap`

**Purpose**: Compare projected wealth to target wealth.

**Signature**:
```typescript
function calculateRetirementGap(
  projectedWealth: number,
  targetWealth: number
): {
  gap: number;
  status: 'surplus' | 'shortfall';
  percentageOfTarget: number;
}
```

**Parameters**:
- `projectedWealth` (number): Projected wealth at retirement
- `targetWealth` (number): Needed wealth

**Returns**:
```typescript
{
  gap: number;              // Positive = surplus, Negative = shortfall
  status: 'surplus' | 'shortfall';
  percentageOfTarget: number; // projectedWealth / targetWealth * 100
}
```

**Examples**:
```typescript
calculateRetirementGap(54320000, 53100000)
// => { gap: 1220000, status: 'surplus', percentageOfTarget: 102.3 }

calculateRetirementGap(45000000, 50000000)
// => { gap: -5000000, status: 'shortfall', percentageOfTarget: 90.0 }
```

**Test Coverage**: Required 100%

---

### `generateWealthTimeline`

**Purpose**: Generate year-by-year wealth projection for chart.

**Signature**:
```typescript
function generateWealthTimeline(
  currentAge: number,
  retirementAge: number,
  lifeExpectancy: number,
  monthlySavings: number,
  returnRate: number,
  inflationAdjusted: boolean
): WealthDataPoint[]
```

**Parameters**: See `RetirementPlan` entity

**Returns**:
```typescript
interface WealthDataPoint {
  age: number;
  year: number;              // 0-indexed from current age
  wealth: number;            // Cumulative wealth at this age
  phase: 'accumulation' | 'withdrawal';
}
```

**Examples**:
```typescript
generateWealthTimeline(30, 60, 85, 50000, 3, false)
// Returns array of 56 data points (age 30-85):
[
  { age: 30, year: 0, wealth: 0, phase: 'accumulation' },
  { age: 31, year: 1, wealth: 615000, phase: 'accumulation' },
  ...
  { age: 60, year: 30, wealth: 29161454, phase: 'accumulation' },
  { age: 61, year: 31, wealth: 28466297, phase: 'withdrawal' },
  ...
  { age: 85, year: 55, wealth: 12345678, phase: 'withdrawal' }
]
```

**Logic**:
- Accumulation phase (currentAge → retirementAge): Add monthly contributions with compound growth
- Withdrawal phase (retirementAge → lifeExpectancy): Deduct 4% annually with remaining balance growth

**Test Coverage**: Required 80% (visualization logic)

---

## Utility Functions

### `formatCurrency`

**Purpose**: Format number as Thai Baht currency.

**Signature**:
```typescript
function formatCurrency(amount: number): string
```

**Examples**:
```typescript
formatCurrency(1000000)    // => '฿1,000,000'
formatCurrency(1234.56)    // => '฿1,234.56'
formatCurrency(-500)       // => '-฿500'
```

---

### `formatPercentage`

**Purpose**: Format number as percentage.

**Signature**:
```typescript
function formatPercentage(value: number, decimals: number = 1): string
```

**Examples**:
```typescript
formatPercentage(25.5)     // => '25.5%'
formatPercentage(33.333, 2) // => '33.33%'
```

---

### `formatLargeNumber`

**Purpose**: Format large numbers with K/M suffixes.

**Signature**:
```typescript
function formatLargeNumber(amount: number): string
```

**Examples**:
```typescript
formatLargeNumber(1220000)   // => '1.22M฿'
formatLargeNumber(50000)     // => '50K฿'
formatLargeNumber(500)       // => '฿500'
```

---

## Performance Requirements

All calculation functions must execute in:
- **< 10ms**: Simple calculations (ratios, single formulas)
- **< 50ms**: Complex calculations (tax with deductions, retirement projection)
- **< 100ms**: Timeline generation (56+ data points)

**Benchmark Test Coverage**: Required for all functions with >1000 iterations

---

## Error Handling

All calculation functions follow this error contract:

```typescript
// Valid inputs return results
calculate(validInput) // => Result

// Invalid inputs throw typed errors
calculate(invalidInput) // => throws CalculationError

interface CalculationError extends Error {
  code: 'INVALID_INPUT' | 'OUT_OF_RANGE' | 'CONSTRAINT_VIOLATION';
  field?: string;
  value?: number;
}
```

---

## Testing Requirements

### Unit Tests (Vitest)
- ✅ All functions 100% coverage for critical calculations
- ✅ Edge cases: zero, negative, infinity, NaN
- ✅ Boundary values: min/max limits
- ✅ Thai Revenue Department test cases for tax

### Property-Based Tests
- ✅ Tax calculation is monotonic (higher income = higher tax)
- ✅ Retirement wealth increases with higher contributions
- ✅ Health score is bounded 0-100

### Performance Tests
- ✅ Benchmark all functions meet performance requirements
- ✅ 10,000 iterations < 1 second for simple calculations

---

## Summary

This contract defines 15+ pure calculation functions covering:
- ✅ Cash flow analysis (health score, ratios)
- ✅ Thai tax calculations (progressive brackets, deductions, optimization)
- ✅ Retirement projections (compound growth, gap analysis, timelines)
- ✅ Utility formatting (currency, percentages)

All functions are:
- Type-safe with TypeScript
- Side-effect free (pure functions)
- Testable with 100% coverage requirement
- Performance optimized (<100ms)
