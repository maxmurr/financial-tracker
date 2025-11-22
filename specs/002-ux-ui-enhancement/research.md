# Research: UX/UI Enhancement Best Practices

**Feature**: 002-ux-ui-enhancement
**Date**: 2025-11-22
**Purpose**: Research accessibility patterns, performance optimization, and UX best practices for implementing Vercel design guidelines

---

## 1. WCAG 2.1 AA Compliance Patterns

### Decision
Implement comprehensive WCAG 2.1 Level AA compliance focusing on these success criteria applicable to financial tracking applications:
- **2.1.1 Keyboard** (Level A): All functionality available via keyboard
- **2.1.2 No Keyboard Trap** (Level A): Keyboard focus can move away from components
- **2.4.3 Focus Order** (Level A): Logical tab order through interactive elements
- **2.4.7 Focus Visible** (Level AA): Keyboard focus indicator is visible
- **3.2.2 On Input** (Level A): Changing field values doesn't cause unexpected context changes
- **3.3.1 Error Identification** (Level A): Validation errors clearly identified
- **3.3.2 Labels or Instructions** (Level A): All form fields have associated labels
- **3.3.3 Error Suggestion** (Level AA): Error messages provide correction suggestions
- **4.1.3 Status Messages** (Level AA): Screen readers announced for dynamic content updates

### Rationale
Financial applications handle sensitive user data where accessibility is both a legal requirement and ethical imperative. These specific criteria directly address the identified user stories (keyboard navigation, error messaging, mobile optimization).

### Alternatives Considered
- **WCAG 2.2 Level AAA**: Too strict for initial implementation; AA provides excellent accessibility without over-engineering
- **Partial compliance**: Rejected as it would exclude users with disabilities

### Implementation Guidance

```typescript
// Component-level WCAG checklist
interface AccessibleComponentProps {
  // 3.3.2: Labels or Instructions
  'aria-label'?: string;
  'aria-labelledby'?: string;

  // 3.3.1: Error Identification
  'aria-invalid'?: boolean;
  'aria-describedby'?: string; // Links to error message

  // 4.1.3: Status Messages
  'aria-live'?: 'polite' | 'assertive';
  'role'?: string;
}

// Example: Income input with full WCAG compliance
<div>
  <label htmlFor="income" className="text-base font-semibold">
    Monthly Income
  </label>
  <input
    id="income"
    type="number"
    aria-invalid={hasError}
    aria-describedby={hasError ? "income-error" : undefined}
    className="focus-visible:ring-2 focus-visible:ring-primary"
  />
  {hasError && (
    <p id="income-error" className="text-destructive" role="alert">
      Please enter a value between ฿0 and ฿10,000,000
    </p>
  )}
</div>
```

**Testing Strategy**:
- Use axe-core automated testing for basic compliance
- Manual keyboard navigation testing for all workflows
- Screen reader testing with NVDA (Windows) and VoiceOver (macOS/iOS)

---

## 2. Focus Management Best Practices

### Decision
Implement `:focus-visible` pseudo-class for all interactive elements with 3:1 minimum contrast ratio focus indicators. Use Tailwind's `focus-visible:` variant to avoid showing focus rings on mouse clicks while maintaining keyboard accessibility.

### Rationale
`:focus-visible` solves the UX problem where mouse users find persistent focus rings distracting, while keyboard users need clear visual indicators. The 3:1 contrast ratio ensures WCAG 2.4.7 (Focus Visible) compliance.

### Alternatives Considered
- **`:focus` only**: Shows focus rings for mouse clicks, creating visual clutter
- **JavaScript-based focus detection**: More complex, less performant than CSS pseudo-class
- **Outline removal**: Accessibility violation, excludes keyboard users

### Implementation Guidance

```css
/* globals.css - Focus-visible base styles */
@layer base {
  *:focus-visible {
    @apply outline-none ring-2 ring-primary ring-offset-2;
  }

  /* Skip link styling */
  .skip-link:focus-visible {
    @apply absolute top-4 left-4 z-50 bg-primary text-primary-foreground px-4 py-2 rounded;
  }
}

/* Component-specific focus styles */
@layer components {
  /* Button focus states */
  .btn:focus-visible {
    @apply ring-2 ring-ring ring-offset-2 ring-offset-background;
  }

  /* Input focus states */
  .input:focus-visible {
    @apply ring-2 ring-primary border-primary;
  }

  /* Slider thumb focus states */
  .slider-thumb:focus-visible {
    @apply ring-4 ring-primary ring-offset-2;
  }
}
```

