# Financial Tracker

A comprehensive financial planning application built with Next.js 16, React 19, and TypeScript.

## Features

- **Cash Flow Management**: Track monthly income, expenses, debt, and investments with real-time financial health scoring
- **Tax Planning**: Calculate Thai personal income tax (coming soon)
- **Retirement Planning**: Plan for retirement with projections (coming soon)

## Tech Stack

- **Framework**: Next.js 16 with React 19 and TypeScript 5
- **UI**: shadcn/ui components with Tailwind CSS
- **Data**: IndexedDB (via Dexie.js) for offline-first persistence
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation
- **Testing**: Vitest for unit/integration tests, Playwright for E2E tests
- **Compiler**: React Compiler for automatic optimization

## Prerequisites

- Node.js 24.11.1 LTS (use `nvm use` to auto-switch)
- pnpm 10.x (install with `npm install -g pnpm`)

## Getting Started

### Installation

```bash
# Install dependencies
pnpm install
```

### Development

```bash
# Start development server
pnpm dev

# Open http://localhost:3000/cash-flow
```

### Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run with coverage
pnpm test:coverage

# Run E2E tests
pnpm test:e2e

# Run E2E tests with UI
pnpm test:e2e:ui
```

### Building

```bash
# Build for production (static export)
pnpm build

# The output will be in the /out directory
```

### Type Checking

```bash
# Run TypeScript type checking
pnpm type-check
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── cash-flow/         # Cash flow management page
│   └── page.tsx           # Landing page
├── src/
│   ├── components/        # React components
│   │   ├── cash-flow/    # Cash flow specific components
│   │   └── ui/           # shadcn/ui components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and business logic
│   │   ├── calculations/ # Financial calculations
│   │   ├── constants/    # Thai tax constants
│   │   ├── storage/      # IndexedDB operations
│   │   └── types/        # TypeScript types
└── tests/
    ├── unit/             # Unit tests
    ├── integration/      # Integration tests
    └── e2e/              # E2E tests
```

## Development Practices

- **TDD**: Test-Driven Development with unit tests written first
- **Type Safety**: Strict TypeScript configuration with Zod runtime validation
- **Offline-First**: IndexedDB for local data persistence
- **Real-Time**: Debounced auto-save with instant local calculations
- **Accessibility**: ARIA attributes and keyboard navigation

## Scripts

- `pnpm dev` - Start development server with Turbopack
- `pnpm build` - Build for production (static export)
- `pnpm start` - Start production server (not used for static export)
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test:coverage` - Run tests with coverage
- `pnpm test:e2e` - Run E2E tests
- `pnpm test:e2e:ui` - Run E2E tests with Playwright UI
- `pnpm type-check` - Run TypeScript type checking

## License

Private project
