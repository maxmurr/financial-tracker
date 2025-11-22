# Storage API Contract

**Feature**: Financial & Tax Planner
**Date**: 2025-11-22
**Type**: Client-Side Storage Interface

## Overview

This document defines the storage API for persisting user financial data in IndexedDB with localStorage fallback. All operations are asynchronous and return Promises.

---

## Storage Interface

### `FinancialDataStore`

**Purpose**: Abstract storage layer for financial data with offline-first architecture.

**Implementation**: IndexedDB (primary), localStorage (fallback), in-memory (last resort)

---

## Cash Flow Storage

### `saveCashFlow`

**Purpose**: Persist cash flow data to storage.

**Signature**:
```typescript
async function saveCashFlow(
  data: CashFlowProfile
): Promise<void>
```

**Parameters**:
- `data` (CashFlowProfile): Cash flow data to save

**Returns**:
- `Promise<void>`: Resolves on success

**Behavior**:
1. Validates data against `cashFlowSchema`
2. Sets `updatedAt` to current timestamp
3. Writes to IndexedDB `cashFlow` store
4. On IndexedDB failure, falls back to localStorage key `cashFlow:${userId}`

**Error Handling**:
```typescript
interface StorageError extends Error {
  code: 'VALIDATION_FAILED' | 'STORAGE_FAILED' | 'QUOTA_EXCEEDED';
  originalError?: Error;
}
```

**Examples**:
```typescript
await saveCashFlow({
  id: 'abc-123',
  userId: 'default',
  monthlyIncome: 100000,
  expenses: 40000,
  debt: 20000,
  investments: 30000,
  createdAt: new Date('2025-11-22'),
  updatedAt: new Date('2025-11-22')
});
// => Success (no return value)
```

**Test Coverage**: Required 100%

---

### `loadCashFlow`

**Purpose**: Retrieve cash flow data from storage.

**Signature**:
```typescript
async function loadCashFlow(
  userId: string = 'default'
): Promise<CashFlowProfile | null>
```

**Parameters**:
- `userId` (string): User identifier (default: 'default')

**Returns**:
- `Promise<CashFlowProfile | null>`: Stored data or null if not found

**Behavior**:
1. Attempts read from IndexedDB
2. On failure, attempts localStorage
3. Returns null if no data exists

**Examples**:
```typescript
const data = await loadCashFlow('default');
if (data) {
  console.log(data.monthlyIncome); // => 100000
} else {
  console.log('No saved data');
}
```

**Test Coverage**: Required 100%

---

### `deleteCashFlow`

**Purpose**: Remove cash flow data from storage.

**Signature**:
```typescript
async function deleteCashFlow(
  userId: string = 'default'
): Promise<void>
```

**Parameters**:
- `userId` (string): User identifier

**Returns**:
- `Promise<void>`: Resolves on success

**Behavior**:
1. Deletes from IndexedDB
2. Deletes from localStorage (if exists)

**Test Coverage**: Required 100%

---

## Tax Data Storage

### `saveTaxData`

**Purpose**: Persist tax calculation data.

**Signature**:
```typescript
async function saveTaxData(
  data: TaxCalculation
): Promise<void>
```

**Parameters**:
- `data` (TaxCalculation): Tax data to save

**Returns**:
- `Promise<void>`: Resolves on success

**Behavior**:
Similar to `saveCashFlow` but stores in `taxData` object store with `year` index.

**Examples**:
```typescript
await saveTaxData({
  id: 'tax-2025',
  userId: 'default',
  year: 2025,
  annualIncome: 1200000,
  personalDeduction: 60000,
  spouseCount: 1,
  childCount: 2,
  // ... other fields
  createdAt: new Date(),
  updatedAt: new Date()
});
```

**Test Coverage**: Required 100%

---

### `loadTaxData`

**Purpose**: Retrieve tax data for a specific year.

**Signature**:
```typescript
async function loadTaxData(
  userId: string = 'default',
  year?: number
): Promise<TaxCalculation | null>
```

**Parameters**:
- `userId` (string): User identifier
- `year` (number, optional): Tax year (default: current year)

**Returns**:
- `Promise<TaxCalculation | null>`: Stored data or null

**Behavior**:
1. Queries IndexedDB by `userId` and `year`
2. Falls back to localStorage key `taxData:${userId}:${year}`

**Examples**:
```typescript
const tax2025 = await loadTaxData('default', 2025);
const currentYearTax = await loadTaxData('default'); // Uses current year
```