```typescript
// React hook for managing focus traps in modals/dialogs
export function useFocusTrap(isActive: boolean) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const focusableElements = containerRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    function handleTabKey(e: KeyboardEvent) {
      if (e.key !== 'Tab') return;

      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }

    containerRef.current.addEventListener('keydown', handleTabKey);
    firstElement.focus();

    return () => {
      containerRef.current?.removeEventListener('keydown', handleTabKey);
    };
  }, [isActive]);

  return containerRef;
}
```

**Tailwind Configuration**:
```javascript
// tailwind.config.ts - Ensure focus-visible variant enabled
module.exports = {
  theme: {
    extend: {
      ringWidth: {
        DEFAULT: '2px',
      },
      ringOffsetWidth: {
        DEFAULT: '2px',
      }
    }
  },
  variants: {
    extend: {
      ring: ['focus-visible'],
    }
  }
}
```

---

## 3. Mobile Touch Target Optimization

### Decision
Implement minimum 44x44px touch targets for all interactive elements on mobile using Tailwind's responsive utilities. Use negative margins to expand hit areas while maintaining visual design.

### Rationale
Apple's Human Interface Guidelines and Android Material Design both specify 44-48dp minimum touch targets. Users with motor impairments or large fingers need adequate target sizes to avoid mis-taps.

### Alternatives Considered
- **Visual size expansion**: Makes buttons too large on desktop, breaks visual hierarchy
- **JavaScript hit area expansion**: Complex, doesn't work for CSS-only interactions
- **Ignore mobile guidelines**: Excludes mobile users, violates accessibility standards

### Implementation Guidance

```typescript
// src/lib/constants/accessibility.ts
export const TOUCH_TARGETS = {
  MINIMUM_SIZE: 44, // pixels
  DESKTOP_SIZE: 24, // pixels for visual consistency
  EXPANSION_CLASS: 'min-h-[44px] min-w-[44px] md:min-h-[24px] md:min-w-[24px]',
} as const;

// Utility for calculating negative margin expansion
export function getTouchTargetClasses(visualSize: number = 24): string {
  const expansion = (TOUCH_TARGETS.MINIMUM_SIZE - visualSize) / 2;
  return `-m-[${expansion}px] p-[${expansion}px]`;
}
```

```tsx
// Example: Icon button with expanded hit area
import { TOUCH_TARGETS } from '@/lib/constants/accessibility';

export function IconButton({ icon: Icon, ...props }: IconButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        // Visual size: 24x24px
        "w-6 h-6 inline-flex items-center justify-center",
        // Touch target expansion: 44x44px on mobile, 24x24px on desktop
        TOUCH_TARGETS.EXPANSION_CLASS,
        // Negative margin compensates for touch target expansion
        "-m-2.5 p-2.5 md:m-0 md:p-0",
        "focus-visible:ring-2 focus-visible:ring-primary",
        props.className
      )}
    >
      <Icon className="w-6 h-6" />
    </button>
  );
}
```

```css
/* Alternative CSS-only approach */
@layer components {
  .touch-target {
    @apply relative;
  }

  /* Expand hit area using ::after pseudo-element */
  .touch-target::after {
    content: '';
    @apply absolute inset-0;
    @apply -m-2.5 p-2.5;
    @apply md:m-0 md:p-0;
  }
}
```

**Testing**:
```typescript
// tests/integration/touch-targets.test.ts
import { render } from '@testing-library/react';

test('interactive elements meet minimum touch target size on mobile', () => {
  const { container } = render(<CashFlowPage />);
  const buttons = container.querySelectorAll('button, a, input[type="checkbox"]');

  buttons.forEach(element => {
    const rect = element.getBoundingClientRect();
    const minSize = window.innerWidth < 768 ? 44 : 24;

    expect(rect.width).toBeGreaterThanOrEqual(minSize);
    expect(rect.height).toBeGreaterThanOrEqual(minSize);
  });
});
```

---

## 4. Reduced Motion Accessibility

### Decision
Implement `prefers-reduced-motion` media query support with React hook and Tailwind utilities. Provide reduced-motion variants for all animations, falling back to immediate state changes.

