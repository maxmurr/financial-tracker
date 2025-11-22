# Implementation Plan: UX/UI Enhancement Following Vercel Design Guidelines

**Branch**: `002-ux-ui-enhancement` | **Date**: 2025-11-22 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-ux-ui-enhancement/spec.md`

## Summary

This feature enhances the user experience and interface of the financial tracker application by implementing Vercel's design guidelines and rich web application principles. The primary requirement is to improve accessibility (keyboard navigation, WCAG 2.1 AA compliance), mobile optimization (44px touch targets, responsive layouts), visual consistency (typography, spacing, animations), performance (sub-500ms updates, lazy loading), and helpful error messaging across all three modules (Cash Flow, Tax Planner, Retirement).

Technical approach focuses on CSS-based enhancements using Tailwind utility classes, shadcn/ui component refinements, `:focus-visible` pseudo-class for keyboard navigation, `prefers-reduced-motion` media query support, and accessibility testing via axe-core and Lighthouse CI.

## Technical Context

**Language/Version**: TypeScript 5.7 with Next.js 16.0.3, React 19.0
**Primary Dependencies**: Tailwind CSS 3.4.17, shadcn/ui (Radix UI primitives), Recharts 2.15.0, Vitest 2.1.8, Playwright 1.49.1
**Storage**: IndexedDB via Dexie 4.0.11 (no changes required for this feature)
**Testing**: Vitest for unit/integration tests, Playwright for E2E accessibility testing
**Target Platform**: Modern browsers (Chrome/Edge 90+, Firefox 88+, Safari 14+) on desktop and mobile devices
**Project Type**: Web application (Next.js SSG mode with client-side hydration)
**Performance Goals**: <500ms calculation updates, <3s page load on 3G, Lighthouse Performance >90, Lighthouse Accessibility >95
**Constraints**: Must maintain offline-first PWA functionality, client-side only (no server APIs), backward compatibility with existing localStorage/IndexedDB data, zero layout shift (CLS score 0)
**Scale/Scope**: 3 main modules (Cash Flow, Tax Planner, Retirement), ~25 React components to enhance, 10 edge cases to handle

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Privacy-First ✓ PASS
- **Requirement**: All data remains client-side only
- **Status**: No changes to data handling. UX/UI enhancements are purely presentational.
- **Compliance**: Full compliance - no external APIs or tracking added.

### Offline-First ✓ PASS
- **Requirement**: Application must function without internet connectivity
- **Status**: CSS/JS enhancements work offline. No new network dependencies.
- **Compliance**: Full compliance - all enhancements are static assets.

### Mobile-First ✓ PASS
- **Requirement**: Responsive design for all screen sizes
- **Status**: This feature directly improves mobile UX with 44px touch targets and responsive layouts.
- **Compliance**: Full compliance - feature enhances mobile-first approach.

### Test-First Development ✓ PASS
- **Requirement**: TDD mandatory for all features
- **Status**: Will write accessibility tests, visual regression tests, and E2E keyboard navigation tests before implementation.
- **Compliance**: Full compliance - tests defined in Phase 1, implementation in /speckit.tasks.

### Type Safety ✓ PASS
- **Requirement**: TypeScript strict mode enforced
- **Status**: No new types required. Existing component props already typed. CSS enhancements only.
- **Compliance**: Full compliance - strict mode remains enabled.

### Technology Stack ✓ PASS
- **Framework**: Next.js 16 ✓ (current version)
- **Build Mode**: Static Site Generation ✓ (output: 'export')
- **Styling**: Tailwind CSS ✓ (current styling system)
- **Storage**: IndexedDB via Dexie ✓ (no changes)
- **Deployment**: Vercel ✓ (current deployment)

### Performance Standards ⚠️ ENHANCED
- **Current**: FCP <1.5s, TTI <3s, Lighthouse >90
- **Enhancement**: Adding performance optimizations (lazy loading, font subsetting, virtualization)
- **Compliance**: Improves existing standards - full compliance.

### Accessibility Requirements ⚠️ ENHANCED
- **Current**: Basic accessibility via shadcn/ui
- **Enhancement**: WCAG 2.1 AA compliance, keyboard navigation, screen reader support
- **Compliance**: Improves existing standards - full compliance.

**Constitution Check Result**: ✓ ALL GATES PASSED - No violations. Feature enhances constitutional compliance.

## Project Structure

### Documentation (this feature)

```text
specs/002-ux-ui-enhancement/
├── spec.md              # Feature specification (completed)
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (accessibility patterns, animation best practices)
├── data-model.md        # Phase 1 output (UI state management for validation, focus states)
├── quickstart.md        # Phase 1 output (developer guide for UX/UI enhancements)
├── contracts/           # Phase 1 output (accessibility testing contracts, component APIs)
└── checklists/
    └── requirements.md  # Quality validation checklist (completed)
