# Tasks: UX/UI Enhancement Following Vercel Design Guidelines

**Input**: Design documents from `/specs/002-ux-ui-enhancement/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Following Test-First Development (TDD) constitutional requirement - tests written BEFORE implementation

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Next.js App Router Structure**: `app/`, `src/`, `tests/` at repository root
- All paths are absolute from project root

---

## Phase 1: Setup (Shared Infrastructure) ✓ COMPLETE

**Purpose**: Install dependencies, configure tools, and setup infrastructure for accessibility and performance testing

- [X] T001 Install accessibility testing dependencies: `npm install --save-dev @axe-core/react@^4.8.0 vitest-axe@^0.1.0`
- [X] T002 Install Lighthouse CI dependencies: `npm install --save-dev @lhci/cli@^0.13.0 lighthouse@^11.0.0`
- [X] T003 [P] Create accessibility constants file at `src/lib/constants/accessibility.ts`
- [X] T004 [P] Create reduced motion hook at `src/lib/hooks/useReducedMotion.ts`
- [X] T005 [P] Create focus-visible hook at `src/lib/hooks/useFocusVisible.ts`
- [X] T006 [P] Create keyboard navigation hook at `src/lib/hooks/useKeyboardNav.ts`
- [X] T007 [P] Create animations stylesheet at `src/styles/animations.css`
- [X] T008 Create Lighthouse CI configuration at `lighthouserc.json`
- [X] T009 Create performance budget at `budget.json`
- [X] T010 [P] Update globals.css with accessibility focus styles and reduced-motion support at `app/globals.css`
- [X] T011 [P] Create error message templates at `src/lib/validation/errorMessages.ts`
- [X] T012 [P] Create validation hook at `src/hooks/useFormValidation.ts`

---

## Phase 2: Foundational (Blocking Prerequisites) ✓ COMPLETE

**Purpose**: Core accessibility infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T013 Create Skip Link component at `src/components/ui/SkipLink.tsx`
- [X] T014 Create Focus Trap hook at `src/lib/hooks/useFocusTrap.ts`
- [X] T015 Create Accessible Chart wrapper at `src/components/accessibility/ChartWrapper.tsx`
- [X] T016 Create Error Message component at `src/components/ui/ErrorMessage.tsx`
- [X] T017 Create Success Message component at `src/components/ui/SuccessMessage.tsx`
- [X] T018 Update root layout with skip links and font optimization at `app/layout.tsx`
- [X] T019 Create accessibility context at `src/contexts/AccessibilityContext.tsx`
- [X] T020 Create validation context at `src/contexts/ValidationContext.tsx`
- [X] T021 [P] Setup axe-core test configuration at `tests/setup/axe-config.ts`
- [X] T022 [P] Create accessibility test helpers at `tests/helpers/a11y-helpers.ts`

**Checkpoint**: Foundation ready ✓ - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Accessible Keyboard Navigation (Priority: P1) 🎯 MVP

**Goal**: Users with mobility impairments or keyboard-first workflows can navigate and operate the entire financial tracker application using only keyboard inputs

**Independent Test**: Navigate through all three modules (Cash Flow, Tax Planner, Retirement) using only Tab, Shift+Tab, Enter, Space, and Arrow keys, successfully completing core tasks like inputting income, adjusting allocations, and viewing results

### Tests for User Story 1 (TDD - Write FIRST, ensure they FAIL) ✓ COMPLETE

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T023 [P] [US1] Unit test for focus management hook at `tests/unit/accessibility/focus-management.test.ts`
- [X] T024 [P] [US1] Unit test for keyboard navigation hook at `tests/unit/accessibility/keyboard-navigation.test.ts`
- [X] T025 [P] [US1] Unit test for ARIA attributes at `tests/unit/accessibility/aria-attributes.test.ts`
- [X] T026 [P] [US1] Integration test for tab order at `tests/integration/tab-order.test.ts`
- [X] T027 [P] [US1] E2E test for keyboard-only Cash Flow workflow at `tests/e2e/keyboard-workflows.spec.ts`

### Implementation for User Story 1 (IN PROGRESS)

- [X] T028 [P] [US1] Enhance Button component with focus-visible and keyboard handlers in `src/components/ui/button.tsx`
- [X] T029 [P] [US1] Enhance Input component with focus-visible and ARIA attributes in `src/components/ui/input.tsx`
- [X] T030 [P] [US1] Enhance Slider component with full keyboard support (Arrow keys, Page Up/Down, Home/End) in `src/components/ui/slider.tsx`
- [X] T031 [P] [US1] Enhance Select component with keyboard navigation in `src/components/ui/select.tsx`
- [X] T032 [P] [US1] Enhance Tabs component with arrow key navigation in `src/components/ui/tabs.tsx`
- [X] T033 [US1] Add skip links to landing page at `app/page.tsx`
- [ ] T034 [US1] Add skip links to Cash Flow page at `app/cash-flow/page.tsx` (Pattern established - add `id="main-content" tabIndex={-1}` to main element)
- [ ] T035 [US1] Add skip links to Tax Planner page at `app/tax-planner/page.tsx` (Pattern established - add `id="main-content" tabIndex={-1}` to main element)
- [ ] T036 [US1] Add skip links to Retirement page at `app/retirement/page.tsx` (Pattern established - add `id="main-content" tabIndex={-1}` to main element)
- [ ] T037 [US1] Update AllocationSlider with keyboard navigation at `src/components/cash-flow/AllocationSlider.tsx`
- [ ] T038 [US1] Update IncomeInput with proper label association at `src/components/cash-flow/IncomeInput.tsx`
- [ ] T039 [US1] Update TaxBracketTable with keyboard navigation at `src/components/tax/TaxBracketTable.tsx`
- [ ] T040 [US1] Update AssetAllocation with keyboard controls at `src/components/retirement/AssetAllocation.tsx`
- [ ] T041 [US1] Verify all tests pass for keyboard navigation

**Checkpoint**: At this point, User Story 1 should be fully functional - all interactive elements are keyboard accessible

---

## Phase 4: User Story 2 - Mobile-Optimized Touch Interactions (Priority: P1)

**Goal**: Users accessing the application on mobile devices can comfortably interact with all controls using touch inputs, with appropriately sized touch targets and responsive layouts

**Independent Test**: Access all pages on mobile devices (iOS and Android), successfully complete primary tasks (income input, slider adjustments, viewing charts) with touch interactions, verify minimum 44px touch targets

### Tests for User Story 2 (TDD - Write FIRST, ensure they FAIL)

- [ ] T042 [P] [US2] Integration test for touch target sizes at `tests/integration/touch-targets.test.ts`
- [ ] T043 [P] [US2] Integration test for responsive layouts at `tests/integration/responsive-layout.test.ts`
- [ ] T044 [P] [US2] E2E test for mobile touch interactions at `tests/e2e/mobile-touch.spec.ts`

### Implementation for User Story 2

- [ ] T045 [P] [US2] Update Button component with minimum 44px touch targets in `src/components/ui/button.tsx`
- [ ] T046 [P] [US2] Update Input component with mobile font size ≥16px in `src/components/ui/input.tsx`
- [ ] T047 [P] [US2] Update Slider component with expanded touch area in `src/components/ui/slider.tsx`
- [ ] T048 [P] [US2] Update landing page with touch-friendly navigation cards at `app/page.tsx`
- [ ] T049 [US2] Update Cash Flow page with responsive layout at `app/cash-flow/page.tsx`
- [ ] T050 [US2] Update Tax Planner page with responsive layout at `app/tax-planner/page.tsx`
- [ ] T051 [US2] Update Retirement page with responsive layout at `app/retirement/page.tsx`
- [ ] T052 [US2] Update AllocationSlider with touch-friendly thumb size at `src/components/cash-flow/AllocationSlider.tsx`
- [ ] T053 [US2] Update CashFlowChart with responsive scaling at `src/components/cash-flow/CashFlowChart.tsx`
- [ ] T054 [US2] Update TaxBracketTable with responsive layout at `src/components/tax/TaxBracketTable.tsx`
- [ ] T055 [US2] Update WealthChart with responsive scaling at `src/components/retirement/WealthChart.tsx`
- [ ] T056 [US2] Verify all tests pass for touch targets and mobile layout

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - keyboard navigation works AND mobile touch interactions are optimized

---

## Phase 5: User Story 3 - Instant Visual Feedback (Priority: P2)

**Goal**: Users receive immediate visual feedback when interacting with the application, understanding the status of their actions through loading states, validation messages, and animation cues

**Independent Test**: Interact with forms, view loading states during calculations, observe validation feedback without page refreshes

### Tests for User Story 3 (TDD - Write FIRST, ensure they FAIL)

- [ ] T057 [P] [US3] Integration test for reduced motion support at `tests/integration/reduced-motion.test.ts`
- [ ] T058 [P] [US3] Unit test for validation messages at `tests/unit/validation/error-messages.test.ts`
- [ ] T059 [P] [US3] E2E test for loading states at `tests/e2e/loading-states.spec.ts`

### Implementation for User Story 3

- [ ] T060 [P] [US3] Enhance Button component with loading states and spinners in `src/components/ui/button.tsx`
- [ ] T061 [P] [US3] Enhance Input component with validation error display in `src/components/ui/input.tsx`
- [ ] T062 [P] [US3] Enhance Progress component with ARIA live regions in `src/components/ui/progress.tsx`
- [ ] T063 [P] [US3] Create loading spinner component at `src/components/ui/Spinner.tsx`
- [ ] T064 [US3] Update IncomeInput with validation messages at `src/components/cash-flow/IncomeInput.tsx`
- [ ] T065 [US3] Update AllocationSlider with real-time feedback at `src/components/cash-flow/AllocationSlider.tsx`
- [ ] T066 [US3] Update FinancialHealthScore with smooth animations at `src/components/cash-flow/FinancialHealthScore.tsx`
- [ ] T067 [US3] Update DeductionInput with validation at `src/components/tax/DeductionInput.tsx`
- [ ] T068 [US3] Update AgeInputs with validation messages at `src/components/retirement/AgeInputs.tsx`
- [ ] T069 [US3] Update GapAnalysis with error messaging at `src/components/retirement/GapAnalysis.tsx`
- [ ] T070 [US3] Add animations CSS with reduced-motion variants at `src/styles/animations.css`
- [ ] T071 [US3] Verify all tests pass for visual feedback and animations

**Checkpoint**: All three P1/P2 stories should now be independently functional - keyboard navigation, mobile optimization, and visual feedback all working

---

## Phase 6: User Story 4 - Consistent Typography and Spacing (Priority: P2)

**Goal**: Users experience a cohesive visual design across all pages with consistent typography hierarchy, spacing, and formatting that enhances readability

**Independent Test**: Compare heading sizes, spacing between elements, and number formatting across all three modules, verify consistency and hierarchy

### Tests for User Story 4 (TDD - Write FIRST, ensure they FAIL)

- [ ] T072 [P] [US4] Unit test for currency formatting at `tests/unit/formatting/currency.test.ts`
- [ ] T073 [P] [US4] Unit test for tabular numbers at `tests/unit/formatting/numbers.test.ts`
- [ ] T074 [P] [US4] Integration test for heading hierarchy at `tests/integration/heading-hierarchy.test.ts`

### Implementation for User Story 4

- [ ] T075 [P] [US4] Update utils.ts with consistent currency formatting in `src/lib/utils.ts`
- [ ] T076 [P] [US4] Create typography utilities for tabular numbers in `src/lib/utils/typography.ts`
- [ ] T077 [P] [US4] Update Card component with consistent spacing in `src/components/ui/card.tsx`
- [ ] T078 [P] [US4] Update Table component with tabular numbers in `src/components/ui/table.tsx`
- [ ] T079 [US4] Update landing page with heading hierarchy at `app/page.tsx`
- [ ] T080 [US4] Update CashFlowChart with formatted currency labels at `src/components/cash-flow/CashFlowChart.tsx`
- [ ] T081 [US4] Update FinancialHealthScore with consistent spacing at `src/components/cash-flow/FinancialHealthScore.tsx`
- [ ] T082 [US4] Update TaxSummary with currency formatting at `src/components/tax/TaxSummary.tsx`
- [ ] T083 [US4] Update TaxBracketTable with tabular numbers at `src/components/tax/TaxBracketTable.tsx`
- [ ] T084 [US4] Update SavingsInputs with currency formatting at `src/components/retirement/SavingsInputs.tsx`
- [ ] T085 [US4] Update WealthChart with formatted axes at `src/components/retirement/WealthChart.tsx`
- [ ] T086 [US4] Update globals.css with typography scale at `app/globals.css`
- [ ] T087 [US4] Verify all tests pass for typography and formatting

**Checkpoint**: Visual consistency achieved across all modules

---

## Phase 7: User Story 5 - Helpful Error Messages (Priority: P3)

**Goal**: Users encountering errors or validation issues receive clear, actionable guidance that helps them resolve problems rather than just stating what failed

**Independent Test**: Deliberately trigger validation errors, boundary conditions, and edge cases, verify messages guide toward solutions

### Tests for User Story 5 (TDD - Write FIRST, ensure they FAIL)

- [ ] T088 [P] [US5] Unit test for error message templates at `tests/unit/validation/error-messages.test.ts`
- [ ] T089 [P] [US5] E2E test for validation workflows at `tests/e2e/validation-workflows.spec.ts`

### Implementation for User Story 5

- [ ] T090 [P] [US5] Enhance error message templates with actionable guidance in `src/lib/validation/errorMessages.ts`
- [ ] T091 [P] [US5] Create validation helper utilities at `src/lib/validation/helpers.ts`
- [ ] T092 [P] [US5] Update Alert component for better error display in `src/components/ui/alert.tsx`
- [ ] T093 [US5] Update IncomeInput with solution-oriented errors at `src/components/cash-flow/IncomeInput.tsx`
- [ ] T094 [US5] Update AllocationSlider with helpful validation at `src/components/cash-flow/AllocationSlider.tsx`
- [ ] T095 [US5] Update DeductionInput with actionable errors at `src/components/tax/DeductionInput.tsx`
- [ ] T096 [US5] Update OptimizationTips with positive language at `src/components/tax/OptimizationTips.tsx`
- [ ] T097 [US5] Update AgeInputs with helpful validation at `src/components/retirement/AgeInputs.tsx`
- [ ] T098 [US5] Update GapAnalysis with solution-oriented messaging at `src/components/retirement/GapAnalysis.tsx`
- [ ] T099 [US5] Verify all tests pass for error messaging

**Checkpoint**: All P3 stories complete - error messages are now helpful and actionable

---

## Phase 8: User Story 6 - Performance Optimization (Priority: P3)

**Goal**: Users experience fast page loads and smooth interactions regardless of device capability or network conditions

**Independent Test**: Test using browser developer tools with CPU/network throttling, measure page load times, interaction responsiveness, and chart rendering performance

### Tests for User Story 6 (TDD - Write FIRST, ensure they FAIL)

- [ ] T100 [P] [US6] E2E Lighthouse performance test at `tests/e2e/performance.spec.ts`
- [ ] T101 [P] [US6] Integration test for lazy loading at `tests/integration/lazy-loading.test.ts`
- [ ] T102 [P] [US6] Unit test for font loading at `tests/unit/performance/font-loading.test.ts`

### Implementation for User Story 6

- [ ] T103 [P] [US6] Configure font subsetting and preloading in `app/layout.tsx`
- [ ] T104 [P] [US6] Create virtualized list component at `src/components/ui/VirtualList.tsx` (if needed for large data)
- [ ] T105 [P] [US6] Optimize animations for GPU acceleration in `src/styles/animations.css`
- [ ] T106 [US6] Add lazy loading to CashFlowChart at `src/components/cash-flow/CashFlowChart.tsx`
- [ ] T107 [US6] Add lazy loading to TaxBracketTable at `src/components/tax/TaxBracketTable.tsx`
- [ ] T108 [US6] Add lazy loading to WealthChart at `src/components/retirement/WealthChart.tsx`
- [ ] T109 [US6] Optimize image loading (if images added) with Next.js Image component
- [ ] T110 [US6] Setup Lighthouse CI workflow at `.github/workflows/lighthouse-ci.yml`
- [ ] T111 [US6] Configure performance budgets in `lighthouserc.json`
- [ ] T112 [US6] Run Lighthouse CI and verify performance score ≥90

**Checkpoint**: All user stories complete - application meets performance targets

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Screen reader support, comprehensive testing, and final validation

- [ ] T113 [P] Update CashFlowChart with accessible data table at `src/components/cash-flow/CashFlowChart.tsx`
- [ ] T114 [P] Update TaxBracketTable with screen reader support at `src/components/tax/TaxBracketTable.tsx`
- [ ] T115 [P] Update WealthChart with accessible data table at `src/components/retirement/WealthChart.tsx`
- [ ] T116 [P] Add ARIA live regions for calculation updates across all modules
- [ ] T117 [P] E2E screen reader test at `tests/e2e/screen-reader.spec.ts`
- [ ] T118 Run complete accessibility audit with axe-core across all pages
- [ ] T119 Run Lighthouse CI on all pages and verify scores (Performance ≥90, Accessibility ≥95)
- [ ] T120 Manual keyboard navigation test on all three modules
- [ ] T121 Manual screen reader test with NVDA/VoiceOver
- [ ] T122 Manual mobile testing on iOS and Android devices
- [ ] T123 Test at 200% browser zoom across all pages
- [ ] T124 Test with reduced motion enabled
- [ ] T125 [P] Update quickstart.md with implementation learnings at `specs/002-ux-ui-enhancement/quickstart.md`
- [ ] T126 [P] Document accessibility patterns at `docs/accessibility.md` (if docs folder exists)
- [ ] T127 Final code cleanup and refactoring for consistency

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-8)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed)
  - Or sequentially in priority order (US1 → US2 → US3 → US4 → US5 → US6)
- **Polish (Phase 9)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1 - Keyboard)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P1 - Mobile)**: Can start after Foundational - Builds on US1 components but independently testable
- **User Story 3 (P2 - Feedback)**: Can start after Foundational - Enhances US1/US2 components but independently testable
- **User Story 4 (P2 - Typography)**: Can start after Foundational - Enhances visual consistency independently
- **User Story 5 (P3 - Errors)**: Can start after Foundational - Enhances validation independently
- **User Story 6 (P3 - Performance)**: Can start after Foundational - Optimizes all pages independently

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD requirement)
- UI component enhancements marked [P] can run in parallel
- Page updates depend on component enhancements being complete
- Story verification depends on all implementation tasks complete

### Parallel Opportunities

- **Phase 1 Setup**: Tasks T003-T007, T010-T012 can run in parallel (different files)
- **Phase 2 Foundational**: Tasks T021-T022 can run in parallel
- **User Story 1**: Tests T023-T027 parallel, components T028-T032 parallel
- **User Story 2**: Tests T042-T044 parallel, components T045-T048 parallel
- **User Story 3**: Tests T057-T059 parallel, components T060-T063 parallel
- **User Story 4**: Tests T072-T074 parallel, components T075-T078 parallel
- **User Story 5**: Tests T088-T089 parallel, components T090-T092 parallel
- **User Story 6**: Tests T100-T102 parallel, components T103-T105 parallel
- **Phase 9 Polish**: Tasks T113-T116, T125-T126 can run in parallel
- **All user stories can be worked on in parallel by different team members after Foundational phase**

---

## Parallel Example: User Story 1 (Keyboard Navigation)

```bash
# Write all tests first (TDD):
Task T023: "Unit test for focus management hook at tests/unit/accessibility/focus-management.test.ts"
Task T024: "Unit test for keyboard navigation hook at tests/unit/accessibility/keyboard-navigation.test.ts"
Task T025: "Unit test for ARIA attributes at tests/unit/accessibility/aria-attributes.test.ts"
Task T026: "Integration test for tab order at tests/integration/tab-order.test.ts"
Task T027: "E2E test for keyboard-only Cash Flow workflow at tests/e2e/keyboard-workflows.spec.ts"