### Rationale
Users with vestibular disorders experience nausea, dizziness, and disorientation from animations. WCAG 2.3.3 (Animation from Interactions - Level AAA) and user preference settings must be respected.

### Alternatives Considered
- **Disable all animations**: Loses helpful visual feedback for users without motion sensitivity
- **Reduce animation duration only**: Not sufficient for users with severe vestibular disorders
- **Ignore preference**: Accessibility violation, can cause physical discomfort

### Implementation Guidance

```typescript
// src/lib/hooks/useReducedMotion.ts
import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
}
```

```css
/* src/styles/animations.css */
@layer utilities {
  /* Fade in animation with reduced motion variant */
  .animate-fade-in {
    animation: fadeIn 200ms ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Respect prefers-reduced-motion */
  @media (prefers-reduced-motion: reduce) {
    .animate-fade-in {
      animation: none;
      /* Instant appearance instead of animation */
    }
  }

  /* Slide transitions */
  .transition-slide {
    transition: transform 150ms ease-out, opacity 150ms ease-out;
  }

  @media (prefers-reduced-motion: reduce) {
    .transition-slide {
      transition: none;
    }
  }
}

/* GPU-accelerated properties only */
@layer components {
  .smooth-transform {
    /* Use transform and opacity (GPU-accelerated) */
    transition: transform 200ms ease-out, opacity 200ms ease-out;
    will-change: transform, opacity;
  }

  @media (prefers-reduced-motion: reduce) {
    .smooth-transform {
      transition: none;
      will-change: auto;
    }
  }
}
```

```tsx
// Usage in components
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

export function FinancialHealthScore({ score }: Props) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={cn(
      "transform transition-all",
      prefersReducedMotion ? "duration-0" : "duration-300 animate-fade-in"
    )}>
      <Progress
        value={score}
        className={prefersReducedMotion ? "" : "transition-all duration-500"}
      />
    </div>
  );
}
```

**Tailwind Plugin** (optional enhancement):
```javascript
// tailwind.config.ts
const plugin = require('tailwindcss/plugin');

module.exports = {
  plugins: [
    plugin(({ addVariant }) => {
      addVariant('motion-safe', '@media (prefers-reduced-motion: no-preference)');
      addVariant('motion-reduce', '@media (prefers-reduced-motion: reduce)');
    })
  ]
}

// Usage: motion-safe:animate-bounce motion-reduce:animate-none
```

---

## 5. Screen Reader Compatibility for Charts

### Decision
Provide data table alternatives for all Recharts visualizations, using visually-hidden tables with ARIA live regions for dynamic updates. Implement keyboard navigation for chart exploration.

### Rationale
Screen readers cannot interpret canvas-based or SVG charts without textual alternatives. WCAG 1.1.1 (Non-text Content) requires text alternatives for all non-text content.

### Alternatives Considered
- **ARIA labels only**: Insufficient for complex multi-series data
- **Long descriptions**: Too verbose for screen reader users
- **Skip charts entirely for screen reader users**: Excludes users from critical financial data

### Implementation Guidance

```tsx
// src/components/accessibility/ChartWrapper.tsx
interface ChartData {
  label: string;
  value: number;
  description?: string;
}

export function AccessibleChart({
  data,
  title,
  children
}: AccessibleChartProps) {
  const tableId = useId();

  return (
    <div>
      {/* Visual chart for sighted users */}
      <div aria-hidden="true">
        {children}
      </div>

      {/* Screen reader data table alternative */}
      <div className="sr-only">
        <table id={tableId}>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index}>
                <th scope="row">{row.label}</th>
                <td>{formatCurrency(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary for context */}
      <div
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      >
        {`${title}: ${data.length} categories displayed`}
      </div>
    </div>
  );
}

// Visually hidden utility
// globals.css
@layer utilities {
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }

  .sr-only-focusable:focus {
    position: static;
    width: auto;
    height: auto;
    padding: inherit;
    margin: inherit;
    overflow: visible;
    clip: auto;
    white-space: normal;
  }
}
```

```tsx
// Example: Cash Flow Chart with accessibility
export function CashFlowChart({ allocations }: Props) {
  const chartData = [
    { label: 'Savings', value: allocations.savings },
    { label: 'Necessities', value: allocations.necessities },
    { label: 'Wants', value: allocations.wants },
  ];

  return (
    <AccessibleChart
      data={chartData}
      title="Monthly Budget Allocation"
    >
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="label" />
        </PieChart>
      </ResponsiveContainer>
    </AccessibleChart>
  );
}
```

