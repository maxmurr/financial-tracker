# Quickstart Guide

**Feature**: Financial & Tax Planner
**Date**: 2025-11-22
**For**: Developers implementing this feature

## Overview

This quickstart provides step-by-step guidance for implementing the Financial & Tax Planner feature using TDD (Test-Driven Development) as mandated by the project constitution.

---

## Prerequisites

Before starting implementation:

1. **Read these documents**:
   - [spec.md](./spec.md) - Feature requirements and user stories
   - [plan.md](./plan.md) - Technical context and architecture
   - [research.md](./research.md) - Design decisions and algorithms
   - [data-model.md](./data-model.md) - Entity definitions and validation
   - [contracts/](./contracts/) - API contracts for calculations and storage

2. **Verify constitution compliance**:
   - TypeScript strict mode enabled
   - Vitest configured
   - Playwright configured
   - Next.js 16 with static export
   - IndexedDB available in browser

3. **Install dependencies**:
   ```bash
   npm install
   # Verify Vitest, Playwright, shadcn/ui, Dexie.js, Recharts, Zod are installed
   ```

---

## TDD Workflow (Red-Green-Refactor)

**MANDATORY**: All features MUST follow this workflow per constitution.

### Phase 1: Write Failing Tests (RED)

1. **Choose a feature slice** (start with smallest testable unit):
   - Example: Cash flow health score calculation

2. **Write unit test** defining expected behavior:
   ```typescript
   // tests/unit/calculations/cashFlow.test.ts
   import { describe, it, expect } from 'vitest';
   import { calculateFinancialHealthScore } from '@/lib/calculations/cashFlow';

   describe('calculateFinancialHealthScore', () => {
     it('should return 92 for excellent financial health', () => {
       const score = calculateFinancialHealthScore(
         100000, // income
         30000,  // expenses
         10000,  // debt
         50000   // savings
       );
       expect(score).toBeCloseTo(92, 0);
     });

     it('should return 35 for poor financial health', () => {
       const score = calculateFinancialHealthScore(
         100000,
         50000,
         40000,
         5000
       );
       expect(score).toBeCloseTo(35, 0);
     });

     it('should throw error if income is zero', () => {
       expect(() => calculateFinancialHealthScore(0, 0, 0, 0))
         .toThrow('Income must be greater than zero');
     });
   });
   ```

3. **Run test** and verify it FAILS:
   ```bash
   npm run test tests/unit/calculations/cashFlow.test.ts
   # Expected: FAIL (function doesn't exist yet)
   ```

### Phase 2: Implement Minimum Code (GREEN)

4. **Create implementation** to pass the test:
   ```typescript
   // src/lib/calculations/cashFlow.ts
   export function calculateFinancialHealthScore(
     income: number,
     expenses: number,
     debt: number,
     savings: number
   ): number {
     if (income <= 0) {
       throw new Error('Income must be greater than zero');
     }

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
     else score -= Math.abs(liquidityRatio);

     return Math.max(0, Math.min(100, score));
   }
   ```

5. **Run test** again and verify it PASSES:
   ```bash
   npm run test tests/unit/calculations/cashFlow.test.ts
   # Expected: PASS (all tests green)
   ```

### Phase 3: Refactor (REFACTOR)

6. **Improve code** while keeping tests green:
   - Extract magic numbers to constants
   - Add type definitions
   - Improve readability
   - Run tests after each change

7. **Repeat** for next feature slice

---

## Implementation Order

Follow this sequence to build incrementally with working features at each step:

### Stage 1: Core Calculations (Pure Logic)

**Why first**: No UI dependencies, easiest to test, foundation for everything else.

1. **Cash Flow Calculations** (`src/lib/calculations/cashFlow.ts`):
   - `calculateFinancialHealthScore` ✅ Start here
   - `calculateDebtToEquityRatio`
   - `calculateSavingRatio`
   - `getCashFlowHealthCategory`

2. **Thai Tax Calculations** (`src/lib/calculations/tax.ts`):
   - `calculateThaiTax`
   - `calculateTotalDeductions`
   - `generateTaxOptimizationTips`

