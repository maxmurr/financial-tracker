// T058: Unit test for validation messages
// Tests that validation error messages are clear, actionable, and user-friendly
import { describe, it, expect } from 'vitest';

describe('Validation Error Messages', () => {
  it('should have error message templates available', async () => {
    const errorMessages = await import('@/src/lib/validation/errorMessages');
    expect(errorMessages).toBeDefined();
  });

  it('should provide actionable error messages for required fields', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const requiredError = errorMessages.required('monthly income');

    expect(requiredError).toBeTruthy();
    expect(requiredError.toLowerCase()).toContain('monthly income');
    expect(requiredError.length).toBeGreaterThan(10); // Should be descriptive
  });

  it('should provide actionable error messages for minimum values', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const minError = errorMessages.min('age', 18);

    expect(minError).toBeTruthy();
    expect(minError.toLowerCase()).toContain('age');
    expect(minError).toContain('18');
  });

  it('should provide actionable error messages for maximum values', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const maxError = errorMessages.max('monthly savings', 1000000);

    expect(maxError).toBeTruthy();
    expect(maxError.toLowerCase()).toContain('savings');
    expect(maxError).toContain('1000000');
  });

  it('should provide actionable error messages for invalid formats', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const formatError = errorMessages.invalid('email');

    expect(formatError).toBeTruthy();
    expect(formatError.toLowerCase()).toContain('email');
  });

  it('should provide actionable error messages for out of range values', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const rangeError = errorMessages.outOfRange('retirement age', 50, 70);

    expect(rangeError).toBeTruthy();
    expect(rangeError).toContain('50');
    expect(rangeError).toContain('70');
  });

  it('should provide positive, solution-oriented language', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const requiredError = errorMessages.required('income');

    // Should not use harsh negative language
    expect(requiredError.toLowerCase()).not.toContain('wrong');
    expect(requiredError.toLowerCase()).not.toContain('invalid');
    expect(requiredError.toLowerCase()).not.toContain('error');

    // Should guide toward solution
    expect(requiredError.toLowerCase()).toMatch(/please|enter|provide/);
  });

  it('should have consistent message structure across all error types', async () => {
    const { errorMessages } = await import('@/src/lib/validation/errorMessages');

    const messages = [
      errorMessages.required('field'),
      errorMessages.min('field', 0),
      errorMessages.max('field', 100),
      errorMessages.invalid('field'),
    ];

    // All messages should be strings
    messages.forEach(msg => {
      expect(typeof msg).toBe('string');
      expect(msg.length).toBeGreaterThan(5);
    });
  });
});