---

## 6. Keyboard Navigation for Sliders

### Decision
Implement ARIA Authoring Practices for slider widgets: Arrow keys for fine adjustment (±1%), Page Up/Down for larger adjustments (±10%), Home/End for min/max values.

### Rationale
Radix UI slider provides basic keyboard support, but doesn't implement full ARIA patterns. Financial allocation sliders need precise keyboard control for accessibility.

### Alternatives Considered
- **Mouse-only sliders**: Excludes keyboard users entirely
- **Number input replacement**: Less intuitive for percentage allocation
- **Basic arrow key only**: Insufficient granularity for precise adjustments

### Implementation Guidance

```tsx
// src/components/ui/slider.tsx (enhanced version)
import * as SliderPrimitive from "@radix-ui/react-slider";
import { useCallback } from "react";

interface EnhancedSliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  'aria-label': string;
  'aria-valuetext'?: string;
  min?: number;
  max?: number;
  step?: number;
}

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  ...props
}: EnhancedSliderProps) {
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (!value || !onValueChange) return;

    const currentValue = Array.isArray(value) ? value[0] : value;
    let newValue = currentValue;

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        newValue = Math.max(min, currentValue - step);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        newValue = Math.min(max, currentValue + step);
        break;
      case 'PageDown':
        event.preventDefault();
        newValue = Math.max(min, currentValue - step * 10);
        break;
      case 'PageUp':
        event.preventDefault();
        newValue = Math.min(max, currentValue + step * 10);
        break;
      case 'Home':
        event.preventDefault();
        newValue = min;
        break;
      case 'End':
        event.preventDefault();
        newValue = max;
        break;
    }

    if (newValue !== currentValue) {
      onValueChange(Array.isArray(value) ? [newValue] : newValue);
    }
  }, [value, onValueChange, min, max, step]);

  return (
    <SliderPrimitive.Root
      {...props}
      value={Array.isArray(value) ? value : [value]}
      onValueChange={onValueChange}
      min={min}
      max={max}
      step={step}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        // Ensure adequate touch target height
        "h-11 md:h-5",
        props.className
      )}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-secondary">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={cn(
          "block h-5 w-5 rounded-full border-2 border-primary bg-background",
          "ring-offset-background transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          // Expanded touch target
          "md:h-4 md:w-4",
          "cursor-grab active:cursor-grabbing"
        )}
      />
    </SliderPrimitive.Root>
  );
}
```

```tsx
// Usage with ARIA labels
<Slider
  value={[savingsPercent]}
  onValueChange={([value]) => setSavingsPercent(value)}
  min={0}
  max={100}
  step={1}
  aria-label="Savings allocation percentage"
  aria-valuetext={`${savingsPercent}% allocated to savings`}
/>
```

---

## 7. Error Message Best Practices

### Decision
Implement solution-oriented error messages following these patterns:
1. State what's wrong clearly
2. Explain why it's wrong
3. Suggest specific action to fix
4. Use positive, encouraging language

### Rationale
Generic error messages like "Invalid input" frustrate users and increase support burden. Vercel design guidelines emphasize guiding users toward solutions.

### Alternatives Considered
- **Technical error codes**: Meaningless to end users
- **Simple validation messages**: Don't help users understand how to fix
- **No error messages**: Users left guessing what went wrong

### Implementation Guidance

```typescript
// src/lib/validation/errorMessages.ts
export const ERROR_MESSAGES = {
  income: {
    required: {
      text: "Please enter your monthly income to continue",
      action: "Enter an amount between ฿0 and ฿10,000,000"
    },
    tooHigh: {
      text: "Income must be below ฿10,000,000 per month",
      action: "Please adjust your entry to a realistic monthly income"
    },
    tooLow: {
      text: "Income should be greater than ฿0",
      action: "Enter your estimated monthly income"
    },
    notNumber: {
      text: "Income must be a number",
      action: "Enter digits only, without currency symbols or commas"
    }
  },
  allocation: {
    notHundred: {
      text: "Allocations must total 100%",
      action: `Currently at {current}%. Adjust sliders to reach exactly 100%`,
      suggestion: "Try reducing {highest} by {difference}%"
    },
    negative: {
      text: "Allocation percentages cannot be negative",
      action: "Use the sliders or enter a positive number"
    }
  }
} as const;

// Error message component
interface ErrorMessageProps {
  error: keyof typeof ERROR_MESSAGES;
  category: keyof typeof ERROR_MESSAGES[error];
  values?: Record<string, string | number>;
}

export function ErrorMessage({ error, category, values }: ErrorMessageProps) {
  const message = ERROR_MESSAGES[error][category];

  return (
    <div className="rounded-md bg-destructive/10 p-3 mt-2" role="alert">
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 text-destructive mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-destructive">
            {message.text}
          </p>
          <p className="text-sm text-destructive/80 mt-1">
            {interpolateValues(message.action, values)}
          </p>
          {message.suggestion && (
            <p className="text-sm text-muted-foreground mt-1">
              💡 {interpolateValues(message.suggestion, values)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function interpolateValues(template: string, values?: Record<string, string | number>): string {
  if (!values) return template;
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replace(`{${key}}`, String(value)),
    template
  );
}
```

