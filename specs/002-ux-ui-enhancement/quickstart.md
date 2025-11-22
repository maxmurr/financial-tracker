# Developer Quickstart: UX/UI Enhancement

**Feature**: 002-ux-ui-enhancement
**Date**: 2025-11-22
**Audience**: Developers implementing accessibility, mobile optimization, and performance enhancements

---

## Quick Reference

### Installation
```bash
# Install new dev dependencies
npm install --save-dev @lhci/cli@^0.13.0 @axe-core/react@^4.8.0 lighthouse@^11.0.0
```

### Testing Commands
```bash
# Run accessibility tests
npm test -- tests/unit/accessibility

# Run Lighthouse locally
npm run lighthouse

# Run E2E keyboard navigation tests
npm run test:e2e -- keyboard-workflows.spec.ts
```

---

## 1. Adding Keyboard Navigation to Components

### Basic Pattern
```tsx
import { EnhancedButtonProps } from '@/specs/002-ux-ui-enhancement/contracts/component-contracts';

export function MyButton({ onKeyDown, ...props }: EnhancedButtonProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle Enter and Space for activation
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      props.onClick?.(e as any);
    }

    // Call custom handler if provided
    onKeyDown?.(e);
  };

  return (
    <button
      {...props}
      onKeyDown={handleKeyDown}
      className="focus-visible:ring-2 focus-visible:ring-primary"
    >
      {props.children}
    </button>
  );
}
```

### Slider Keyboard Navigation
```tsx
// Arrow keys: ±1%, Page Up/Down: ±10%, Home/End: min/max
const handleSliderKeyDown = (e: React.KeyboardEvent) => {
  const delta = e.key.startsWith('Page') ? 10 : 1;

  switch (e.key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      setValue(Math.max(min, value - delta));
      break;
    case 'ArrowRight':
    case 'ArrowUp':
      setValue(Math.min(max, value + delta));
      break;
    case 'PageDown':
      setValue(Math.max(min, value - delta * 10));
      break;
    case 'PageUp':
      setValue(Math.min(max, value + delta * 10));
      break;
    case 'Home':
      setValue(min);
      break;
    case 'End':
      setValue(max);
      break;
  }
};
```

---

## 2. Ensuring Touch Target Sizes

### Utility Classes
```tsx
import { TOUCH_TARGETS } from '@/src/lib/constants/accessibility';

// Icon button with 44px touch target
<button
  className={cn(
    "w-6 h-6", // Visual size: 24x24px
    TOUCH_TARGETS.EXPANSION_CLASS, // Expands to 44px on mobile
    "-m-2.5 p-2.5 md:m-0 md:p-0" // Negative margin compensates
  )}
>
  <Icon />
</button>
```

### Verification
```tsx
// Test touch target sizes
import { assertTouchTargetSize } from '@/specs/002-ux-ui-enhancement/contracts/a11y-testing.contract';

test('buttons meet minimum touch target size', () => {
  const { container } = render(<MyComponent />);
  const button = container.querySelector('button');

  assertTouchTargetSize(button, 44); // 44px minimum on mobile
});
```

---

## 3. Writing Accessible Error Messages

### Error Message Template
```tsx
import { ERROR_MESSAGES } from '@/src/lib/validation/errorMessages';

<div className="space-y-2">
  <Label htmlFor="income">Monthly Income</Label>

  <Input
    id="income"
    type="number"
    value={income}
    onChange={(e) => setIncome(parseFloat(e.target.value))}
    aria-invalid={hasError}
    aria-describedby={hasError ? "income-error" : undefined}
  />

  {hasError && (
    <div id="income-error" role="alert" className="text-destructive text-sm">
      <p className="font-medium">{ERROR_MESSAGES.income.tooHigh.text}</p>
      <p className="text-destructive/80">{ERROR_MESSAGES.income.tooHigh.action}</p>
    </div>
  )}
</div>
```

### Custom Error Messages
```tsx
// Always include: what's wrong + how to fix
const goodErrorMessage = {
  text: "Income must be below ฿10,000,000 per month",
  action: "Please adjust your entry to a realistic monthly income",
  suggestion: "Try entering your annual income divided by 12"
};

// ❌ BAD: Doesn't help user
const badErrorMessage = "Invalid input";
```

---

## 4. Testing Accessibility Changes

### axe-core Testing
```tsx
import { axeConfig } from '@/specs/002-ux-ui-enhancement/contracts/a11y-testing.contract';
import { axe } from 'vitest-axe';

test('component has no accessibility violations', async () => {
  const { container } = render(<CashFlowPage />);
  const results = await axe(container, axeConfig);

  expect(results).toHaveNoViolations();
});
```

### Keyboard Navigation E2E
```tsx
import { pressTab, assertTabOrder } from '@/specs/002-ux-ui-enhancement/contracts/a11y-testing.contract';

test('keyboard navigation follows logical order', () => {
  render(<CashFlowPage />);

  // Assert tab order
  assertTabOrder([
    'income-input',
    'savings-slider',
    'necessities-slider',
    'wants-slider',
    'submit-button'
  ]);
});
```

### Screen Reader Testing (Manual)
```bash
# Windows: NVDA
# Install: https://www.nvaccess.org/download/

# macOS: VoiceOver
# Enable: Cmd + F5

# Test checklist:
# 1. Navigate with Tab key - hear labels
# 2. Fill form - hear validation errors
# 3. Submit - hear success/error messages
# 4. Navigate charts - hear data table alternative
```

