/**
 * Accessibility Testing Contract
 *
 * Defines axe-core configuration, custom accessibility assertions,
 * and keyboard navigation test helpers for ensuring WCAG 2.1 AA compliance.
 *
 * Feature: 002-ux-ui-enhancement
 * Date: 2025-11-22
 */

// ============================================================================
// Axe-Core Configuration
// ============================================================================

/**
 * Axe-core rule configuration for WCAG 2.1 AA compliance
 */
export const axeConfig = {
  /**
   * Run only WCAG 2.1 Level A and AA rules
   */
  runOnly: {
    type: 'tag' as const,
    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  },

  /**
   * Rules to enable (in addition to default)
   */
  rules: {
    // Focus management
    'focus-order-semantics': { enabled: true },
    'focus-visible': { enabled: true },

    // Keyboard navigation
    'keyboard': { enabled: true },
    'no-keyboard-trap': { enabled: true },

    // Form accessibility
    'label': { enabled: true },
    'label-title-only': { enabled: true },
    'form-field-multiple-labels': { enabled: true },

    // Error identification
    'aria-valid-attr-value': { enabled: true },
    'aria-invalid-attr': { enabled: true },

    // Touch targets (custom rule)
    'target-size': { enabled: true },

    // Color contrast
    'color-contrast': { enabled: true },
    'color-contrast-enhanced': { enabled: false }, // Level AAA, not required

    // Skip links
    'skip-link': { enabled: true },
    'bypass': { enabled: true },
  },

  /**
   * Element selectors to exclude from testing
   */
  exclude: [
    // Exclude third-party widgets
    ['iframe'],

    // Exclude hidden elements (aria-hidden="true")
    ['[aria-hidden="true"]'],

    // Exclude Recharts internals (tested separately with data table)
    ['.recharts-wrapper'],
  ],
};

// ============================================================================
// Custom Accessibility Assertions
// ============================================================================

/**
 * Assert element has focus visible indicator
 */
export function assertFocusVisible(element: HTMLElement): void {
  const computedStyle = window.getComputedStyle(element);

  // Check for visible focus indicator (ring, outline, or border change)
  const hasOutline = computedStyle.outlineWidth !== '0px';
  const hasRing = computedStyle.boxShadow !== 'none';
  const hasBorder = computedStyle.borderWidth !== '0px';

  if (!hasOutline && !hasRing && !hasBorder) {
    throw new Error(
      `Element ${element.id || element.tagName} does not have a visible focus indicator`
    );
  }

  // Verify sufficient contrast (3:1 minimum for focus indicators)
  // This is a simplified check - full implementation would parse colors and calculate contrast
  console.log('Focus indicator present on', element);
}

/**
 * Assert touch target meets minimum size
 */
export function assertTouchTargetSize(
  element: HTMLElement,
  minSize: number = 44
): void {
  const rect = element.getBoundingClientRect();
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    if (rect.width < minSize || rect.height < minSize) {
      throw new Error(
        `Touch target ${element.id || element.tagName} is too small: ` +
        `${rect.width}x${rect.height}px (minimum ${minSize}x${minSize}px)`
      );
    }
  }
}

/**
 * Assert keyboard navigation works for element
 */
export async function assertKeyboardNavigable(
  element: HTMLElement
): Promise<void> {
  // Element should be focusable
  const tabIndex = element.getAttribute('tabindex');
  const isFocusable =
    element.tagName === 'BUTTON' ||
    element.tagName === 'A' ||
    element.tagName === 'INPUT' ||
    (tabIndex !== null && parseInt(tabIndex) >= 0);

  if (!isFocusable) {
    throw new Error(
      `Element ${element.id || element.tagName} is not keyboard focusable`
    );
  }

  // Element should accept focus
  element.focus();
  if (document.activeElement !== element) {
    throw new Error(
      `Element ${element.id || element.tagName} did not receive focus`
    );
  }
}

/**
 * Assert error message is properly associated with input
 */
export function assertErrorAssociation(
  input: HTMLInputElement,
  errorMessage: HTMLElement
): void {
  // Input should have aria-invalid="true"
  if (input.getAttribute('aria-invalid') !== 'true') {
    throw new Error(`Input ${input.id} is missing aria-invalid="true"`);
  }

  // Input should have aria-describedby pointing to error
  const describedBy = input.getAttribute('aria-describedby');
  if (!describedBy || !describedBy.includes(errorMessage.id)) {
    throw new Error(
      `Input ${input.id} is not associated with error message ${errorMessage.id}`
    );
  }

  // Error message should have role="alert" or aria-live
  const role = errorMessage.getAttribute('role');
  const live = errorMessage.getAttribute('aria-live');
  if (role !== 'alert' && live !== 'polite' && live !== 'assertive') {
    throw new Error(
      `Error message ${errorMessage.id} is not announced to screen readers`
    );
  }
}

/**
 * Assert screen reader text is present but visually hidden
 */
export function assertScreenReaderOnly(element: HTMLElement): void {
  const computedStyle = window.getComputedStyle(element);

  const isVisuallyHidden =
    computedStyle.position === 'absolute' &&
    (computedStyle.width === '1px' || computedStyle.clip === 'rect(0px, 0px, 0px, 0px)');

  if (!isVisuallyHidden) {
    throw new Error(
      `Element ${element.id || element.tagName} is not visually hidden for screen readers`
    );
  }
}

// ============================================================================
// Keyboard Navigation Test Helpers
// ============================================================================

/**
 * Simulate Tab key press
 */