3. **Retirement Calculations** (`src/lib/calculations/retirement.ts`):
   - `calculateRetirementWealth`
   - `calculateTargetRetirementWealth`
   - `calculateRetirementGap`
   - `generateWealthTimeline`

**Test Coverage**: 100% for all calculation functions

---

### Stage 2: Storage Layer

**Why second**: Enables data persistence, still UI-independent.

4. **IndexedDB Setup** (`src/lib/storage/indexedDB.ts`):
   - Dexie.js database schema
   - `saveCashFlow`, `loadCashFlow`, `deleteCashFlow`
   - `saveTaxData`, `loadTaxData`, `deleteTaxData`
   - `saveRetirementPlan`, `loadRetirementPlan`, `deleteRetirementPlan`

5. **localStorage Fallback** (`src/lib/storage/localStorage.ts`):
   - Fallback implementation for all save/load operations

6. **Storage Utilities**:
   - `exportAllData`, `importAllData`
   - `clearAllData`
   - `getStorageInfo`, `checkStorageHealth`

**Test Coverage**: 100% for CRUD operations, 80% for utilities

---

### Stage 3: Type Definitions & Validation

**Why third**: Enables type-safe component development.

7. **Type Definitions** (`src/lib/types/`):
   - `cashFlow.ts` - CashFlowProfile, CashFlowMetrics
   - `tax.ts` - TaxCalculation, TaxResult, TaxTip
   - `retirement.ts` - RetirementPlan, RetirementProjection

8. **Zod Schemas** (same files):
   - `cashFlowSchema`
   - `taxSchema`
   - `retirementSchema`

9. **Constants** (`src/lib/constants/thaiTax.ts`):
   - TAX_BRACKETS
   - TAX_LIMITS
   - DEFAULT_INFLATION_RATE

**Test Coverage**: 100% for schema validation

---

### Stage 4: React Hooks (Business Logic Bridge)

**Why fourth**: Connects storage + calculations to UI without rendering complexity.

10. **Custom Hooks** (`src/hooks/`):
    - `useCashFlowData.ts` - Load/save, calculate metrics, real-time updates
    - `useTaxData.ts` - Load/save, calculate tax, generate tips
    - `useRetirementData.ts` - Load/save, calculate projections, timeline

**Test Coverage**: 80% with mocked storage

---

### Stage 5: shadcn/ui Setup

**Why fifth**: Provides UI primitives for components.

11. **Install shadcn/ui components**:
    ```bash
    npx shadcn-ui@latest init
    npx shadcn-ui@latest add button input slider card tabs select label tooltip progress badge
    ```

12. **Verify Tailwind CSS** configured

---

### Stage 6: Feature Components (Cash Flow First)

**Why sixth**: Cash Flow is Priority 1 per spec, delivers immediate user value.

13. **Cash Flow Components** (`src/components/cash-flow/`):
    - `IncomeInput.tsx` - Input for monthly income
    - `AllocationSlider.tsx` - Slider for expenses/debt/savings
    - `FinancialHealthScore.tsx` - Display score with category badge
    - `CashFlowChart.tsx` - Donut chart with Recharts

14. **Cash Flow Page** (`app/cash-flow/page.tsx`):
    - Compose components
    - Wire up `useCashFlowData` hook
    - Add form validation

**E2E Test** (`tests/e2e/cash-flow.spec.ts`):
```typescript
test('user can calculate financial health score', async ({ page }) => {
  await page.goto('/cash-flow');

  await page.fill('[data-testid="income-input"]', '100000');
  await page.fill('[data-testid="expenses-slider"]', '40000');
  await page.fill('[data-testid="debt-slider"]', '20000');
  await page.fill('[data-testid="savings-slider"]', '30000');

  const score = await page.textContent('[data-testid="health-score"]');
  expect(score).toContain('75');

  const category = await page.textContent('[data-testid="health-category"]');
  expect(category).toBe('Good');
});
```

