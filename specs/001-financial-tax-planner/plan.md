# Implementation Plan: Financial & Tax Planner

**Branch**: `001-financial-tax-planner` | **Date**: 2025-11-22 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-financial-tax-planner/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Building an all-in-one financial, tax tracking, and retirement planner with minimal Apple-inspired design. The application provides three core features: (1) Cash Flow Management for tracking monthly income allocation with financial health scoring, (2) Thai Tax Optimization with deduction calculations and personalized tips, and (3) Retirement Planning with gap analysis and wealth projections. All functionality is client-side only with offline-first architecture using IndexedDB for privacy and data sovereignty.

## Technical Context

**Language/Version**: TypeScript 5.x with Next.js 16
**Primary Dependencies**: React 19, shadcn/ui components, Tailwind CSS, Recharts (for visualizations)
**Storage**: IndexedDB (primary), localStorage (fallback)
**Testing**: Vitest (unit/integration), Playwright (E2E)
**Target Platform**: Modern web browsers (Chrome, Safari, Firefox, Edge), mobile-responsive
**Project Type**: Web application (single-page static export)
**Performance Goals**: <500ms calculation updates, <2s page load, >90 Lighthouse score
**Constraints**: Offline-capable, no external APIs, client-side only, static export deployment
**Scale/Scope**: Single-user local data, 3 primary pages, minimal bundle size (<500KB gzipped)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Privacy-First ✅
- **Status**: PASS
- **Verification**: All data stored in IndexedDB/localStorage only. No external API calls for data storage. No user accounts or authentication required.

### Offline-First ✅
- **Status**: PASS
- **Verification**: Static export with Next.js, IndexedDB for persistence, service worker for offline capability. All calculations performed client-side.

### Mobile-First ✅
- **Status**: PASS
- **Verification**: shadcn/ui components are mobile-responsive, Tailwind CSS for responsive design, touch-friendly sliders and controls specified in requirements.

### Test-First Development (TDD) ✅
- **Status**: PASS
- **Verification**: Vitest for unit/integration tests, Playwright for E2E tests. Test coverage >80% for business logic mandated by constitution. Will follow red-green-refactor cycle.

### Type Safety ✅
- **Status**: PASS
- **Verification**: TypeScript with strict mode. All entities defined in spec (Cash Flow Profile, Tax Calculation, Retirement Plan) will have full type definitions.

### Technology Stack Compliance ✅
- **Status**: PASS
- **Verification**: Next.js 16 with TypeScript ✓, Static export mode ✓, IndexedDB storage ✓, Tailwind CSS (user specified) ✓

### Performance & Accessibility Gates
- **Status**: PASS (verified post-design)
- **Verification**:
  - Performance: Calculation functions designed for <100ms execution (see contracts/calculation-api.md)
  - Lighthouse: Static export + minimal dependencies (<500KB gzipped) + service worker = >90 score achievable
  - Accessibility: shadcn/ui built on Radix primitives (WCAG 2.1 AA compliant), keyboard navigation support designed in

**GATE RESULT**: ✅ PASS - All constitutional requirements met

---

## Post-Design Constitution Re-Evaluation

**Date**: 2025-11-22 (Phase 1 Complete)

### Privacy-First ✅ CONFIRMED
- **Design Review**:
  - Storage API uses only IndexedDB/localStorage (see contracts/storage-api.md)
  - No external API dependencies in calculation or storage layers
  - Export/import functions use client-side JSON generation only
  - No telemetry or tracking in service worker design

### Offline-First ✅ CONFIRMED
- **Design Review**:
  - All calculations are pure functions (no network dependencies)
  - Service worker caching strategy defined in research.md
  - IndexedDB + localStorage fallback ensures data availability offline
  - Static export deployment requires no server runtime

### Mobile-First ✅ CONFIRMED
- **Design Review**:
  - All components designed with mobile-responsive patterns
  - Touch-friendly controls (sliders, inputs) specified
  - Recharts supports touch interactions
  - shadcn/ui responsive by default

### Test-First Development ✅ CONFIRMED
- **Design Review**:
  - Quickstart.md provides complete TDD workflow (red-green-refactor)
  - Test coverage targets: 100% for calculations, 80% for components
  - Three-layer testing strategy: Unit (Vitest), Integration (Testing Library), E2E (Playwright)
  - Contracts define test requirements for each function

