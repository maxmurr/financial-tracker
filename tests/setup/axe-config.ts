// T021: axe-core test configuration for accessibility testing

import { configureAxe } from 'vitest-axe';

/**
 * Configure axe-core for accessibility testing
 * Based on WCAG 2.1 Level AA compliance
 */
export const axeConfig = configureAxe({
  rules: {
    // WCAG 2.1 Level A
    'aria-allowed-attr': { enabled: true },
    'aria-hidden-focus': { enabled: true },
    'aria-required-attr': { enabled: true },
    'aria-valid-attr': { enabled: true },
    'button-name': { enabled: true },
    'color-contrast': { enabled: true },
    'document-title': { enabled: true },
    'duplicate-id': { enabled: true },
    'form-field-multiple-labels': { enabled: true },
    'html-has-lang': { enabled: true },
    'image-alt': { enabled: true },
    'input-button-name': { enabled: true },
    'label': { enabled: true },
    'link-name': { enabled: true },
    'list': { enabled: true },
    'listitem': { enabled: true },
    'meta-viewport': { enabled: true },

    // WCAG 2.1 Level AA
    'color-contrast-enhanced': { enabled: false }, // Level AAA - too strict
    'focus-order-semantics': { enabled: true },
    'heading-order': { enabled: true },
    'label-title-only': { enabled: true },
    'page-has-heading-one': { enabled: true },
    'region': { enabled: true },
    'scope-attr-valid': { enabled: true },
    'tabindex': { enabled: true },
  },
});

/**
 * Custom axe configuration for specific scenarios
 */
export const axeConfigStrict = configureAxe({
  ...axeConfig,
  rules: {
    ...axeConfig.rules,
    // Enable stricter checks for production
    'color-contrast-enhanced': { enabled: true }, // WCAG AAA
  },
});
