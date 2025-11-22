// T076: Integration test for WealthChart component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WealthChart } from '@/src/components/retirement/WealthChart';

describe('WealthChart Component Integration', () => {
  const sampleTimeline = [
    { age: 30, year: 2024, wealth: 0, phase: 'accumulation' as const },
    { age: 60, year: 2054, wealth: 24000000, phase: 'withdrawal' as const },
    { age: 85, year: 2079, wealth: 5000000, phase: 'withdrawal' as const },
  ];

  it('should render with timeline data', () => {
    render(
      <WealthChart
        wealthTimeline={sampleTimeline}
        retirementAge={60}
      />
    );

    expect(screen.getByText(/Wealth Accumulation/i)).toBeInTheDocument();
  });

  it('should render with empty timeline', () => {
    render(
      <WealthChart
        wealthTimeline={[]}
        retirementAge={60}
      />
    );

    expect(screen.getByText(/Wealth Accumulation/i)).toBeInTheDocument();
  });

  it('should handle single data point', () => {
    const singlePoint = [
      { age: 30, year: 2024, wealth: 0, phase: 'accumulation' as const },
    ];

    render(
      <WealthChart
        wealthTimeline={singlePoint}
        retirementAge={60}
      />
    );

    expect(screen.getByText(/Wealth Accumulation/i)).toBeInTheDocument();
  });
});