```

### Source Code (repository root)

```text
# Next.js App Router Structure
app/
├── globals.css          # Enhanced with accessibility CSS, focus-visible styles, reduced-motion
├── layout.tsx           # Skip links, font optimization, viewport meta tags
├── page.tsx             # Landing page with improved keyboard navigation
├── cash-flow/page.tsx   # Enhanced accessibility and mobile touch targets
├── tax-planner/page.tsx # Enhanced accessibility and mobile touch targets
└── retirement/page.tsx  # Enhanced accessibility and mobile touch targets

src/
├── components/
│   ├── ui/              # Enhanced shadcn/ui components
│   │   ├── button.tsx   # Focus-visible, touch target size, loading states
│   │   ├── input.tsx    # Validation messaging, label association, mobile font size
│   │   ├── slider.tsx   # Keyboard operation, ARIA labels, touch targets
│   │   ├── card.tsx     # Consistent spacing, heading hierarchy
│   │   ├── tabs.tsx     # Keyboard navigation, focus management
│   │   ├── select.tsx   # Keyboard operation, ARIA support
│   │   ├── label.tsx    # Click-to-focus behavior
│   │   ├── tooltip.tsx  # Keyboard triggerable, screen reader text
│   │   ├── progress.tsx # ARIA live regions, percentage announcements
│   │   ├── badge.tsx    # Semantic color meanings
│   │   ├── alert.tsx    # Solution-oriented error messages
│   │   └── table.tsx    # Tabular numbers, optical alignment
│   ├── cash-flow/       # Module-specific component enhancements
│   │   ├── AllocationSlider.tsx    # Touch targets, keyboard control
│   │   ├── FinancialHealthScore.tsx # ARIA labels, color contrast
│   │   ├── CashFlowChart.tsx       # Responsive scaling, screen reader data tables
│   │   └── IncomeInput.tsx         # Validation messages, mobile keyboard
│   ├── tax/             # Module-specific component enhancements
│   │   ├── TaxBracketTable.tsx     # Tabular numbers, responsive layout
│   │   ├── DeductionInput.tsx      # Validation messaging
│   │   ├── TaxSummary.tsx          # Currency formatting consistency
│   │   └── OptimizationTips.tsx    # Positive language, clear CTAs
│   └── retirement/      # Module-specific component enhancements
│       ├── AgeInputs.tsx           # Validation messages
│       ├── SavingsInputs.tsx       # Currency formatting
│       ├── GapAnalysis.tsx         # Error messaging
│       ├── AssetAllocation.tsx     # Touch targets, keyboard control
│       └── WealthChart.tsx         # Responsive scaling, accessibility
├── lib/
│   ├── utils.ts         # Enhanced currency formatting, number formatting utilities
│   ├── constants/
│   │   └── accessibility.ts # Touch target sizes, focus styles, motion preferences
│   └── hooks/
│       ├── useReducedMotion.ts # Detect prefers-reduced-motion
│       ├── useFocusVisible.ts  # Focus management utilities
│       └── useKeyboardNav.ts   # Keyboard navigation helpers
└── styles/
    └── animations.css   # GPU-accelerated animations, reduced-motion variants

