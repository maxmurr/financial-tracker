# Financial Tracker Constitution

## Core Principles

### I. Privacy-First
**All data remains client-side only**
- No external APIs or third-party services for data storage
- No analytics, telemetry, or tracking
- No user accounts or authentication systems required
- Financial data never leaves the user's device

### II. Offline-First
**Application must function without internet connectivity**
- Use IndexedDB for persistent local storage
- All features must work offline
- Service workers for offline capability
- No external dependencies for core functionality

### III. Mobile-First
**Responsive design for all screen sizes**
- Touch-friendly UI components
- Mobile breakpoints defined first, scale up to desktop
- Progressive enhancement approach
- Accessible on all devices

### IV. Test-First Development (NON-NEGOTIABLE)
**TDD mandatory for all features**
- Tests written → User approved → Tests fail → Implementation begins
- Red-Green-Refactor cycle strictly enforced
- No feature merges without passing tests
- Unit tests for business logic, E2E tests for critical user flows

### V. Type Safety
**TypeScript strict mode enforced**
- No `any` types without explicit justification
- All props, functions, and data structures fully typed
- Compile-time errors preferred over runtime errors
- Type definitions for all external data

## Technology Stack

### Required Technologies
- **Framework**: Next.js 16 with TypeScript
- **Build Mode**: Static Site Generation (`output: 'export'`)
- **Styling**: CSS Modules or Tailwind CSS (decision deferred to feature specs)
- **Storage**: IndexedDB (with fallback to localStorage)
- **Deployment**: Vercel

### Dependency Policy
- Minimize external dependencies
- Each dependency must be justified
- Prefer standard web APIs over libraries
- Regular dependency audits for security

## Development Workflow

### TDD Process
1. Write failing test that defines expected behavior
2. Get user approval for test coverage
3. Verify test fails
4. Implement minimum code to pass test
5. Refactor while keeping tests green
6. Repeat

### Testing Requirements
- **Unit Tests**: All business logic (calculations, data transformations, validation)
- **Integration Tests**: Component interactions, storage operations
- **E2E Tests**: Critical user flows (add transaction, view summary, export data)
- **Coverage Goal**: >80% for business logic

### Code Quality
- ESLint and Prettier enforced
- TypeScript strict mode enabled
- Meaningful component and function names
- Comments only where logic isn't self-evident

## Performance & Accessibility

### Performance Standards
- First Contentful Paint < 1.5s
- Time to Interactive < 3s
- Lighthouse Performance score > 90
- Bundle size monitored and minimized

### Accessibility Requirements
- WCAG 2.1 AA compliance minimum
- Keyboard navigation support
- Screen reader compatible
- Sufficient color contrast ratios

## Security & Privacy

### Data Security
- All data encrypted at rest (IndexedDB encryption)
- No data transmission to external servers
- Export functionality uses client-side generation only
- Clear data deletion capability

### Privacy Guarantees
- No cookies except for essential functionality
- No fingerprinting or tracking
- User data sovereignty - complete control
- Privacy policy transparency

## Governance

**Constitution Authority**
- This constitution supersedes all other development practices
- All feature specifications must align with these principles
- All pull requests must verify constitutional compliance
- Deviations require explicit documentation and approval

**Amendment Process**
- Amendments require clear justification
- Must update all dependent templates and documentation
- Version tracking mandatory

**Compliance Verification**
- Every PR checklist includes constitution compliance
- CI/CD pipeline enforces testing requirements
- TypeScript strict mode enforced via `tsconfig.json`
- Lighthouse CI for performance gates

**Version**: 1.0.0 | **Ratified**: 2025-11-22 | **Last Amended**: 2025-11-22
