# Data Model: UX/UI State Management

**Feature**: 002-ux-ui-enhancement
**Date**: 2025-11-22
**Purpose**: Define UI state management patterns for accessibility, validation, and user preferences

---

## Overview

This feature enhances user experience through client-side UI state management. Unlike the existing financial data models (stored in IndexedDB), these state models are ephemeral and session-specific, managing interaction patterns, accessibility preferences, and validation states.

**Persistence Strategy**: Session storage and React state only - no persistent database changes required.

---

## 1. Focus State Management

### Purpose
Track keyboard navigation state to ensure logical focus order, prevent focus traps, and manage skip links.

### State Schema

```typescript
interface FocusState {
  /** Currently focused element ID */
  currentFocusId: string | null;

  /** Focus history for back-navigation patterns */
  focusHistory: string[];

  /** Active focus trap context (modal, dropdown) */
  trapContext: {
    isTrapped: boolean;
    containerId: string | null;
    returnFocusId: string | null; // Where to return focus when trap released
  };

  /** Skip link targets */
  skipTargets: {
    mainContent: string; // ID of main content region
    navigation: string;  // ID of navigation region
    footer: string;      // ID of footer region
  };
}
```

### State Transitions

```
1. User presses Tab
   → focusHistory.push(currentFocusId)
   → currentFocusId = nextFocusableElement.id

2. User opens modal
   → trapContext.returnFocusId = currentFocusId
   → trapContext.isTrapped = true
   → trapContext.containerId = modalId
   → currentFocusId = firstModalElement.id

3. User closes modal
   → currentFocusId = trapContext.returnFocusId
   → trapContext.isTrapped = false
   → trapContext.containerId = null

4. User presses skip link
   → currentFocusId = skipTargets[targetKey]
   → scrollIntoView(currentFocusId)
```

### Validation Rules

- `currentFocusId` must reference existing DOM element or be `null`
- `trapContext.isTrapped === true` requires `containerId !== null`
- `focusHistory` max length: 50 elements (prevent memory leak)
- Skip targets must point to elements with `tabindex="-1"` or focusable elements

### Related Components

- `src/lib/hooks/useFocusTrap.ts`: Focus trap implementation
- `src/lib/hooks/useFocusVisible.ts`: Focus visibility detection
- `src/components/ui/SkipLink.tsx`: Skip navigation component

---

## 2. Validation State

### Purpose
Manage form field validation states, error messages, and validation trigger events across all financial input forms.

### State Schema

```typescript
interface ValidationState {
  /** Field-level validation status */
  fields: Record<string, FieldValidation>;

  /** Form-level validation summary */
  formState: {
    isValid: boolean;
    isDirty: boolean;
    isSubmitting: boolean;
    touchedFields: Set<string>;
  };

  /** Error message associations for aria-describedby */
  errorMessageIds: Record<string, string>;
}

interface FieldValidation {
  /** Validation status */
  status: 'pristine' | 'valid' | 'invalid';

  /** Current field value */
  value: unknown;

  /** Validation error (if status === 'invalid') */
  error: ValidationError | null;

  /** Has user interacted with field? */
  touched: boolean;

  /** Validation trigger events */
  validateOn: 'blur' | 'change' | 'submit';
}

interface ValidationError {
  /** Error type (required, tooHigh, tooLow, notNumber, etc.) */
  type: string;

  /** User-facing error message */
  message: string;

  /** Suggested action to fix */
  action: string;

  /** Optional suggestion/tip */
  suggestion?: string;

  /** Values for message interpolation */
  values?: Record<string, string | number>;
}
```

### State Transitions

