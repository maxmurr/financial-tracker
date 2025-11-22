// T042: Integration test for touch target sizes
// Tests that all interactive elements meet WCAG minimum 44x44px touch targets
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Slider } from '@/src/components/ui/slider';

describe('Touch Target Sizes', () => {
  it('should have buttons with minimum 44px height classes', () => {
    const { container } = render(<Button>Test Button</Button>);
    const button = container.querySelector('button');

    expect(button).toBeTruthy();
    // Check for h-11 class (44px minimum touch target)
    expect(button!.className).toContain('h-11');
  });

  it('should have inputs with minimum 44px height classes', () => {
    const { container } = render(<Input type="text" />);
    const input = container.querySelector('input');

    expect(input).toBeTruthy();
    // Check for h-11 class (44px minimum touch target)
    expect(input!.className).toContain('h-11');
  });

  it('should have slider roots with adequate touch area on mobile', () => {
    const { container } = render(
      <Slider defaultValue={[50]} max={100} step={1} />
    );
    // Slider root is the span element containing the slider
    const sliderRoot = container.querySelector('span.touch-none');

    expect(sliderRoot).toBeTruthy();
    // Check for h-11 class on mobile (44px touch target height)
    expect(sliderRoot!.className).toContain('h-11');
  });

  it('should have small buttons with sufficient padding for touch targets', () => {
    const { container } = render(<Button size="sm">Small Button</Button>);
    const button = container.querySelector('button');

    expect(button).toBeTruthy();
    // Even small buttons should have h-11 (44px minimum touch target)
    expect(button!.className).toContain('h-11');
  });

  it('should have icon-only buttons with adequate touch area', () => {
    const { container } = render(
      <Button size="icon" aria-label="Icon button">
        <svg width="16" height="16" />
      </Button>
    );
    const button = container.querySelector('button');

    expect(button).toBeTruthy();
    // Icon buttons should have h-11 w-11 (44px minimum touch target)
    expect(button!.className).toContain('h-11');
    expect(button!.className).toContain('w-11');
  });

  it('should have inputs with mobile-friendly font size', () => {
    const { container } = render(<Input type="text" />);
    const input = container.querySelector('input');

    expect(input).toBeTruthy();
    // Check for text-base (16px) to prevent iOS auto-zoom
    expect(input!.className).toContain('text-base');
  });
});
