# Tasks: Financial & Tax Planner

**Input**: Design documents from `/specs/001-financial-tax-planner/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: This implementation follows Test-Driven Development (TDD) as mandated by the constitution. All test tasks are REQUIRED and must be written FIRST (red-green-refactor).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create Next.js 16 project with TypeScript in root directory
- [X] T002 Configure next.config.js with output: 'export' for static export mode
- [X] T003 [P] Configure TypeScript with strict mode in tsconfig.json
- [X] T004 [P] Configure Tailwind CSS in tailwind.config.ts
- [X] T005 [P] Setup Vitest configuration in vitest.config.ts
- [X] T006 [P] Setup Playwright configuration in playwright.config.ts
- [X] T007 [P] Install dependencies: React 19, shadcn/ui, Dexie.js, Recharts, Zod, React Hook Form
- [X] T008 Initialize shadcn/ui with components.json configuration
- [X] T009 Create project directory structure per plan.md in src/, app/, tests/, public/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T010 Install shadcn/ui base components: Button, Input, Slider, Card, Tabs, Select, Label, Tooltip, Progress, Badge
- [X] T011 [P] Define TypeScript interfaces in src/lib/types/cashFlow.ts (CashFlowProfile, CashFlowMetrics)
- [X] T012 [P] Define TypeScript interfaces in src/lib/types/tax.ts (TaxCalculation, TaxResult, TaxTip)
- [X] T013 [P] Define TypeScript interfaces in src/lib/types/retirement.ts (RetirementPlan, RetirementProjection, WealthDataPoint)
- [X] T014 [P] Create Zod validation schema cashFlowSchema in src/lib/types/cashFlow.ts
- [X] T015 [P] Create Zod validation schema taxSchema in src/lib/types/tax.ts
- [X] T016 [P] Create Zod validation schema retirementSchema in src/lib/types/retirement.ts
- [X] T017 [P] Define Thai tax constants (TAX_BRACKETS, TAX_LIMITS) in src/lib/constants/thaiTax.ts
- [X] T018 [P] Implement utility functions formatCurrency, formatPercentage, formatLargeNumber in src/lib/utils.ts
- [X] T019 Setup IndexedDB with Dexie.js schema in src/lib/storage/indexedDB.ts
- [X] T020 [P] Implement localStorage fallback wrapper in src/lib/storage/localStorage.ts
- [X] T021 Create root layout with global styles in app/layout.tsx
- [X] T022 Create landing/navigation page in app/page.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Cash Flow Management (Priority: P1) 🎯 MVP

**Goal**: Users can input monthly income and allocations (expenses, debt, investments) to see their Financial Health Score, D/E ratio, saving ratio, and visual breakdown chart, enabling immediate financial awareness.

**Independent Test**: Enter monthly income (75,000฿) and adjust allocation sliders, verify that Financial Health Score, ratios (D/E, Saving), and donut chart update correctly with remaining cash displayed.

### Tests for User Story 1 (TDD - Write FIRST)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T023 [P] [US1] Write unit test for calculateFinancialHealthScore in tests/unit/calculations/cashFlow.test.ts
- [X] T024 [P] [US1] Write unit test for calculateDebtToEquityRatio in tests/unit/calculations/cashFlow.test.ts
- [X] T025 [P] [US1] Write unit test for calculateSavingRatio in tests/unit/calculations/cashFlow.test.ts
- [X] T026 [P] [US1] Write unit test for getCashFlowHealthCategory in tests/unit/calculations/cashFlow.test.ts
- [X] T027 [P] [US1] Write integration test for IncomeInput component in tests/integration/components/IncomeInput.test.tsx
- [X] T028 [P] [US1] Write integration test for AllocationSlider component in tests/integration/components/AllocationSlider.test.tsx
- [X] T029 [P] [US1] Write integration test for FinancialHealthScore component in tests/integration/components/FinancialHealthScore.test.tsx
- [X] T030 [P] [US1] Write integration test for CashFlowChart component in tests/integration/components/CashFlowChart.test.tsx
- [X] T031 [US1] Write E2E test for complete cash flow user journey in tests/e2e/cash-flow.spec.ts

### Implementation for User Story 1

- [X] T032 [P] [US1] Implement calculateFinancialHealthScore function in src/lib/calculations/cashFlow.ts
- [X] T033 [P] [US1] Implement calculateDebtToEquityRatio function in src/lib/calculations/cashFlow.ts
- [X] T034 [P] [US1] Implement calculateSavingRatio function in src/lib/calculations/cashFlow.ts
- [X] T035 [P] [US1] Implement getCashFlowHealthCategory function in src/lib/calculations/cashFlow.ts
- [X] T036 [P] [US1] Implement saveCashFlow function in src/lib/storage/indexedDB.ts
- [X] T037 [P] [US1] Implement loadCashFlow function in src/lib/storage/indexedDB.ts
- [X] T038 [P] [US1] Implement deleteCashFlow function in src/lib/storage/indexedDB.ts
- [X] T039 [US1] Create useCashFlowData custom hook in src/hooks/useCashFlowData.ts (depends on T036-T038)
- [X] T040 [P] [US1] Create IncomeInput component in src/components/cash-flow/IncomeInput.tsx
- [X] T041 [P] [US1] Create AllocationSlider component in src/components/cash-flow/AllocationSlider.tsx
- [X] T042 [P] [US1] Create FinancialHealthScore component in src/components/cash-flow/FinancialHealthScore.tsx
- [X] T043 [US1] Create CashFlowChart donut component using Recharts in src/components/cash-flow/CashFlowChart.tsx
- [X] T044 [US1] Build Cash Flow page composing all components in app/cash-flow/page.tsx (depends on T039-T043)
- [X] T045 [US1] Add form validation with React Hook Form in app/cash-flow/page.tsx
- [X] T046 [US1] Add real-time calculation updates (<500ms) in app/cash-flow/page.tsx

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently. Run tests: `npm test tests/unit/calculations/cashFlow.test.ts && npm run test:e2e tests/e2e/cash-flow.spec.ts`

---

## Phase 4: User Story 2 - Thai Tax Optimization (Priority: P2)

**Goal**: Users can calculate annual tax liability based on Thai tax regulations, input various deductions (spouse, children, insurance, funds, donations, etc.), and receive personalized optimization tips to minimize tax burden.

**Independent Test**: Enter annual income (1,200,000฿), family details (spouse: 1, children: 2), and deductions (provident fund: 300,000฿), verify tax calculation matches Thai tax brackets, deduction limits are enforced, and optimization tips appear.

### Tests for User Story 2 (TDD - Write FIRST)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T047 [P] [US2] Write unit test for calculateThaiTax with all brackets in tests/unit/calculations/tax.test.ts
- [X] T048 [P] [US2] Write unit test for calculateTotalDeductions with limit enforcement in tests/unit/calculations/tax.test.ts
- [X] T049 [P] [US2] Write unit test for generateTaxOptimizationTips in tests/unit/calculations/tax.test.ts
- [X] T050 [P] [US2] Write integration test for TaxBracketTable component in tests/integration/components/TaxBracketTable.test.tsx
- [X] T051 [P] [US2] Write integration test for DeductionInput component in tests/integration/components/DeductionInput.test.tsx
- [X] T052 [P] [US2] Write integration test for TaxSummary component in tests/integration/components/TaxSummary.test.tsx
- [X] T053 [P] [US2] Write integration test for OptimizationTips component in tests/integration/components/OptimizationTips.test.tsx
- [X] T054 [US2] Write E2E test for complete tax planner user journey in tests/e2e/tax-planner.spec.ts

### Implementation for User Story 2

- [X] T055 [P] [US2] Implement calculateThaiTax function with progressive brackets in src/lib/calculations/tax.ts
- [X] T056 [P] [US2] Implement calculateTotalDeductions function with all limits in src/lib/calculations/tax.ts
- [X] T057 [US2] Implement generateTaxOptimizationTips function in src/lib/calculations/tax.ts (depends on T055-T056)
- [X] T058 [P] [US2] Implement saveTaxData function in src/lib/storage/indexedDB.ts
- [X] T059 [P] [US2] Implement loadTaxData function in src/lib/storage/indexedDB.ts
- [X] T060 [P] [US2] Implement deleteTaxData function in src/lib/storage/indexedDB.ts
- [X] T061 [US2] Create useTaxData custom hook in src/hooks/useTaxData.ts (depends on T058-T060)
- [X] T062 [P] [US2] Create TaxBracketTable component displaying Thai brackets in src/components/tax/TaxBracketTable.tsx
- [X] T063 [P] [US2] Create DeductionInput component group in src/components/tax/DeductionInput.tsx
- [X] T064 [P] [US2] Create TaxSummary component displaying liability and rates in src/components/tax/TaxSummary.tsx
- [X] T065 [US2] Create OptimizationTips component in src/components/tax/OptimizationTips.tsx (depends on T057)
- [X] T066 [US2] Build Tax Planner page composing all components in app/tax-planner/page.tsx (depends on T061-T065)
- [X] T067 [US2] Add deduction limit validation with error messages in app/tax-planner/page.tsx
- [X] T068 [US2] Add Thai language labels for all tax fields in app/tax-planner/page.tsx

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently. Run tests: `npm test tests/unit/calculations/tax.test.ts && npm run test:e2e tests/e2e/tax-planner.spec.ts`

---

## Phase 5: User Story 3 - Retirement Planning & Projection (Priority: P3)

**Goal**: Users can plan for retirement by entering age parameters (current, retirement, lifespan), monthly savings, expected return rate, and asset allocation to view gap analysis (surplus/shortfall), wealth projection chart, and retirement readiness insights.

**Independent Test**: Enter age parameters (current: 30, retirement: 60, lifespan: 85), monthly savings (50,000฿), return rate (3%), verify gap analysis calculation, wealth accumulation chart from age 30-85, and asset allocation percentages sum to 100%.

### Tests for User Story 3 (TDD - Write FIRST)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T069 [P] [US3] Write unit test for calculateRetirementWealth with compound interest in tests/unit/calculations/retirement.test.ts
- [X] T070 [P] [US3] Write unit test for calculateTargetRetirementWealth using 4% rule in tests/unit/calculations/retirement.test.ts
- [X] T071 [P] [US3] Write unit test for calculateRetirementGap in tests/unit/calculations/retirement.test.ts
- [X] T072 [P] [US3] Write unit test for generateWealthTimeline in tests/unit/calculations/retirement.test.ts
- [X] T073 [P] [US3] Write integration test for AgeInputs component in tests/integration/components/AgeInputs.test.tsx
- [X] T074 [P] [US3] Write integration test for SavingsInputs component in tests/integration/components/SavingsInputs.test.tsx
- [X] T075 [P] [US3] Write integration test for GapAnalysis component in tests/integration/components/GapAnalysis.test.tsx
- [X] T076 [P] [US3] Write integration test for WealthChart component in tests/integration/components/WealthChart.test.tsx
- [X] T077 [P] [US3] Write integration test for AssetAllocation component in tests/integration/components/AssetAllocation.test.tsx
- [X] T078 [US3] Write E2E test for complete retirement planner user journey in tests/e2e/retirement.spec.ts

### Implementation for User Story 3

- [X] T079 [P] [US3] Implement calculateRetirementWealth function with nominal and inflation-adjusted modes in src/lib/calculations/retirement.ts
- [X] T080 [P] [US3] Implement calculateTargetRetirementWealth function in src/lib/calculations/retirement.ts
- [X] T081 [P] [US3] Implement calculateRetirementGap function in src/lib/calculations/retirement.ts
- [X] T082 [US3] Implement generateWealthTimeline function in src/lib/calculations/retirement.ts (depends on T079-T081)
- [X] T083 [P] [US3] Implement saveRetirementPlan function in src/lib/storage/indexedDB.ts
- [X] T084 [P] [US3] Implement loadRetirementPlan function in src/lib/storage/indexedDB.ts
- [X] T085 [P] [US3] Implement deleteRetirementPlan function in src/lib/storage/indexedDB.ts
- [X] T086 [US3] Create useRetirementData custom hook in src/hooks/useRetirementData.ts (depends on T083-T085)
- [X] T087 [P] [US3] Create AgeInputs component with validation in src/components/retirement/AgeInputs.tsx
- [X] T088 [P] [US3] Create SavingsInputs component in src/components/retirement/SavingsInputs.tsx
- [X] T089 [P] [US3] Create GapAnalysis component displaying surplus/shortfall in src/components/retirement/GapAnalysis.tsx
- [X] T090 [US3] Create WealthChart line component using Recharts in src/components/retirement/WealthChart.tsx (depends on T082)
- [X] T091 [P] [US3] Create AssetAllocation component with percentage breakdown in src/components/retirement/AssetAllocation.tsx
- [X] T092 [US3] Build Retirement Planner page composing all components in app/retirement/page.tsx (depends on T086-T091)
- [X] T093 [US3] Add age validation (retirement > current, lifespan > retirement) in app/retirement/page.tsx
- [X] T094 [US3] Add inflation toggle functionality in app/retirement/page.tsx

**Checkpoint**: All user stories should now be independently functional. Run tests: `npm test tests/unit/calculations/retirement.test.ts && npm run test:e2e tests/e2e/retirement.spec.ts`

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T095 [P] Implement exportAllData function in src/lib/storage/indexedDB.ts
- [X] T096 [P] Implement importAllData function in src/lib/storage/indexedDB.ts
- [X] T097 [P] Implement clearAllData function in src/lib/storage/indexedDB.ts
- [X] T098 [P] Implement getStorageInfo function in src/lib/storage/indexedDB.ts
- [X] T099 [P] Implement checkStorageHealth function in src/lib/storage/indexedDB.ts
- [X] T100 Create service worker for offline mode in public/sw.js
- [X] T101 Create PWA manifest in public/manifest.json
- [X] T102 Add service worker registration in app/layout.tsx
- [X] T103 [P] Update landing page with navigation tabs (Cash Flow, Tax Planner, Retirement) in app/page.tsx
- [X] T104 [P] Add Thai language labels across all pages (replace English placeholders)
- [X] T105 [P] Implement print functionality for reports
- [X] T106 Run bundle size analysis and optimize to <500KB gzipped
- [X] T107 Run Lighthouse audit and achieve >90 score
- [X] T108 [P] Add ARIA labels for accessibility across all components
- [X] T109 [P] Test keyboard navigation on all pages
- [X] T110 Test offline mode with service worker (cache app shell, runtime calculations)
- [X] T111 Run full test suite: npm test && npm run test:e2e
- [X] T112 Validate against quickstart.md checklist

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent from US1
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Independent from US1/US2

### Within Each User Story (TDD Workflow)

1. **Tests FIRST** (T023-T031 for US1, T047-T054 for US2, T069-T078 for US3)
2. **Run tests** - verify they FAIL (red)
3. **Implementation** - calculation functions → storage → hooks → components → page
4. **Run tests** - verify they PASS (green)
5. **Refactor** - improve code while keeping tests green

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel (write all tests before any implementation)
- Calculation functions marked [P] within a story can be implemented in parallel
- Components marked [P] within a story can be implemented in parallel
- Polish tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# Write all tests FIRST in parallel (red phase):
Task T023: "Write unit test for calculateFinancialHealthScore"
Task T024: "Write unit test for calculateDebtToEquityRatio"
Task T025: "Write unit test for calculateSavingRatio"
Task T026: "Write unit test for getCashFlowHealthCategory"
Task T027: "Write integration test for IncomeInput component"
Task T028: "Write integration test for AllocationSlider component"

# Run tests → All FAIL (expected) ✅

# Implement calculation functions in parallel (green phase):
Task T032: "Implement calculateFinancialHealthScore function"
Task T033: "Implement calculateDebtToEquityRatio function"
Task T034: "Implement calculateSavingRatio function"
Task T035: "Implement getCashFlowHealthCategory function"

# Run tests → Some PASS ✅

# Implement storage functions in parallel:
Task T036: "Implement saveCashFlow function"
Task T037: "Implement loadCashFlow function"
Task T038: "Implement deleteCashFlow function"

# Implement components in parallel:
Task T040: "Create IncomeInput component"
Task T041: "Create AllocationSlider component"
Task T042: "Create FinancialHealthScore component"

# Run all tests → All PASS ✅
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (TDD: tests → implementation → refactor)
4. **STOP and VALIDATE**: Run `npm test && npm run test:e2e tests/e2e/cash-flow.spec.ts`
5. Deploy/demo Cash Flow Management as MVP

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 (TDD) → Test independently → Deploy/Demo (MVP = Cash Flow!)
3. Add User Story 2 (TDD) → Test independently → Deploy/Demo (MVP + Tax = 2 features!)
4. Add User Story 3 (TDD) → Test independently → Deploy/Demo (Full app!)
5. Add Polish → Final production release
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (TDD: T023-T046)
   - Developer B: User Story 2 (TDD: T047-T068)
   - Developer C: User Story 3 (TDD: T069-T094)
3. Stories complete and integrate independently
4. Team completes Polish together

---

## Test-Driven Development Notes

**MANDATORY TDD Workflow per Constitution**:

1. **Red**: Write failing test first (T023-T031, T047-T054, T069-T078)
2. **Green**: Write minimum code to pass test (T032-T046, T055-T068, T079-T094)
3. **Refactor**: Improve code while keeping tests green

**Test Coverage Requirements**:
- Calculation functions: 100% (critical business logic)
- Storage functions: 100% (CRUD operations)
- Hooks: 80% (with mocked storage)
- Components: 80% (integration tests)
- E2E: Critical user paths per story

**Running Tests**:
```bash
# Unit tests (fast feedback during development)
npm run test:watch