**Test Coverage**: Required 100%

---

### `deleteTaxData`

**Purpose**: Remove tax data for a specific year.

**Signature**:
```typescript
async function deleteTaxData(
  userId: string = 'default',
  year?: number
): Promise<void>
```

**Test Coverage**: Required 100%

---

## Retirement Data Storage

### `saveRetirementPlan`

**Purpose**: Persist retirement plan data.

**Signature**:
```typescript
async function saveRetirementPlan(
  data: RetirementPlan
): Promise<void>
```

**Parameters**:
- `data` (RetirementPlan): Retirement plan to save

**Returns**:
- `Promise<void>`: Resolves on success

**Examples**:
```typescript
await saveRetirementPlan({
  id: 'retire-123',
  userId: 'default',
  currentAge: 30,
  retirementAge: 60,
  lifeExpectancy: 85,
  monthlySavings: 50000,
  expectedReturnRate: 3,
  inflationAdjusted: false,
  stocks: 1000000,
  funds: 500000,
  cash: 200000,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

**Test Coverage**: Required 100%

---

### `loadRetirementPlan`

**Purpose**: Retrieve retirement plan data.

**Signature**:
```typescript
async function loadRetirementPlan(
  userId: string = 'default'
): Promise<RetirementPlan | null>
```

**Returns**:
- `Promise<RetirementPlan | null>`: Stored data or null

**Test Coverage**: Required 100%

---

### `deleteRetirementPlan`

**Purpose**: Remove retirement plan data.

**Signature**:
```typescript
async function deleteRetirementPlan(
  userId: string = 'default'
): Promise<void>
```

**Test Coverage**: Required 100%

---

## Bulk Operations

### `exportAllData`

**Purpose**: Export all financial data as JSON for backup/migration.

**Signature**:
```typescript
async function exportAllData(
  userId: string = 'default'
): Promise<{
  cashFlow: CashFlowProfile | null;
  taxData: TaxCalculation | null;
  retirement: RetirementPlan | null;
  exportedAt: Date;
  version: string;
}>
```

**Returns**:
- Full data snapshot with metadata

**Examples**:
```typescript
const backup = await exportAllData('default');
const json = JSON.stringify(backup, null, 2);
// User can download as file
```

**Test Coverage**: Required 80%

---

### `importAllData`

**Purpose**: Import data from exported JSON.

**Signature**:
```typescript
async function importAllData(
  data: string,
  userId: string = 'default'
): Promise<{
  cashFlow: boolean;
  taxData: boolean;
  retirement: boolean;
}>
```

**Parameters**:
- `data` (string): JSON string from `exportAllData`
- `userId` (string): Target user ID

**Returns**:
- Status object indicating which entities were imported

**Validation**:
1. Parse JSON
2. Validate schema for each entity
3. Only import valid entities
4. Return success/failure per entity

**Examples**:
```typescript
const result = await importAllData(backupJson, 'default');
// => { cashFlow: true, taxData: true, retirement: false }
```

**Test Coverage**: Required 80%

---

### `clearAllData`

**Purpose**: Delete all financial data (factory reset).

**Signature**:
```typescript
async function clearAllData(
  userId: string = 'default'
): Promise<void>
```

**Behavior**:
1. Deletes all records for `userId` from IndexedDB
2. Clears corresponding localStorage keys
3. Does NOT delete database schema

**Test Coverage**: Required 100%

---

## Storage Utilities

### `getStorageInfo`

**Purpose**: Check storage availability and usage.

**Signature**:
```typescript
async function getStorageInfo(): Promise<{
  type: 'indexeddb' | 'localstorage' | 'memory';
  available: boolean;
  usage?: {
    used: number;      // Bytes used
    quota: number;     // Total quota
    percentage: number; // Usage percentage
  };
}>
```

**Returns**:
- Storage type in use
- Availability status
- Usage statistics (if available via StorageManager API)

**Examples**:
```typescript
const info = await getStorageInfo();
console.log(info);
// => { type: 'indexeddb', available: true, usage: { used: 12345, quota: 50000000, percentage: 0.02 } }
```

**Test Coverage**: Required 80%

---

### `checkStorageHealth`

**Purpose**: Verify storage is working correctly.

**Signature**:
```typescript
async function checkStorageHealth(): Promise<{
  healthy: boolean;
  errors: string[];
}>
```

**Behavior**:
1. Attempts write operation
2. Attempts read operation
3. Attempts delete operation
4. Returns health status and any errors

**Examples**:
```typescript
const health = await checkStorageHealth();
if (!health.healthy) {
  console.error('Storage issues:', health.errors);
}
```

**Test Coverage**: Required 80%

---

## IndexedDB Schema

### Database Configuration

```typescript
const DB_NAME = 'financial-tracker-db';
const DB_VERSION = 1;