```
1. User focuses input
   → fields[fieldId].touched = false (until blur)

2. User types in input (validateOn: 'change')
   → fields[fieldId].value = newValue
   → validate(newValue)
   → fields[fieldId].status = 'valid' | 'invalid'
   → formState.isDirty = true

3. User blurs input (validateOn: 'blur')
   → fields[fieldId].touched = true
   → validate(fields[fieldId].value)
   → fields[fieldId].status = 'valid' | 'invalid'
   → if invalid: set focus to field, announce error to screen reader

4. User submits form
   → formState.isSubmitting = true
   → validate all fields
   → if any invalid:
       → formState.isSubmitting = false
       → focus first invalid field
       → announce error count to screen reader
   → if all valid:
       → process form
       → formState.isSubmitting = false
```

### Validation Rules

**Income Field**:
```typescript
function validateIncome(value: number): ValidationError | null {
  if (value === null || value === undefined) {
    return {
      type: 'required',
      message: 'Please enter your monthly income to continue',
      action: 'Enter an amount between ฿0 and ฿10,000,000'
    };
  }

  if (typeof value !== 'number' || isNaN(value)) {
    return {
      type: 'notNumber',
      message: 'Income must be a number',
      action: 'Enter digits only, without currency symbols or commas'
    };
  }

  if (value < 0) {
    return {
      type: 'tooLow',
      message: 'Income should be greater than ฿0',
      action: 'Enter your estimated monthly income'
    };
  }

  if (value > 10_000_000) {
    return {
      type: 'tooHigh',
      message: 'Income must be below ฿10,000,000 per month',
      action: 'Please adjust your entry to a realistic monthly income'
    };
  }

  return null; // Valid
}
```

**Allocation Field**:
```typescript
function validateAllocations(
  savings: number,
  necessities: number,
  wants: number
): ValidationError | null {
  const total = savings + necessities + wants;

  if (total !== 100) {
    const highest = Math.max(savings, necessities, wants);
    const highestName = savings === highest ? 'Savings' :
                        necessities === highest ? 'Necessities' : 'Wants';
    const difference = Math.abs(100 - total);

    return {
      type: 'notHundred',
      message: 'Allocations must total 100%',
      action: `Currently at ${total}%. Adjust sliders to reach exactly 100%`,
      suggestion: `Try ${total > 100 ? 'reducing' : 'increasing'} ${highestName} by ${difference}%`,
      values: { current: total, highest: highestName, difference }
    };
  }

  if ([savings, necessities, wants].some(v => v < 0)) {
    return {
      type: 'negative',
      message: 'Allocation percentages cannot be negative',
      action: 'Use the sliders or enter a positive number'
    };
  }

  return null; // Valid
}
```

### Related Components

- `src/lib/validation/errorMessages.ts`: Error message templates
- `src/components/ui/ErrorMessage.tsx`: Error display component
- `src/hooks/useFormValidation.ts`: Form validation hook

---

## 3. User Preferences

### Purpose
Detect and respect user preferences for reduced motion, color scheme, and zoom level to enhance accessibility.

### State Schema

```typescript
interface UserPreferences {
  /** Reduced motion preference from media query */
  motion: {
    preference: 'reduce' | 'no-preference';
    isReduced: boolean; // Computed: preference === 'reduce'
  };

  /** Color scheme preference (if dark mode implemented) */
  colorScheme: {
    preference: 'light' | 'dark' | 'system';
    resolved: 'light' | 'dark'; // Resolved system preference
  };

  /** Zoom level detection */
  zoom: {
    level: number; // 1.0 = 100%, 2.0 = 200%
    isEnlarged: boolean; // level > 1.5
  };

  /** High contrast mode (Windows) */
  contrast: {
    isHighContrast: boolean;
    scheme: 'active' | 'no-preference';
  };
}
```

### State Detection