**Testing**:
```typescript
// tests/unit/validation/error-messages.test.ts
describe('Error Messages', () => {
  it('provides actionable guidance for income too high', () => {
    const { getByRole } = render(
      <ErrorMessage error="income" category="tooHigh" />
    );

    const alert = getByRole('alert');
    expect(alert).toHaveTextContent('Income must be below ฿10,000,000');
    expect(alert).toHaveTextContent('Please adjust your entry');
  });

  it('suggests specific fix for allocation mismatch', () => {
    const { getByRole } = render(
      <ErrorMessage
        error="allocation"
        category="notHundred"
        values={{ current: 95, highest: 'Savings', difference: 5 }}
      />
    );

    expect(getByRole('alert')).toHaveTextContent('Try reducing Savings by 5%');
  });
});
```

---

## 8. Performance Budget for Animations

### Decision
Use only GPU-accelerated CSS properties (`transform`, `opacity`) for animations. Limit `will-change` usage to active animations only. Target 60fps (16.67ms frame budget) on mobile devices.

### Rationale
Non-composited properties (e.g., `width`, `height`, `top`, `left`) trigger layout recalculation and repaint, causing jank. GPU-accelerated properties use compositor thread, maintaining 60fps.

### Alternatives Considered
- **JavaScript animations (GSAP, Framer Motion)**: Heavier bundle, unnecessary for simple transitions
- **CSS animations without restrictions**: Causes jank on mobile devices
- **No animations**: Loses helpful visual feedback

### Implementation Guidance

```css
/* src/styles/animations.css */

/* ✓ GOOD: GPU-accelerated animations */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ✗ BAD: Forces layout recalculation */
@keyframes slideDown {
  from {
    height: 0; /* Triggers layout */
    top: -20px; /* Triggers layout */
  }
  to {
    height: 100px;
    top: 0;
  }
}

/* ✓ GOOD: Transform-based slide */
@keyframes slideDownGood {
  from {
    transform: translateY(-20px) scaleY(0);
    transform-origin: top;
  }
  to {
    transform: translateY(0) scaleY(1);
  }
}

@layer components {
  /* Optimized button hover */
  .btn-animated {
    transition: transform 150ms ease-out, opacity 150ms ease-out;
    will-change: transform; /* Only when actively animating */
  }

  .btn-animated:hover {
    transform: translateY(-2px);
  }

  .btn-animated:active {
    transform: translateY(0);
  }

  /* Remove will-change when not hovering to save memory */
  .btn-animated:not(:hover):not(:active) {
    will-change: auto;
  }
}
```

```typescript
// Performance monitoring hook
export function useAnimationPerformance(name: string) {
  useEffect(() => {
    let frameId: number;
    let lastTime = performance.now();
    let frames = 0;

    function measureFPS() {
      const currentTime = performance.now();
      frames++;

      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frames * 1000) / (currentTime - lastTime));

        if (fps < 55) {
          console.warn(`Animation "${name}" dropping frames: ${fps}fps`);
        }

        frames = 0;
        lastTime = currentTime;
      }

      frameId = requestAnimationFrame(measureFPS);
    }

    if (process.env.NODE_ENV === 'development') {
      frameId = requestAnimationFrame(measureFPS);
    }

    return () => cancelAnimationFrame(frameId);
  }, [name]);
}
```

