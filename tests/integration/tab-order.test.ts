// T026: Integration test for tab order

import { describe, it } from 'vitest';
import { render } from '@testing-library/react';
import { assertTabOrder } from '@/tests/helpers/a11y-helpers';

describe('Tab Order', () => {
  it('should have logical tab order in forms', () => {
    render(
      <form>
        <input id="field-1" type="text" />
        <input id="field-2" type="text" />
        <button id="submit-btn" type="submit">Submit</button>
      </form>
    );

    assertTabOrder(['field-1', 'field-2', 'submit-btn']);
  });

  it('should skip hidden elements in tab order', () => {
    render(
      <div>
        <button id="btn-1">Visible</button>
        <button id="btn-2" style={{ display: 'none' }}>Hidden</button>
        <button id="btn-3">Visible</button>
      </div>
    );

    // Only visible buttons should be in tab order
    assertTabOrder(['btn-1', 'btn-3']);
  });
});