const schema = {
  cashFlow: '&id, userId, updatedAt',
  taxData: '&id, userId, year, updatedAt',
  retirement: '&id, userId, updatedAt'
};
```

### Dexie.js Implementation

```typescript
import Dexie, { Table } from 'dexie';

export class FinancialTrackerDB extends Dexie {
  cashFlow!: Table<CashFlowProfile, string>;
  taxData!: Table<TaxCalculation, string>;
  retirement!: Table<RetirementPlan, string>;

  constructor() {
    super(DB_NAME);
    this.version(DB_VERSION).stores(schema);
  }
}

export const db = new FinancialTrackerDB();
```

---

## localStorage Fallback

### Key Structure

```typescript
const KEYS = {
  cashFlow: (userId: string) => `financial-tracker:cashFlow:${userId}`,
  taxData: (userId: string, year: number) => `financial-tracker:taxData:${userId}:${year}`,
  retirement: (userId: string) => `financial-tracker:retirement:${userId}`
};
```

### Serialization

All data stored in localStorage is JSON stringified:

```typescript
localStorage.setItem(key, JSON.stringify(data));
const data = JSON.parse(localStorage.getItem(key) || 'null');
```

### Quota Handling

```typescript
try {
  localStorage.setItem(key, value);
} catch (e) {
  if (e.name === 'QuotaExceededError') {
    throw new StorageError('localStorage quota exceeded', 'QUOTA_EXCEEDED');
  }
}
```

---

## Error Codes

```typescript
type StorageErrorCode =
  | 'VALIDATION_FAILED'      // Zod schema validation failed
  | 'STORAGE_FAILED'         // IndexedDB/localStorage unavailable
  | 'QUOTA_EXCEEDED'         // Storage quota exceeded
  | 'NOT_FOUND'              // Data does not exist
  | 'PARSE_ERROR'            // JSON parse failed (import)
  | 'VERSION_MISMATCH';      // Exported data version incompatible
```

---

## Performance Requirements

- **Save operations**: < 50ms (IndexedDB), < 10ms (localStorage)
- **Load operations**: < 30ms (IndexedDB), < 5ms (localStorage)
- **Delete operations**: < 20ms (IndexedDB), < 5ms (localStorage)
- **Export/Import**: < 200ms (all entities)

**Benchmark Test Coverage**: Required for all operations

---

## Privacy & Security

### Data Encryption
- IndexedDB data encrypted at rest by browser
- No additional encryption layer (per constitution, client-side only)

### Data Isolation
- All data scoped to origin (same-origin policy)
- No data shared across domains
- No external sync or cloud backup

### Data Deletion
- `clearAllData` provides complete deletion
- No data recovery after deletion
- User maintains full control

---

## Testing Strategy

### Unit Tests
- ✅ Save/Load/Delete for each entity
- ✅ Fallback behavior (IndexedDB → localStorage → memory)
- ✅ Validation errors
- ✅ Quota exceeded scenarios

### Integration Tests
- ✅ Concurrent operations
- ✅ Page refresh persistence
- ✅ Browser tab synchronization (if implementing BroadcastChannel)

### E2E Tests
- ✅ Save data → close browser → reopen → load data
- ✅ Export → clear → import → verify
- ✅ Offline mode (service worker + IndexedDB)

---

## Migration Strategy

### Version 1 (Current)
```typescript
db.version(1).stores(schema);
```

### Future Versions
```typescript
db.version(2).stores({
  ...schema,
  transactions: '&id, userId, date' // Hypothetical future feature
}).upgrade(tx => {
  // Migrate existing data if needed
});
```

**Upgrade Path**:
1. Detect schema version
2. Run migration scripts
3. Preserve user data
4. Log migration success/failure

---

## Summary

This contract defines a complete storage API with:
- ✅ CRUD operations for all entities
- ✅ IndexedDB with localStorage fallback
- ✅ Export/import for data portability
- ✅ Health checks and diagnostics
- ✅ Type-safe with full TypeScript definitions
- ✅ Performance optimized (<50ms operations)
- ✅ Privacy-first (client-side only, no external sync)

All operations align with constitutional requirements for offline-first and privacy-first architecture.