tests/
├── unit/
│   ├── accessibility/
│   │   ├── focus-management.test.ts    # Focus trap, skip links
│   │   ├── keyboard-navigation.test.ts # Tab order, arrow keys
│   │   └── aria-attributes.test.ts     # ARIA labels, roles, states
│   ├── formatting/
│   │   ├── currency.test.ts            # Decimal consistency
│   │   └── numbers.test.ts             # Tabular number formatting
│   └── validation/
│       └── error-messages.test.ts      # Message clarity, actionability
├── integration/
│   ├── touch-targets.test.ts           # Minimum size verification
│   ├── responsive-layout.test.ts       # Viewport breakpoint tests
│   └── reduced-motion.test.ts          # Animation preference handling
└── e2e/
    ├── keyboard-workflows.spec.ts      # Complete keyboard-only flows
    ├── mobile-touch.spec.ts            # Touch interaction testing
    ├── screen-reader.spec.ts           # Screen reader compatibility
    └── performance.spec.ts             # Lighthouse CI integration
```

**Structure Decision**: This is a Next.js App Router web application using Tailwind CSS for styling. The project follows a component-based architecture with UI primitives in `src/components/ui/` (shadcn/ui pattern) and feature-specific components in module directories. Enhancements will be made across existing files with new accessibility utilities and hooks added to `src/lib/`. Testing structure mirrors the implementation with dedicated accessibility, formatting, and validation test suites.

## Complexity Tracking

> **No violations - table not required**

All constitutional requirements are met without exceptions. This feature enhances existing compliance rather than introducing complexity.

## Phase 0: Research & Best Practices

### Research Topics

1. **WCAG 2.1 AA Compliance Patterns**
   - **Question**: What are the specific WCAG 2.1 Level AA success criteria applicable to financial tracking applications?
   - **Need**: Comprehensive checklist of applicable criteria (keyboard access, color contrast, form labels, error identification, etc.)
   - **Output**: WCAG compliance checklist mapped to application components

2. **Focus Management Best Practices**
   - **Question**: How to implement `:focus-visible` effectively across all interactive elements while maintaining visual design?
   - **Need**: CSS patterns for focus indicators that meet 3:1 contrast ratio while avoiding distraction for mouse users
   - **Output**: Focus style utility classes and component patterns

3. **Mobile Touch Target Optimization**
   - **Question**: Best practices for implementing 44px touch targets while maintaining desktop visual design?
   - **Need**: Responsive techniques for expanding hit areas without affecting layout
   - **Output**: Touch target expansion patterns using padding/negative margins

4. **Reduced Motion Accessibility**
   - **Question**: How to implement `prefers-reduced-motion` across CSS animations and React component transitions?
   - **Need**: Animation pattern library with reduced-motion variants
   - **Output**: Animation utility classes and React hook for motion preferences

5. **Screen Reader Compatibility for Charts**
   - **Question**: How to make Recharts visualizations accessible to screen reader users?
   - **Need**: Patterns for providing data table alternatives and ARIA live region announcements
   - **Output**: Chart accessibility wrapper component

6. **Keyboard Navigation for Sliders**
   - **Question**: What are the ARIA Authoring Practices for slider components with keyboard control?
   - **Need**: Arrow key increments, Page Up/Down, Home/End key patterns
   - **Output**: Enhanced slider component with full keyboard support

7. **Error Message Best Practices**
   - **Question**: What makes error messages actionable and solution-oriented?
   - **Need**: Copywriting patterns for validation messages that guide users
   - **Output**: Error message templates and validation message library

8. **Performance Budget for Animations**
   - **Question**: How to ensure animations stay within 60fps budget on mobile devices?
   - **Need**: GPU-accelerated CSS property patterns, will-change usage guidelines
   - **Output**: Performance-optimized animation utilities

9. **Font Loading Strategy**
   - **Question**: How to implement font subsetting and preloading to prevent layout shift?
   - **Need**: Unicode-range subsetting for Thai/English fonts, font-display strategies
   - **Output**: Font optimization configuration

10. **Lighthouse CI Integration**
    - **Question**: How to automate accessibility and performance testing in CI/CD pipeline?
    - **Need**: Lighthouse CI configuration with performance budgets and accessibility thresholds
    - **Output**: CI workflow configuration

### Research Output Location

All research findings will be documented in `specs/002-ux-ui-enhancement/research.md` with the following structure:

- **Decision**: Technology/pattern chosen
- **Rationale**: Why this approach was selected
- **Alternatives Considered**: What else was evaluated
- **Implementation Guidance**: Concrete examples and code patterns

## Phase 1: Design & Contracts

### Data Model

**Location**: `specs/002-ux-ui-enhancement/data-model.md`

This feature primarily deals with UI state rather than persistent data entities. The data model will document:

1. **Focus State Management**
   - Current focused element
   - Focus trap contexts (modals, dropdowns)
   - Skip link targets

2. **Validation State**
   - Field-level validation status (valid, invalid, pristine)
   - Error message associations
   - Validation trigger events (blur, submit)

3. **User Preferences**
   - Motion preference (reduced, no-preference)
   - Zoom level detection
   - Color scheme preference (if dark mode implemented)

4. **Interaction Metrics** (for testing/monitoring)
   - Keyboard navigation paths
   - Touch event targets
   - Form completion times

### API Contracts

**Location**: `specs/002-ux-ui-enhancement/contracts/`

Since this is a client-side UX enhancement with no backend, "contracts" refer to component APIs and accessibility interfaces:

1. **Enhanced Component Props** (`component-contracts.ts`)
   - Accessibility props (aria-label, aria-describedby, role)
   - Keyboard event handlers
   - Loading state props
   - Validation message props

2. **Accessibility Testing Contract** (`a11y-testing.contract.ts`)
   - axe-core rule configuration
   - Custom accessibility assertions
   - Keyboard navigation test helpers

3. **Performance Budget Contract** (`performance-budget.json`)
   - Lighthouse score thresholds (Performance >90, Accessibility >95)
   - Bundle size limits
   - Core Web Vitals targets (LCP <2.5s, CLS <0.1, FID <100ms)

### Developer Quickstart

**Location**: `specs/002-ux-ui-enhancement/quickstart.md`

Guide for developers implementing UX/UI enhancements:

1. **How to Add Keyboard Navigation to Components**
   - onKeyDown handler patterns
   - Focus management utilities
   - ARIA attribute requirements

2. **How to Ensure Touch Target Sizes**
   - Tailwind utility classes for min-touch-target
   - Visual vs. interactive size patterns

3. **How to Write Accessible Error Messages**
   - Error message templates
   - aria-describedby associations
   - Focus management on errors

4. **How to Test Accessibility Changes**
   - Running axe-core in tests
   - Keyboard navigation E2E tests
   - Screen reader testing checklist

5. **How to Optimize Animations for Performance**
   - GPU-accelerated property usage
   - Reduced-motion variants
   - Performance profiling tools

## Next Steps

After this planning phase completes:

1. **Phase 0 Execution**: Generate `research.md` by researching all 10 topics listed above
2. **Phase 1 Execution**: Generate `data-model.md`, `contracts/`, and `quickstart.md` based on research findings
3. **Agent Context Update**: Run `.specify/scripts/bash/update-agent-context.sh claude` to add UX/UI enhancement technologies to CLAUDE.md
4. **Re-evaluate Constitution**: Verify all constitutional requirements still met after design phase
5. **Phase 2 - Task Generation**: Run `/speckit.tasks` to generate dependency-ordered implementation tasks in `tasks.md`

**Status**: Ready to proceed to Phase 0 research.