# Launch all component enhancements together (after tests fail):
Task T028: "Enhance Button component with focus-visible in src/components/ui/button.tsx"
Task T029: "Enhance Input component with ARIA in src/components/ui/input.tsx"
Task T030: "Enhance Slider component with keyboard support in src/components/ui/slider.tsx"
Task T031: "Enhance Select component with keyboard in src/components/ui/select.tsx"
Task T032: "Enhance Tabs component with arrow keys in src/components/ui/tabs.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1 & 2 Only - Both P1)

1. Complete Phase 1: Setup (T001-T012)
2. Complete Phase 2: Foundational (T013-T022) - CRITICAL
3. Complete Phase 3: User Story 1 - Keyboard Navigation (T023-T041)
4. Complete Phase 4: User Story 2 - Mobile Touch (T042-T056)
5. **STOP and VALIDATE**: Test both P1 stories independently
6. Deploy/demo if ready - **This is a viable MVP with keyboard and mobile accessibility**

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 (Keyboard) → Test independently → Deploy/Demo
3. Add User Story 2 (Mobile) → Test independently → Deploy/Demo (MVP!)
4. Add User Story 3 (Feedback) → Test independently → Deploy/Demo
5. Add User Story 4 (Typography) → Test independently → Deploy/Demo
6. Add User Story 5 (Errors) → Test independently → Deploy/Demo
7. Add User Story 6 (Performance) → Test independently → Deploy/Demo
8. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T022)
2. Once Foundational is done:
   - Developer A: User Story 1 (Keyboard) - T023-T041
   - Developer B: User Story 2 (Mobile) - T042-T056
   - Developer C: User Story 3 (Feedback) - T057-T071
   - Developer D: User Story 4 (Typography) - T072-T087