**Test Coverage**: Unit 100%, Integration 80%, E2E critical path

---

### Stage 7: Tax Planner Components

**Why seventh**: Priority 2 per spec, builds on cash flow understanding.

15. **Tax Components** (`src/components/tax/`):
    - `TaxBracketTable.tsx` - Display Thai tax brackets
    - `DeductionInput.tsx` - Input group for deductions
    - `TaxSummary.tsx` - Display tax liability, marginal rate
    - `OptimizationTips.tsx` - List of actionable tips

16. **Tax Page** (`app/tax-planner/page.tsx`):
    - Compose components
    - Wire up `useTaxData` hook
    - Validate deduction limits

**E2E Test** (`tests/e2e/tax-planner.spec.ts`):
```typescript
test('user can calculate tax with deductions', async ({ page }) => {
  await page.goto('/tax-planner');

  await page.fill('[data-testid="annual-income"]', '1200000');
  await page.fill('[data-testid="spouse-count"]', '1');
  await page.fill('[data-testid="child-count"]', '2');
  await page.fill('[data-testid="provident-fund"]', '300000');

  const tax = await page.textContent('[data-testid="tax-liability"]');
  expect(parseInt(tax.replace(/\D/g, ''))).toBeGreaterThan(0);

  const tips = await page.locator('[data-testid="optimization-tip"]').count();
  expect(tips).toBeGreaterThan(0);
});
```

**Test Coverage**: Unit 100%, Integration 80%, E2E critical path

---

### Stage 8: Retirement Planner Components

**Why eighth**: Priority 3 per spec, most complex calculations.

17. **Retirement Components** (`src/components/retirement/`):
    - `AgeInputs.tsx` - Current/retirement/life expectancy
    - `SavingsInputs.tsx` - Monthly savings, return rate
    - `GapAnalysis.tsx` - Display surplus/shortfall
    - `WealthChart.tsx` - Line chart with Recharts
    - `AssetAllocation.tsx` - Display allocation breakdown

18. **Retirement Page** (`app/retirement/page.tsx`):
    - Compose components
    - Wire up `useRetirementData` hook
    - Validate age logic

**E2E Test** (`tests/e2e/retirement.spec.ts`):
```typescript
test('user can view retirement projection', async ({ page }) => {
  await page.goto('/retirement');

  await page.fill('[data-testid="current-age"]', '30');
  await page.fill('[data-testid="retirement-age"]', '60');
  await page.fill('[data-testid="life-expectancy"]', '85');
  await page.fill('[data-testid="monthly-savings"]', '50000');
  await page.fill('[data-testid="return-rate"]', '3');

  const gap = await page.textContent('[data-testid="gap-amount"]');
  expect(gap).toBeTruthy();

  const chart = await page.locator('[data-testid="wealth-chart"]');
  expect(await chart.isVisible()).toBe(true);
});
```

**Test Coverage**: Unit 100%, Integration 80%, E2E critical path

---

### Stage 9: Navigation & Layout

19. **Root Layout** (`app/layout.tsx`):
    - Global styles
    - Font configuration
    - Service worker registration

20. **Landing Page** (`app/page.tsx`):
    - Navigation to three main pages
    - Feature overview

21. **Tabs Navigation**:
    - Add tabs for switching between pages
    - Persist active tab in URL or state

---

### Stage 10: Service Worker (Offline Mode)

22. **Service Worker** (`public/sw.js`):
    - Precache app shell
    - Runtime caching strategy
    - Offline fallback

23. **PWA Manifest** (`public/manifest.json`):
    - App metadata
    - Icons
    - Display mode

**Test**: Use Chrome DevTools → Application → Service Workers to verify offline mode

---

### Stage 11: Polish & Performance

24. **Performance Optimization**:
    - Code splitting
    - Bundle analysis
    - Lighthouse audit (target >90)

25. **Accessibility**:
    - ARIA labels
    - Keyboard navigation
    - Screen reader testing

26. **Thai Language Labels**:
    - Replace placeholder text with Thai
    - Currency formatting
    - Error messages in Thai

