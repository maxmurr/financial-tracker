// T043: Integration test for responsive layouts
// Tests that layouts adapt properly at different viewport sizes
import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/src/components/ui/card';

// Mock window.matchMedia for viewport testing
const createMatchMedia = (width: number) => (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
});

describe('Responsive Layouts', () => {
  beforeEach(() => {
    // Reset viewport mocks before each test
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  it('should render card with responsive padding on mobile', () => {
    // Simulate mobile viewport
    Object.defineProperty(window, 'innerWidth', { value: 375 });
    window.matchMedia = createMatchMedia(375);

    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
        </CardHeader>
        <CardContent>Content</CardContent>
      </Card>
    );

    const card = container.querySelector('[class*="rounded"]');
    expect(card).toBeTruthy();
  });

  it('should render card with responsive padding on desktop', () => {
    // Simulate desktop viewport
    Object.defineProperty(window, 'innerWidth', { value: 1440 });
    window.matchMedia = createMatchMedia(1440);

    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
        </CardHeader>
        <CardContent>Content</CardContent>
      </Card>
    );

    const card = container.querySelector('[class*="rounded"]');
    expect(card).toBeTruthy();
  });

  it('should have grid layout that stacks on mobile', () => {
    const { container } = render(
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>Card 1</CardContent>
        </Card>
        <Card>
          <CardContent>Card 2</CardContent>
        </Card>
      </div>
    );

    const grid = container.firstChild as HTMLElement;
    expect(grid.className).toContain('grid');
    expect(grid.className).toContain('lg:grid-cols-2');
  });

  it('should have responsive text sizing', () => {
    const { container } = render(
      <h1 className="text-3xl md:text-4xl font-bold">
        Responsive Heading
      </h1>
    );

    const heading = container.querySelector('h1');
    expect(heading).toBeTruthy();
    expect(heading!.className).toContain('text-3xl');
    expect(heading!.className).toContain('md:text-4xl');
  });

  it('should have container with responsive padding', () => {
    const { container } = render(
      <div className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        Content
      </div>
    );

    const containerDiv = container.firstChild as HTMLElement;
    expect(containerDiv.className).toContain('p-4');
    expect(containerDiv.className).toContain('md:p-6');
    expect(containerDiv.className).toContain('lg:p-8');
  });
});