**Allowed CSS Properties for Animations**:
```typescript
// Animation property whitelist
const GPU_ACCELERATED_PROPERTIES = [
  'transform',      // ✓ Composited
  'opacity',        // ✓ Composited
  'filter',         // ✓ Composited (blur, brightness, etc.)
  'backdrop-filter' // ✓ Composited
] as const;

// Properties that trigger layout/paint (avoid in animations)
const FORBIDDEN_ANIMATION_PROPERTIES = [
  'width', 'height',           // Triggers layout
  'top', 'left', 'right', 'bottom', // Triggers layout
  'margin', 'padding',         // Triggers layout
  'border-width',              // Triggers layout
  'font-size',                 // Triggers layout
  'background-color',          // Triggers paint
  'color'                      // Triggers paint
] as const;
```

---

## 9. Font Loading Strategy

### Decision
Implement font subsetting with `unicode-range` for Thai/English character sets, use `font-display: swap` to prevent FOIT (Flash of Invisible Text), and preload critical fonts in Next.js layout.

### Rationale
Unoptimized fonts cause layout shift (CLS) and slow First Contentful Paint. Thai fonts are typically larger (multiple MB) due to character set size, making subsetting critical.

### Alternatives Considered
- **System fonts only**: Inconsistent appearance across platforms
- **Full font files**: 5-10MB downloads, poor performance
- **Web font services (Google Fonts)**: Privacy concerns, external dependency

### Implementation Guidance

```typescript
// app/layout.tsx - Next.js font optimization
import { Inter } from 'next/font/google';
import localFont from 'next/font/local';

// English font (Inter) - auto-subset by Next.js
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  preload: true,
});

// Thai font - manual subsetting
const thaiFont = localFont({
  src: [
    {
      path: '../public/fonts/Sarabun-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../public/fonts/Sarabun-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-thai',
  display: 'swap',
  preload: true,
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${inter.variable} ${thaiFont.variable}`}>
      <head>
        {/* Preload critical fonts */}
        <link
          rel="preload"
          href="/fonts/Sarabun-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

```css
/* globals.css - Font family with Thai fallback */
@layer base {
  :root {
    --font-sans: var(--font-inter), var(--font-thai), system-ui, -apple-system, sans-serif;
  }

  body {
    font-family: var(--font-sans);
    /* Prevent layout shift during font load */
    font-size: 16px;
    line-height: 1.5;
  }

  /* Ensure Thai characters use Thai font */
  :lang(th) {
    font-family: var(--font-thai), var(--font-inter), sans-serif;
  }
}

/* Use tabular numbers for financial data */
@layer utilities {
  .font-tabular {
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum";
  }
}
```

**Font Subsetting Script** (for local fonts):
```bash
# Install pyftsubset (part of fonttools)
pip install fonttools brotli

# Subset Thai font to include only Thai + Latin + numbers
pyftsubset Sarabun-Regular.ttf \
  --output-file=Sarabun-Regular-subset.woff2 \
  --flavor=woff2 \
  --layout-features="*" \
  --unicodes="U+0020-007E,U+0E00-0E7F,U+2010-2027"
  # Latin basic, Thai, punctuation

# Verify file size reduction
ls -lh Sarabun-Regular*.woff2
```

**Monitoring Layout Shift**:
```typescript
// Performance monitoring for CLS
useEffect(() => {
  if (typeof window === 'undefined') return;

  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
        console.log('CLS:', (entry as any).value);

        if ((entry as any).value > 0.1) {
          console.warn('Layout shift detected - check font loading');
        }
      }
    }
  });

  observer.observe({ type: 'layout-shift', buffered: true });

  return () => observer.disconnect();
}, []);
```

---

## 10. Lighthouse CI Integration

### Decision
Integrate Lighthouse CI into GitHub Actions workflow with strict performance budgets: Accessibility ≥95, Performance ≥90, zero layout shift (CLS ≤0.1).

### Rationale
Automated testing ensures UX/UI standards don't regress over time. Lighthouse CI fails builds that violate accessibility or performance thresholds.

### Alternatives Considered
- **Manual Lighthouse audits**: Time-consuming, inconsistent, forgotten
- **Loose thresholds**: Allows gradual regression
- **No automated testing**: Standards degrade over time

### Implementation Guidance