---

## 5. Optimizing Animations for Performance

### GPU-Accelerated Only
```css
/* ✓ GOOD: GPU-accelerated */
.animate-fade-in {
  animation: fadeIn 200ms ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ✗ BAD: Forces layout recalculation */
@keyframes slideDown {
  from { height: 0; } /* Avoid animating height */
  to { height: 100px; }
}
```

### Respect Reduced Motion
```tsx
import { useReducedMotion } from '@/src/lib/hooks/useReducedMotion';

export function AnimatedComponent() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        prefersReducedMotion ? "" : "animate-fade-in transition-transform"
      )}
    >
      {/* Content */}
    </div>
  );
}
```

### CSS Approach
```css
/* Automatically respects prefers-reduced-motion */
.smooth-transform {
  transition: transform 200ms ease-out, opacity 200ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .smooth-transform {
    transition: none; /* Instant state changes */
  }
}
```

---

## Common Patterns

### 1. Focus-Visible Styling
```tsx
// All interactive elements should use focus-visible
className="focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
```

### 2. Mobile Input Font Size
```tsx
// Prevent iOS auto-zoom (must be ≥16px)
<Input
  type="number"
  className="text-base" // 16px minimum
  inputMode="decimal" // Show numeric keyboard
/>
```

### 3. Currency Formatting
```tsx
// Consistent decimal places (0 or 2, never mixed)
const formatCurrency = (value: number) => {
  if (value % 1 === 0) {
    return `฿${value.toLocaleString('th-TH', { minimumFractionDigits: 0 })}`;
  }
  return `฿${value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
```

### 4. Skip Links
```tsx
// In layout.tsx
<a
  href="#main-content"
  className="skip-link sr-only focus-visible:not-sr-only"
>
  Skip to main content
</a>

// In page content
<main id="main-content" tabIndex={-1}>
  {/* Page content */}
</main>
```

### 5. Screen Reader Only Text
```tsx
<span className="sr-only">
  {`Financial health score: ${score} out of 100`}
</span>

{/* Visual representation for sighted users */}
<Progress value={score} aria-hidden="true" />
```

---

## Testing Checklist

Before committing UX/UI changes:

- [ ] Run `npm test` - all tests pass
- [ ] Run `npm run lighthouse` - scores ≥90 (performance), ≥95 (accessibility)
- [ ] Test keyboard navigation - Tab through all interactive elements
- [ ] Test with zoom at 200% - layout doesn't break
- [ ] Test on mobile viewport (375px width) - touch targets ≥44px
- [ ] Test with reduced motion enabled - animations disabled
- [ ] Check error messages - actionable and solution-oriented
- [ ] Verify focus indicators visible on all interactive elements
- [ ] Check currency formatting - consistent decimal places
- [ ] Test screen reader (NVDA/VoiceOver) - all content announced

---

## CI/CD Integration

### Lighthouse CI (Auto-runs on PR)
```yaml
# .github/workflows/lighthouse-ci.yml already configured
# Fails build if:
# - Performance score < 90
# - Accessibility score < 95
# - CLS > 0.1
# - Touch targets < 44px on mobile
```

### Local Pre-commit Hook
```bash
# .husky/pre-commit
npm run lighthouse
npm test -- tests/unit/accessibility
```

---

## Troubleshooting

### Issue: Focus ring not visible
**Solution**: Ensure using `:focus-visible` not `:focus`
```tsx
// ✓ Correct
className="focus-visible:ring-2"

// ✗ Wrong
className="focus:ring-2"
```

### Issue: Touch targets too small on mobile
**Solution**: Use `TOUCH_TARGETS.EXPANSION_CLASS`
```tsx
import { TOUCH_TARGETS } from '@/src/lib/constants/accessibility';
className={TOUCH_TARGETS.EXPANSION_CLASS}
```

### Issue: Animations cause motion sickness
**Solution**: Wrap in reduced motion check
```tsx
const prefersReducedMotion = useReducedMotion();
className={prefersReducedMotion ? "" : "animate-bounce"}
```

### Issue: Lighthouse failing on CLS
**Solution**: Preload fonts and set explicit dimensions
```tsx
// In layout.tsx
<link rel="preload" href="/fonts/font.woff2" as="font" />

// Set image dimensions
<img src="..." width={300} height={200} />
```

---

## Resources

- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **ARIA Authoring Practices**: https://www.w3.org/WAI/ARIA/apg/
- **Vercel Design Guidelines**: https://vercel.com/design/guidelines
- **Research Doc**: [./research.md](./research.md)
- **Data Model**: [./data-model.md](./data-model.md)
- **Component Contracts**: [./contracts/component-contracts.ts](./contracts/component-contracts.ts)
- **Testing Contracts**: [./contracts/a11y-testing.contract.ts](./contracts/a11y-testing.contract.ts)

---

## Getting Help

1. Check [research.md](./research.md) for implementation patterns
2. Review [component-contracts.ts](./contracts/component-contracts.ts) for prop interfaces
3. Use [a11y-testing.contract.ts](./contracts/a11y-testing.contract.ts) test helpers
4. Run `npm run lighthouse` for performance feedback
5. Test with screen readers for real accessibility validation

**Ready to implement? Run `/speckit.tasks` to generate implementation tasks!**