### Type Safety ✅ CONFIRMED
- **Design Review**:
  - Full TypeScript types in data-model.md (15+ interfaces)
  - Zod schemas for runtime validation (cashFlowSchema, taxSchema, retirementSchema)
  - Calculation API contracts specify full type signatures
  - No `any` types in design

### Technology Stack Compliance ✅ CONFIRMED
- **Design Review**:
  - Next.js 16 ✓
  - TypeScript strict mode ✓
  - Static export mode (`output: 'export'`) ✓
  - IndexedDB (Dexie.js) ✓
  - Tailwind CSS ✓

### Performance Standards ✅ CONFIRMED
- **Design Review**:
  - Calculation benchmarks: <10ms simple, <50ms complex, <100ms timelines
  - Bundle size target: <500KB gzipped (Recharts ~95KB, Dexie ~20KB, shadcn minimal)
  - Lighthouse >90 achievable with static export + minimal JS

### Accessibility Requirements ✅ CONFIRMED
- **Design Review**:
  - shadcn/ui components use Radix UI primitives (WCAG 2.1 AA)
  - Keyboard navigation designed in all components
  - ARIA labels specified in contracts
  - Color contrast requirements in design system

**FINAL GATE RESULT**: ✅ ALL CHECKS PASS - Ready for Phase 2 Implementation

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── (routes)/
│   ├── page.tsx                    # Landing/navigation page
│   ├── cash-flow/
│   │   └── page.tsx                # Cash flow management page
│   ├── tax-planner/
│   │   └── page.tsx                # Thai tax optimization page
│   └── retirement/
│       └── page.tsx                # Retirement planning page
├── layout.tsx                      # Root layout
└── globals.css                     # Global styles

src/
├── components/
│   ├── ui/                         # shadcn/ui components
│   ├── cash-flow/
│   │   ├── IncomeInput.tsx
│   │   ├── AllocationSlider.tsx
│   │   ├── FinancialHealthScore.tsx
│   │   └── CashFlowChart.tsx
│   ├── tax/
│   │   ├── TaxBracketTable.tsx
│   │   ├── DeductionInput.tsx
│   │   ├── TaxSummary.tsx
│   │   └── OptimizationTips.tsx
│   └── retirement/
│       ├── AgeInputs.tsx
│       ├── SavingsInputs.tsx
│       ├── GapAnalysis.tsx
│       ├── WealthChart.tsx
│       └── AssetAllocation.tsx
├── lib/
│   ├── calculations/
│   │   ├── cashFlow.ts             # Financial health, ratios
│   │   ├── tax.ts                  # Thai tax calculations
│   │   └── retirement.ts           # Compound growth, projections
│   ├── storage/
│   │   ├── indexedDB.ts            # IndexedDB wrapper
│   │   └── localStorage.ts         # localStorage fallback
│   ├── types/
│   │   ├── cashFlow.ts
│   │   ├── tax.ts
│   │   └── retirement.ts
│   ├── constants/
│   │   └── thaiTax.ts              # Tax brackets, limits
│   └── utils.ts                    # Formatters, validators
└── hooks/
    ├── useCashFlowData.ts
    ├── useTaxData.ts
    └── useRetirementData.ts

tests/
├── unit/
│   ├── calculations/
│   │   ├── cashFlow.test.ts
│   │   ├── tax.test.ts
│   │   └── retirement.test.ts
│   └── storage/
│       └── indexedDB.test.ts
├── integration/
│   └── components/                  # Component interaction tests
└── e2e/
    ├── cash-flow.spec.ts
    ├── tax-planner.spec.ts
    └── retirement.spec.ts

public/
├── sw.js                           # Service worker for offline
└── manifest.json                   # PWA manifest

tailwind.config.ts
components.json                      # shadcn/ui config
next.config.js                      # output: 'export'
tsconfig.json                       # strict mode enabled
vitest.config.ts
playwright.config.ts
```

**Structure Decision**: Single web application using Next.js App Router with static export. All business logic in `/src/lib/calculations/`, UI components organized by feature, and comprehensive test coverage across unit, integration, and E2E layers. No backend needed as all operations are client-side.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations detected. All constitution gates passed.