```yaml
# .github/workflows/lighthouse-ci.yml
name: Lighthouse CI

on:
  pull_request:
    branches: [main, master]
  push:
    branches: [main, master]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build application
        run: npm run build

      - name: Run Lighthouse CI
        uses: treosh/lighthouse-ci-action@v10
        with:
          urls: |
            http://localhost:3000
            http://localhost:3000/cash-flow
            http://localhost:3000/tax-planner
            http://localhost:3000/retirement
          configPath: './lighthouserc.json'
          uploadArtifacts: true
          temporaryPublicStorage: true
```

```json
// lighthouserc.json - Performance budgets
{
  "ci": {
    "collect": {
      "startServerCommand": "npm run start",
      "startServerReadyPattern": "ready on",
      "url": [
        "http://localhost:3000",
        "http://localhost:3000/cash-flow",
        "http://localhost:3000/tax-planner",
        "http://localhost:3000/retirement"
      ],
      "numberOfRuns": 3
    },
    "assert": {
      "preset": "lighthouse:no-pwa",
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.9}],
        "categories:accessibility": ["error", {"minScore": 0.95}],
        "categories:best-practices": ["error", {"minScore": 0.9}],
        "categories:seo": ["warn", {"minScore": 0.9}],

        "first-contentful-paint": ["error", {"maxNumericValue": 2000}],
        "largest-contentful-paint": ["error", {"maxNumericValue": 2500}],
        "cumulative-layout-shift": ["error", {"maxNumericValue": 0.1}],
        "total-blocking-time": ["error", {"maxNumericValue": 300}],

        "color-contrast": "error",
        "document-title": "error",
        "html-has-lang": "error",
        "meta-viewport": "error",
        "label": "error",
        "link-name": "error",
        "button-name": "error",
        "aria-valid-attr": "error",
        "aria-allowed-attr": "error",
        "list": "error",
        "listitem": "error",
        "heading-order": "error",
        "tabindex": "error",
        "focus-visible": "error"
      }
    },
    "upload": {
      "target": "temporary-public-storage"
    }
  }
}
```

```json
// budget.json - Additional bundle size budgets
{
  "budgets": [
    {
      "path": "/*",
      "timings": [
        {
          "metric": "first-contentful-paint",
          "budget": 2000,
          "tolerance": 100
        },
        {
          "metric": "cumulative-layout-shift",
          "budget": 0.1
        }
      ],
      "resourceSizes": [
        {
          "resourceType": "script",
          "budget": 300
        },
        {
          "resourceType": "stylesheet",
          "budget": 50
        },
        {
          "resourceType": "font",
          "budget": 100
        },
        {
          "resourceType": "total",
          "budget": 500
        }
      ]
    }
  ]
}
```

**Local Testing**:
```json
// package.json - Add Lighthouse scripts
{
  "scripts": {
    "lighthouse": "lhci autorun",
    "lighthouse:mobile": "lighthouse http://localhost:3000 --preset=mobile --view",
    "lighthouse:desktop": "lighthouse http://localhost:3000 --preset=desktop --view"
  },
  "devDependencies": {
    "@lhci/cli": "^0.13.0",
    "lighthouse": "^11.0.0"
  }
}
```

---

## Summary & Implementation Roadmap

### Key Decisions Made

1. **Accessibility**: WCAG 2.1 AA compliance using `:focus-visible`, ARIA patterns, and screen reader support
2. **Mobile**: 44px touch targets with responsive expansion, mobile-first approach
3. **Performance**: GPU-accelerated animations only, font subsetting, Lighthouse CI with strict budgets
4. **UX**: Solution-oriented error messages, reduced motion support, keyboard navigation

### Next Phase Deliverables

**Phase 1 artifacts to generate**:
1. `data-model.md`: UI state management patterns (focus, validation, preferences)
2. `contracts/component-contracts.ts`: Enhanced prop interfaces
3. `contracts/a11y-testing.contract.ts`: Accessibility test configuration
4. `contracts/performance-budget.json`: Lighthouse thresholds
5. `quickstart.md`: Developer implementation guide

### Technology Stack Additions

**New dependencies to install**:
```json
{
  "devDependencies": {
    "@lhci/cli": "^0.13.0",
    "@axe-core/react": "^4.8.0",
    "lighthouse": "^11.0.0"
  }
}
```

**New configuration files**:
- `lighthouserc.json`: Lighthouse CI config
- `budget.json`: Performance budgets
- `.github/workflows/lighthouse-ci.yml`: CI workflow

**No breaking changes** - All enhancements are backward compatible with existing codebase.