---

## Running Tests

### Unit Tests (Vitest)
```bash
# Run all unit tests
npm run test

# Run specific test file
npm run test tests/unit/calculations/cashFlow.test.ts

# Watch mode for TDD
npm run test:watch

# Coverage report
npm run test:coverage
```

**Target**: >80% coverage for business logic

---

### Integration Tests (Vitest + Testing Library)
```bash
# Run integration tests
npm run test:integration

# Test component interactions
npm run test tests/integration/components/CashFlowPage.test.tsx
```

**Target**: >80% coverage for component interactions

---

### E2E Tests (Playwright)
```bash
# Run all E2E tests
npm run test:e2e

# Run specific test
npm run test:e2e tests/e2e/cash-flow.spec.ts

# Run in UI mode (for debugging)
npm run test:e2e:ui

# Run in specific browser
npm run test:e2e -- --project=chromium
```

**Target**: Critical user flows covered

---

## Debugging Tips

### Calculation Errors
1. Add console.log to see intermediate values
2. Use Vitest debugger: `npx vitest --inspect-brk`
3. Verify formulas against research.md

### Storage Errors
1. Check IndexedDB in Chrome DevTools → Application
2. Clear storage: `await clearAllData()`
3. Test localStorage fallback by disabling IndexedDB

### Component Errors
1. Use React DevTools to inspect state
2. Check Zod validation errors in console
3. Verify hook dependencies with useEffect logs

### E2E Failures
1. Run in headed mode: `npm run test:e2e -- --headed`
2. Use Playwright Inspector: `PWDEBUG=1 npm run test:e2e`
3. Check screenshots in `test-results/`

---

## Common Patterns

### Pure Calculation Function
```typescript
export function calculateSomething(input: number): number {
  // 1. Validate input
  if (input <= 0) throw new Error('Invalid input');

  // 2. Calculate
  const result = input * 2;

  // 3. Return
  return result;
}
```

### React Hook with Storage
```typescript
export function useSomeData() {
  const [data, setData] = useState<SomeType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSomeData().then(setData).finally(() => setLoading(false));
  }, []);

  const save = async (newData: SomeType) => {
    await saveSomeData(newData);
    setData(newData);
  };

  return { data, loading, save };
}
```

### Component with Form
```typescript
export function SomeComponent() {
  const { data, save } = useSomeData();
  const [value, setValue] = useState(data?.field || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save({ ...data, field: value });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input value={value} onChange={(e) => setValue(Number(e.target.value))} />
      <Button type="submit">Save</Button>
    </form>
  );
}
```

---

## Checklist Before PR

- [ ] All tests passing (unit, integration, E2E)
- [ ] Coverage >80% for business logic
- [ ] TypeScript strict mode, no errors
- [ ] ESLint passing
- [ ] Prettier formatted
- [ ] Constitution compliance verified
- [ ] Performance <500ms for calculations
- [ ] Accessibility tested (keyboard, screen reader)
- [ ] Offline mode working (service worker)
- [ ] Thai language labels complete
- [ ] Lighthouse score >90

---

## Getting Help

1. **Review documentation** in order:
   - spec.md → plan.md → research.md → data-model.md → contracts/

2. **Check examples** in this quickstart

3. **Run health checks**:
   ```bash
   npm run lint
   npm run type-check
   npm run test:coverage
   ```

4. **Constitutional questions**: See `.specify/memory/constitution.md`

---

## Summary

This quickstart provides:
- ✅ TDD workflow (red-green-refactor)
- ✅ Implementation order (11 stages)
- ✅ Testing strategy (unit, integration, E2E)
- ✅ Common patterns and examples
- ✅ Debugging tips
- ✅ PR checklist

Follow this guide to build the Financial & Tax Planner with high quality, test coverage, and constitutional compliance.

**Estimated Time**: 3-4 weeks for full implementation following TDD strictly.

**Start Here**: Stage 1, Step 1 - `calculateFinancialHealthScore` test.