3. Stories complete and integrate independently
4. Remaining stories (US5, US6) can be added incrementally

---

## Task Summary

- **Total Tasks**: 127 tasks
- **Setup Phase**: 12 tasks
- **Foundational Phase**: 10 tasks
- **User Story 1 (P1 - Keyboard)**: 19 tasks (5 tests + 14 implementation)
- **User Story 2 (P1 - Mobile)**: 15 tasks (3 tests + 12 implementation)
- **User Story 3 (P2 - Feedback)**: 15 tasks (3 tests + 12 implementation)
- **User Story 4 (P2 - Typography)**: 16 tasks (3 tests + 13 implementation)
- **User Story 5 (P3 - Errors)**: 12 tasks (2 tests + 10 implementation)
- **User Story 6 (P3 - Performance)**: 13 tasks (3 tests + 10 implementation)
- **Polish Phase**: 15 tasks

**Parallel Opportunities**: 45 tasks marked [P] can run in parallel within their phase
**MVP Scope**: Phase 1 + Phase 2 + Phase 3 + Phase 4 = 56 tasks (44% of total)
**Test Coverage**: 19 test files following TDD approach

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- **TDD Requirement**: All tests MUST be written first and FAIL before implementation
- Verify tests fail before implementing (constitutional requirement)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Run `npm test && npm run lint` frequently
- Use quickstart.md for implementation guidance
- Consult research.md for best practices
- Reference component-contracts.ts for prop interfaces