```typescript
// Detect reduced motion preference
const motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
preferences.motion.preference = motionMediaQuery.matches ? 'reduce' : 'no-preference';
preferences.motion.isReduced = motionMediaQuery.matches;

// Detect color scheme preference
const colorMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
if (preferences.colorScheme.preference === 'system') {
  preferences.colorScheme.resolved = colorMediaQuery.matches ? 'dark' : 'light';
}

// Detect zoom level
const zoomLevel = Math.round(window.devicePixelRatio * 100) / 100;
preferences.zoom.level = zoomLevel;
preferences.zoom.isEnlarged = zoomLevel > 1.5;

// Detect high contrast (Windows)
const contrastMediaQuery = window.matchMedia('(prefers-contrast: more)');
preferences.contrast.isHighContrast = contrastMediaQuery.matches;
```

### State Listeners

```typescript
// Listen for preference changes
useEffect(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colorQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function updatePreferences() {
    setPreferences({
      motion: {
        preference: motionQuery.matches ? 'reduce' : 'no-preference',
        isReduced: motionQuery.matches
      },
      colorScheme: {
        ...preferences.colorScheme,
        resolved: colorQuery.matches ? 'dark' : 'light'
      }
    });
  }

  motionQuery.addEventListener('change', updatePreferences);
  colorQuery.addEventListener('change', updatePreferences);

  return () => {
    motionQuery.removeEventListener('change', updatePreferences);
    colorQuery.removeEventListener('change', updatePreferences);
  };
}, []);
```

### Related Components

- `src/lib/hooks/useReducedMotion.ts`: Reduced motion hook
- `src/lib/hooks/useColorScheme.ts`: Color scheme hook
- `src/lib/hooks/useZoomLevel.ts`: Zoom detection hook

---

## 4. Interaction Metrics

### Purpose
Collect interaction data for testing and UX analysis (development/testing only - no analytics/tracking in production).

### State Schema

```typescript
interface InteractionMetrics {
  /** Keyboard navigation paths */
  keyboard: {
    navigationPath: string[]; // Sequence of focused element IDs
    keyPresses: Record<string, number>; // Key press counts
    averageTabsToTarget: number; // Efficiency metric
  };

  /** Touch event tracking */
  touch: {
    targets: Record<string, number>; // Element ID → touch count
    missTouches: number; // Touches outside interactive elements
    touchDuration: number[]; // Hold duration (ms)
  };

  /** Form completion metrics */
  forms: {
    completionTime: Record<string, number>; // Form ID → ms to complete
    errorEncounters: Record<string, number>; // Field ID → error count
    validationRetries: Record<string, number>; // Field ID → retry count
  };

  /** Performance metrics */
  performance: {
    frameDrops: number; // Frames below 55fps
    layoutShifts: number; // CLS events
    longTasks: number; // Tasks >50ms
  };
}
```

### Collection Rules

```typescript
// Only collect in development/test environments
const shouldCollectMetrics = process.env.NODE_ENV !== 'production';

if (shouldCollectMetrics) {
  // Track keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      metrics.keyboard.navigationPath.push(document.activeElement?.id || 'unknown');
      metrics.keyboard.keyPresses.Tab = (metrics.keyboard.keyPresses.Tab || 0) + 1;
    }
  });

  // Track touch events
  document.addEventListener('touchstart', (e) => {
    const target = e.target as HTMLElement;
    const targetId = target.id || target.getAttribute('data-testid') || 'unknown';

    if (isInteractiveElement(target)) {
      metrics.touch.targets[targetId] = (metrics.touch.targets[targetId] || 0) + 1;
    } else {
      metrics.touch.missTouches++;
    }
  });
}
```

### Privacy Guarantee

**IMPORTANT**: Interaction metrics are:
- **Never sent to external servers**
- **Only collected in development/test environments**
- **Cleared on page reload**
- **Not persisted to localStorage or IndexedDB**
- **Used solely for improving test coverage and UX**

```typescript
// Explicitly disable in production
export function useInteractionMetrics() {
  if (process.env.NODE_ENV === 'production') {
    return null; // No metrics in production
  }

  const [metrics, setMetrics] = useState<InteractionMetrics>(initialState);

  // Development/test only metrics collection
  return metrics;
}
```

### Related Files