# All unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests (full user journeys)
npm run test:e2e

# Coverage report
npm run test:coverage
```

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story (US1, US2, US3)
- Each user story is independently completable and testable
- **TDD is mandatory**: Write tests FIRST, watch them FAIL, implement, watch them PASS
- Verify tests fail before implementing (red phase)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- File paths follow structure in plan.md (src/, app/, tests/)
- Thai language labels replace English in final implementation

---

## Summary

**Total Tasks**: 112
- Setup: 9 tasks
- Foundational: 13 tasks
- User Story 1 (Cash Flow): 24 tasks (9 tests + 15 implementation)
- User Story 2 (Tax): 22 tasks (8 tests + 14 implementation)
- User Story 3 (Retirement): 26 tasks (10 tests + 16 implementation)
- Polish: 18 tasks

**Test Tasks**: 27 (24% of total - TDD approach)

**Parallel Opportunities**: 61 tasks marked [P] can run in parallel within their phase

**MVP Scope**: Phase 1 + Phase 2 + Phase 3 (User Story 1) = 46 tasks for Cash Flow Management

**Suggested Delivery Increments**:
1. MVP: Tasks T001-T046 → Cash Flow Management functional
2. V2: Add T047-T068 → Cash Flow + Tax Planner
3. V3: Add T069-T094 → Full application with all 3 features
4. Production: Add T095-T112 → Polished, offline-capable, accessible

**Independent Test Criteria**:
- **US1**: Enter income, adjust sliders → Financial Health Score updates
- **US2**: Enter income/deductions → Tax calculation + optimization tips
- **US3**: Enter age/savings → Gap analysis + wealth projection chart
