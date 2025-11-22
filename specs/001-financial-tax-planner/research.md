# Research & Design Decisions

**Feature**: Financial & Tax Planner
**Date**: 2025-11-22
**Status**: Phase 0 Complete

## Overview

This document captures research findings and design decisions for implementing a client-side financial planning application with cash flow management, Thai tax optimization, and retirement planning capabilities.

---

## 1. IndexedDB Implementation for Financial Data

### Decision
Use IndexedDB as primary storage with Dexie.js wrapper, localStorage as fallback.

### Rationale
- **Structured Storage**: IndexedDB supports complex objects (nested data for tax deductions, asset allocations) with indexing
- **Storage Capacity**: 50MB+ vs localStorage's 5-10MB limit - critical for historical data if scope expands
- **Performance**: Asynchronous API prevents UI blocking during read/write operations
- **Type Safety**: Dexie.js provides TypeScript definitions and simplified API
- **Offline-First**: Native browser API, no external dependencies

### Alternatives Considered
- **localStorage only**: Too limited for complex nested objects (tax deductions, asset allocations), synchronous API blocks UI
- **SQLite WASM**: Unnecessary complexity, larger bundle size, overkill for single-user local data
- **Raw IndexedDB**: Verbose API, Dexie.js provides better DX with minimal overhead (~20KB)

### Implementation Notes
```typescript
// Schema structure
{
  cashFlow: '&id, userId, updatedAt',
  taxData: '&id, userId, year, updatedAt',
  retirement: '&id, userId, updatedAt'
}
```

---

## 2. Thai Tax Calculation Engine

### Decision
Implement client-side tax engine with 2025 Thai Revenue Department rules, hardcoded brackets and limits as constants.

### Rationale
- **Accuracy**: Official tax brackets from Thai Revenue Department (0%, 5%, 10%, 15%, 20%, 25%, 30%, 35%)
- **Privacy**: No external API calls preserves user financial privacy
- **Performance**: Instant calculations without network latency
- **Maintainability**: Tax rules change annually but are predictable; constants file easy to update

### Alternatives Considered
- **External tax API**: Violates privacy-first principle, requires internet, no reliable free Thai tax API
- **Server-side calculation**: Violates offline-first principle, adds deployment complexity
- **User-provided brackets**: Too complex for target users, prone to errors

### Tax Brackets (2025)
```typescript
const TAX_BRACKETS = [
  { min: 0, max: 150000, rate: 0 },
  { min: 150001, max: 300000, rate: 0.05 },
  { min: 300001, max: 500000, rate: 0.10 },
  { min: 500001, max: 750000, rate: 0.15 },
  { min: 750001, max: 1000000, rate: 0.20 },
  { min: 1000001, max: 2000000, rate: 0.25 },
  { min: 2000001, max: 5000000, rate: 0.30 },
  { min: 5000001, max: Infinity, rate: 0.35 }
];
```

### Deduction Limits (2025)
- Personal allowance: 60,000฿
- Spouse allowance: 60,000฿
- Child allowance: 30,000฿ per child (max 500,000฿ total)
- Life insurance: max 100,000฿
- Health insurance: actual amount
- Provident fund: max 500,000฿
- RMF/SSF: max combined with provident fund 500,000฿
- Elderly care: max 200,000฿
- Mortgage interest: max 100,000฿
- Donations: max 10% of net income

---

## 3. Financial Health Score Algorithm

### Decision
Weighted scoring system combining savings ratio, debt ratio, and liquidity buffer.

### Rationale
- **Industry Standard**: Based on 50/30/20 budgeting rule (needs/wants/savings)
- **User-Friendly**: Single score (0-100) easier to understand than multiple metrics
- **Actionable**: Score categories (Excellent/Good/Fair/Poor) provide clear feedback
- **Comprehensive**: Considers savings behavior, debt burden, and emergency cushion

### Alternatives Considered
- **Debt-to-Income only**: Ignores savings behavior, incomplete picture
- **Savings ratio only**: Doesn't penalize high debt, misleading for overleveraged users
- **No scoring**: Just show raw ratios - less intuitive for non-financial users

### Algorithm
```typescript
function calculateHealthScore(income: number, expenses: number, debt: number, savings: number): number {
  const savingsRatio = (savings / income) * 100;
  const debtRatio = (debt / income) * 100;
  const liquidityRatio = ((income - expenses - debt - savings) / income) * 100;

  let score = 0;

  // Savings component (max 50 points)
  if (savingsRatio >= 20) score += 50;
  else score += (savingsRatio / 20) * 50;

  // Debt component (max 30 points)
  if (debtRatio <= 10) score += 30;
  else if (debtRatio <= 30) score += 30 - ((debtRatio - 10) / 20) * 30;
  else score += 0;

  // Liquidity component (max 20 points)
  if (liquidityRatio >= 10) score += 20;
  else if (liquidityRatio >= 0) score += (liquidityRatio / 10) * 20;
  else score -= Math.abs(liquidityRatio); // Penalty for negative cash

  return Math.max(0, Math.min(100, score));
}
```

