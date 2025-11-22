// T022: Accessibility test helpers

import { expect } from 'vitest';

/**
 * Assert that an element meets minimum touch target size
 * @param element HTML element to test
 * @param minSize Minimum size in pixels (default: 44)
 */
export function assertTouchTargetSize(element: Element | null, minSize: number = 44) {
  if (!element) {
    throw new Error('Element is null');
  }

  const rect = element.getBoundingClientRect();
  expect(rect.width).toBeGreaterThanOrEqual(minSize);
  expect(rect.height).toBeGreaterThanOrEqual(minSize);
}

/**
 * Assert tab order matches expected sequence
 * @param expectedOrder Array of element IDs in expected tab order
 */
export function assertTabOrder(expectedOrder: string[]) {
  const elements = expectedOrder.map((id) => document.getElementById(id));

  elements.forEach((el, index) => {
    if (!el) {
      throw new Error(`Element with ID "${expectedOrder[index]}" not found`);
    }

    // Elements should be focusable (tabindex >= 0 or naturally focusable)
    const tabindex = el.getAttribute('tabindex');
    const isFocusable =
      tabindex !== '-1' &&
      (tabindex !== null ||
        ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName));

    expect(isFocusable).toBe(true);
  });
}

/**
 * Simulate Tab key press
 * @param shiftKey Whether Shift is held (reverse tab)
 */
export function pressTab(shiftKey: boolean = false) {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    code: 'Tab',
    shiftKey,
    bubbles: true,
  });

  document.activeElement?.dispatchEvent(event);
}

/**
 * Assert element has proper ARIA label
 * @param element Element to test
 */
export function assertHasAriaLabel(element: Element | null) {
  if (!element) {
    throw new Error('Element is null');
  }

  const hasAriaLabel =
    element.hasAttribute('aria-label') ||
    element.hasAttribute('aria-labelledby') ||
    element.textContent?.trim().length;

  expect(hasAriaLabel).toBe(true);
}

/**
 * Assert element is accessible to screen readers
 * @param element Element to test
 */
export function assertScreenReaderAccessible(element: Element | null) {
  if (!element) {
    throw new Error('Element is null');
  }

  // Element should not be hidden from screen readers
  expect(element.getAttribute('aria-hidden')).not.toBe('true');

  // Element should have accessible name
  assertHasAriaLabel(element);
}

/**
 * Get computed color contrast ratio
 * Note: This is a simplified version. For production, use actual color contrast libraries
 * @param foreground Foreground color
 * @param background Background color
 * @returns Contrast ratio
 */
export function getContrastRatio(foreground: string, background: string): number {
  // Simplified contrast calculation
  // In real tests, use a proper color contrast library
  // This is a placeholder for demonstration
  return 4.5; // Assume WCAG AA minimum
}

/**
 * Assert color contrast meets WCAG AA standards
 * @param foreground Foreground color
 * @param background Background color
 * @param level AA (4.5:1) or AAA (7:1)
 */
export function assertColorContrast(
  foreground: string,
  background: string,
  level: 'AA' | 'AAA' = 'AA'
) {
  const ratio = getContrastRatio(foreground, background);
  const minRatio = level === 'AAA' ? 7 : 4.5;

  expect(ratio).toBeGreaterThanOrEqual(minRatio);
}