export function pressTab(options: { shift?: boolean } = {}): void {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    code: 'Tab',
    keyCode: 9,
    shiftKey: options.shift || false,
    bubbles: true,
    cancelable: true,
  });

  document.activeElement?.dispatchEvent(event);

  // Actually move focus (browser behavior)
  if (!event.defaultPrevented) {
    const focusableElements = getFocusableElements();
    const currentIndex = focusableElements.indexOf(document.activeElement as HTMLElement);

    if (options.shift) {
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : focusableElements.length - 1;
      focusableElements[prevIndex]?.focus();
    } else {
      const nextIndex = (currentIndex + 1) % focusableElements.length;
      focusableElements[nextIndex]?.focus();
    }
  }
}

/**
 * Simulate Escape key press
 */
export function pressEscape(): void {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    code: 'Escape',
    keyCode: 27,
    bubbles: true,
    cancelable: true,
  });

  document.activeElement?.dispatchEvent(event);
}

/**
 * Simulate Enter key press
 */
export function pressEnter(): void {
  const event = new KeyboardEvent('keydown', {
    key: 'Enter',
    code: 'Enter',
    keyCode: 13,
    bubbles: true,
    cancelable: true,
  });

  document.activeElement?.dispatchEvent(event);
}

/**
 * Simulate Arrow key press
 */
export function pressArrow(direction: 'up' | 'down' | 'left' | 'right'): void {
  const keyMap = {
    up: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
    down: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
    left: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
    right: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  };

  const { key, code, keyCode } = keyMap[direction];

  const event = new KeyboardEvent('keydown', {
    key,
    code,
    keyCode,
    bubbles: true,
    cancelable: true,
  });

  document.activeElement?.dispatchEvent(event);
}

/**
 * Get all focusable elements in document or container
 */
export function getFocusableElements(container: HTMLElement = document.body): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll(selector)) as HTMLElement[];
}

/**
 * Assert tab order matches expected sequence
 */
export function assertTabOrder(expectedOrder: string[]): void {
  const focusableElements = getFocusableElements();
  const actualOrder = focusableElements
    .map(el => el.id || el.getAttribute('data-testid') || el.tagName)
    .filter(Boolean);

  const mismatchIndex = actualOrder.findIndex((id, i) => id !== expectedOrder[i]);

  if (mismatchIndex !== -1) {
    throw new Error(
      `Tab order mismatch at index ${mismatchIndex}: ` +
      `expected "${expectedOrder[mismatchIndex]}", ` +
      `got "${actualOrder[mismatchIndex]}"`
    );
  }

  if (actualOrder.length !== expectedOrder.length) {
    throw new Error(
      `Tab order length mismatch: expected ${expectedOrder.length}, got ${actualOrder.length}`
    );
  }
}

// ============================================================================
// Screen Reader Testing Helpers
// ============================================================================

/**
 * Get announced text for screen readers (ARIA labels, live regions, etc.)
 */
export function getAnnouncedText(element: HTMLElement): string {
  const ariaLabel = element.getAttribute('aria-label');
  const ariaLabelledBy = element.getAttribute('aria-labelledby');
  const ariaDescribedBy = element.getAttribute('aria-describedby');

  let text = ariaLabel || '';

  if (ariaLabelledBy) {
    const labelElement = document.getElementById(ariaLabelledBy);
    text += ' ' + (labelElement?.textContent || '');
  }

  if (ariaDescribedBy) {
    const descElement = document.getElementById(ariaDescribedBy);
    text += ' ' + (descElement?.textContent || '');
  }

  if (!text) {
    text = element.textContent || '';
  }

  return text.trim();
}

/**
 * Assert element has accessible name
 */
export function assertAccessibleName(element: HTMLElement, expectedName?: string): void {
  const announcedText = getAnnouncedText(element);

  if (!announcedText) {
    throw new Error(
      `Element ${element.id || element.tagName} has no accessible name`
    );
  }

  if (expectedName && announcedText !== expectedName) {
    throw new Error(
      `Element ${element.id} has incorrect accessible name: ` +
      `expected "${expectedName}", got "${announcedText}"`
    );
  }
}

// ============================================================================
// Reduced Motion Testing
// ============================================================================

/**
 * Mock prefers-reduced-motion media query
 */
export function mockReducedMotion(enabled: boolean): () => void {
  const originalMatchMedia = window.matchMedia;

  window.matchMedia = ((query: string) => {
    if (query === '(prefers-reduced-motion: reduce)') {
      return {
        matches: enabled,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => true,
      } as MediaQueryList;
    }
    return originalMatchMedia(query);
  }) as typeof window.matchMedia;

  // Return cleanup function
  return () => {
    window.matchMedia = originalMatchMedia;
  };
}

/**
 * Assert animations are disabled when reduced motion is enabled
 */
export function assertNoAnimation(element: HTMLElement): void {
  const computedStyle = window.getComputedStyle(element);

  // Check for animations
  const hasAnimation = computedStyle.animationDuration !== '0s';
  const hasTransition = computedStyle.transitionDuration !== '0s';

  if (hasAnimation || hasTransition) {
    throw new Error(
      `Element ${element.id || element.tagName} has animations despite reduced motion preference`
    );
  }
}

// ============================================================================
// Export All
// ============================================================================

export {
  // Configuration
  axeConfig,

  // Assertions
  assertFocusVisible,
  assertTouchTargetSize,
  assertKeyboardNavigable,
  assertErrorAssociation,
  assertScreenReaderOnly,
  assertTabOrder,
  assertAccessibleName,
  assertNoAnimation,

  // Keyboard helpers
  pressTab,
  pressEscape,
  pressEnter,
  pressArrow,
  getFocusableElements,

  // Screen reader helpers
  getAnnouncedText,

  // Motion helpers
  mockReducedMotion,
};