### Score Ranges
- **Excellent (80-100)**: Strong savings (>20%), low debt (<10%), healthy buffer
- **Good (60-79)**: Moderate savings (15-20%), manageable debt (10-20%)
- **Fair (40-59)**: Low savings (10-15%), concerning debt (20-30%)
- **Poor (<40)**: Minimal savings (<10%), high debt (>30%), or negative cash

---

## 4. Retirement Projection Model

### Decision
Compound interest formula with inflation adjustment option, Monte Carlo simulation out of scope.

### Rationale
- **Simplicity**: Deterministic model easier to understand for target users
- **Performance**: Instant calculations, no heavy computation
- **Sufficient Accuracy**: Compound growth captures 80% of value, good enough for planning
- **User Control**: Users input expected return rate based on their risk tolerance

### Alternatives Considered
- **Monte Carlo simulation**: More accurate but complex, slow, overwhelming for non-experts
- **Historical market data**: Requires external APIs, past performance doesn't guarantee future
- **Fixed growth tables**: Inflexible, doesn't account for individual circumstances

### Formula
```typescript
function calculateRetirementWealth(
  monthlyContribution: number,
  years: number,
  annualReturnRate: number,
  inflationAdjusted: boolean = false
): number {
  const monthlyRate = annualReturnRate / 12 / 100;
  const months = years * 12;

  // Future value of annuity formula
  const futureValue = monthlyContribution *
    ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
    (1 + monthlyRate);

  if (inflationAdjusted) {
    const inflationRate = 0.025; // 2.5% default
    const realValue = futureValue / Math.pow(1 + inflationRate, years);
    return realValue;
  }

  return futureValue;
}
```

### Target Wealth Calculation
Uses 4% safe withdrawal rule (Trinity Study):
```typescript
function calculateTargetWealth(
  monthlyExpenses: number,
  retirementYears: number
): number {
  const annualExpenses = monthlyExpenses * 12;
  return annualExpenses * 25; // 4% withdrawal rate
}
```

---

## 5. Chart Library Selection

### Decision
Recharts for all visualizations (donut chart, line chart, bar chart).

### Rationale
- **React Integration**: Built for React, declarative API matches component model
- **Responsive**: Mobile-friendly out of the box, handles touch interactions
- **Accessible**: ARIA labels, keyboard navigation support
- **Customizable**: shadcn/ui aesthetic achievable with custom styling
- **Bundle Size**: ~95KB gzipped - reasonable for value provided
- **TypeScript Support**: Full type definitions included

### Alternatives Considered
- **Chart.js**: Imperative API, harder to integrate with React lifecycle
- **D3.js**: Too low-level, steep learning curve, overkill for simple charts
- **Victory**: Similar to Recharts but larger bundle size (~120KB)
- **Custom SVG**: Too much implementation effort for complex animations

### Charts Required
1. **Cash Flow Donut Chart**: Pie/donut showing expense/debt/savings/cash breakdown
2. **Retirement Line Chart**: Wealth accumulation over time with retirement marker
3. **Tax Bracket Bar Chart**: Visual representation of progressive tax brackets

---

## 6. Form State Management

### Decision
React Hook Form with Zod validation schema.

### Rationale
- **Performance**: Uncontrolled components reduce re-renders, critical for real-time calculations
- **Type Safety**: Zod schemas provide runtime + compile-time validation
- **DX**: Declarative validation rules, automatic error handling
- **Bundle Size**: React Hook Form ~9KB, Zod ~12KB - lightweight
- **Integration**: Works seamlessly with shadcn/ui form components

### Alternatives Considered
- **useState only**: Too verbose, hard to manage complex forms (tax deductions have 10+ fields)
- **Formik**: Larger bundle size, controlled components cause performance issues
- **Redux Form**: Overkill, global state unnecessary for single-page forms

### Validation Schema Example
```typescript
const cashFlowSchema = z.object({
  monthlyIncome: z.number().positive().max(10000000),
  expenses: z.number().nonnegative().max(z.ref('monthlyIncome')),
  debt: z.number().nonnegative().max(z.ref('monthlyIncome')),
  savings: z.number().nonnegative().max(z.ref('monthlyIncome'))
}).refine(
  (data) => data.expenses + data.debt + data.savings <= data.monthlyIncome,
  { message: "Total allocations cannot exceed income" }
);
```

---

## 7. Localization Strategy

### Decision
Thai Baht (฿) formatting with Intl.NumberFormat, Thai labels hardcoded in components.

### Rationale
- **Scope**: Single language (Thai) per spec, full i18n library unnecessary
- **Performance**: Native Intl API, no external dependencies
- **Accuracy**: Built-in currency formatting handles edge cases (decimals, negatives, large numbers)
- **Maintainability**: Labels in component files easier to track than separate translation files

### Alternatives Considered
- **react-intl**: Overkill for single language, adds 50KB to bundle
- **i18next**: Same issue, unnecessary complexity
- **Manual formatting**: Error-prone for edge cases (millions, decimals, negative)

