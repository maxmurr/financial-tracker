// T025: Unit test for ARIA attributes

import { describe, it, expect } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { assertHasAriaLabel, assertScreenReaderAccessible } from '@/tests/helpers/a11y-helpers';

describe('ARIA Attributes', () => {
  it('should have proper aria-label on buttons', () => {
    const { getByRole } = render(
      <button aria-label="Save changes">Save</button>
    );

    const button = getByRole('button');
    assertHasAriaLabel(button);
  });

  it('should be accessible to screen readers', () => {
    const { getByRole } = render(
      <button aria-label="Delete item">
        <span aria-hidden="true">×</span>
      </button>
    );

    const button = getByRole('button');
    assertScreenReaderAccessible(button);
  });

  it('should have aria-describedby for error messages', () => {
    const { getByRole } = render(
      <div>
        <input
          type="text"
          aria-describedby="error-message"
          aria-invalid="true"
        />
        <p id="error-message">This field is required</p>
      </div>
    );

    const input = getByRole('textbox');
    expect(input.getAttribute('aria-describedby')).toBe('error-message');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