- `src/lib/metrics/interactions.ts`: Metrics collection (dev/test only)
- `tests/integration/ux-metrics.test.ts`: Metrics validation tests

---

## State Management Implementation

### Technology Choice

**Decision**: Use React hooks and Context API for state management.

**Rationale**:
- No external state management needed (Redux, Zustand, etc.)
- UI state is component-scoped or page-scoped
- React Context provides sufficient performance for form validation
- Keeps bundle size minimal

### Context Providers

```typescript
// src/contexts/AccessibilityContext.tsx
interface AccessibilityContextValue {
  focusState: FocusState;
  userPreferences: UserPreferences;
  setFocusState: (state: FocusState) => void;
}

export const AccessibilityContext = createContext<AccessibilityContextValue>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [focusState, setFocusState] = useState<FocusState>(initialFocusState);
  const userPreferences = useUserPreferences(); // Hook for detecting preferences

  return (
    <AccessibilityContext.Provider value={{ focusState, userPreferences, setFocusState }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

// Usage in components
function SomeComponent() {
  const { focusState, userPreferences } = useAccessibility();

  return (
    <div className={userPreferences.motion.isReduced ? '' : 'animate-fade-in'}>
      {/* Component content */}
    </div>
  );
}
```

```typescript
// src/contexts/ValidationContext.tsx
interface ValidationContextValue {
  validationState: ValidationState;
  validate: (fieldId: string, value: unknown) => void;
  resetValidation: () => void;
}

export const ValidationContext = createContext<ValidationContextValue>(null);

export function ValidationProvider({ children }: { children: ReactNode }) {
  const [validationState, setValidationState] = useState<ValidationState>(initialState);

  const validate = useCallback((fieldId: string, value: unknown) => {
    const error = validators[fieldId]?.(value) || null;

    setValidationState(prev => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldId]: {
          ...prev.fields[fieldId],
          value,
          status: error ? 'invalid' : 'valid',
          error
        }
      }
    }));
  }, []);

  return (
    <ValidationContext.Provider value={{ validationState, validate, resetValidation }}>
      {children}
    </ValidationContext.Provider>
  );
}
```

---

## Testing State Models

### Unit Tests

```typescript
// tests/unit/state/validation.test.ts
describe('Validation State', () => {
  it('transitions from pristine to invalid on blur with error', () => {
    const { result } = renderHook(() => useValidation());

    // Initially pristine
    expect(result.current.validationState.fields.income.status).toBe('pristine');

    // User enters invalid value and blurs
    act(() => {
      result.current.validate('income', -1000);
    });

    expect(result.current.validationState.fields.income.status).toBe('invalid');
    expect(result.current.validationState.fields.income.error?.type).toBe('tooLow');
  });
});
```

### Integration Tests

```typescript
// tests/integration/focus-management.test.ts
describe('Focus Management', () => {
  it('returns focus to trigger after modal closes', async () => {
    const { getByRole, getByText } = render(<CashFlowPage />);

    const openButton = getByRole('button', { name: /open details/i });
    openButton.focus();

    // Open modal
    await userEvent.click(openButton);

    const modal = getByRole('dialog');
    expect(modal).toBeInTheDocument();
    expect(modal).toHaveFocus();

    // Close modal
    await userEvent.click(getByText(/close/i));

    // Focus returns to trigger button
    expect(openButton).toHaveFocus();
  });
});
```

---

## Summary

This data model defines ephemeral UI state patterns that enhance accessibility, validation, and user experience without requiring persistent data storage. All state is session-scoped and privacy-preserving, aligning with the application's privacy-first constitutional principle.

**Key Characteristics**:
- **Ephemeral**: No persistent storage required
- **Privacy-preserving**: No data transmitted externally
- **Accessible**: Supports WCAG 2.1 AA compliance
- **Type-safe**: Full TypeScript definitions
- **Testable**: Clear state transitions and validation rules