### Implementation
```typescript
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatLargeNumber = (amount: number): string => {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(2)}M฿`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(0)}K฿`;
  return formatCurrency(amount);
};
```

---

## 8. Service Worker Strategy

### Decision
Next.js built-in static export with manual service worker for offline caching.

### Rationale
- **Simplicity**: Next.js static export generates optimized static files
- **Control**: Manual service worker allows precise cache control for financial data
- **Performance**: Precache app shell, runtime cache for calculations
- **Privacy**: No external CDN dependencies, all assets served from origin

### Alternatives Considered
- **Workbox**: Adds build complexity, Next.js integration non-trivial
- **next-pwa**: Good but opinionated, harder to customize for financial data caching
- **No service worker**: Violates offline-first principle

### Caching Strategy
```javascript
// Cache strategy
const CACHE_NAME = 'financial-tracker-v1';
const STATIC_ASSETS = [
  '/',
  '/cash-flow',
  '/tax-planner',
  '/retirement',
  '/globals.css',
  // Generated assets from build
];

// Precache on install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
});

// Network-first for API-like requests, cache-first for static assets
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
```

---

## 9. shadcn/ui Component Selection

### Decision
Use shadcn/ui base components: Button, Input, Slider, Card, Tabs, Select, Label, Tooltip.

### Rationale
- **Copy-Paste**: Components live in codebase, full customization control
- **Accessibility**: Built on Radix UI primitives, WCAG 2.1 AA compliant
- **Styling**: Tailwind CSS based, matches project stack
- **Bundle Size**: Only import what's needed, no unused component bloat
- **TypeScript**: Fully typed, integrates with form validation

### Components Required
1. **Input**: Income, savings, age inputs
2. **Slider**: Cash flow allocation sliders
3. **Card**: Section containers for clean layout
4. **Tabs**: Navigation between Cash Flow / Tax / Retirement
5. **Select**: Dropdown for family members, asset types
6. **Button**: Primary actions, calculations
7. **Label**: Form field labels (Thai text)
8. **Tooltip**: Help text for complex fields (e.g., RMF vs SSF)
9. **Progress**: Visual indicator for Financial Health Score
10. **Badge**: Score category labels (Excellent/Good/Fair/Poor)

### Custom Components Built on shadcn
- **RangeSlider**: Dual-handle slider for tax bracket visualization
- **CurrencyInput**: Formatted input with ฿ symbol
- **PercentageInput**: Formatted input with % symbol
- **DonutChart**: Built on Recharts + Card wrapper
- **LineChart**: Built on Recharts + Card wrapper

---

## 10. Testing Strategy

### Decision
Three-layer testing: Vitest (unit), Vitest + Testing Library (integration), Playwright (E2E).

### Rationale
- **Coverage**: Unit tests for calculations (80%+), integration for components, E2E for user flows
- **Performance**: Vitest fast enough for TDD workflow (<100ms per test file)
- **DX**: Vitest uses Vite, matches Next.js dev experience
- **Reliability**: Playwright cross-browser testing catches real-world issues

### Test Structure
```
tests/
├── unit/
│   ├── calculations/
│   │   ├── cashFlow.test.ts        # Health score, ratios
│   │   ├── tax.test.ts             # Tax brackets, deductions
│   │   └── retirement.test.ts      # Compound growth, gap analysis
│   └── storage/
│       └── indexedDB.test.ts       # CRUD operations
├── integration/
│   └── components/
│       ├── CashFlowPage.test.tsx   # Component interactions
│       ├── TaxPage.test.tsx
│       └── RetirementPage.test.tsx
└── e2e/
    ├── cash-flow.spec.ts           # Full user journey
    ├── tax-planner.spec.ts
    └── retirement.spec.ts
```

### Critical Test Cases
1. **Tax Calculation Accuracy**: Verify against Thai Revenue Department examples
2. **Edge Cases**: Zero income, negative cash, invalid ages
3. **Data Persistence**: IndexedDB save/load across page refreshes
4. **Responsive Design**: Mobile viewport interactions (Playwright)
5. **Offline Mode**: Service worker cache behavior

---

## Implementation Phases Summary

### Phase 0: Research ✅ (This Document)
All unknowns resolved, technical decisions documented.

### Phase 1: Design (Next)
- Data model definitions
- Type schemas
- Component contracts
- API surface (if any)

### Phase 2: Implementation (Future)
- TDD workflow per constitution
- Unit → Integration → E2E
- Red-Green-Refactor cycles

---

## Open Questions
None. All technical uncertainties resolved through research.

---

## References
- [Thai Revenue Department Tax Rates 2025](https://www.rd.go.th)
- [50/30/20 Budgeting Rule](https://www.investopedia.com/50-30-20-budget-rule)
- [4% Safe Withdrawal Rule (Trinity Study)](https://en.wikipedia.org/wiki/Trinity_study)
- [Recharts Documentation](https://recharts.org)
- [Dexie.js Documentation](https://dexie.org)
- [shadcn/ui Components](https://ui.shadcn.com)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
