// T075: Integration test for GapAnalysis component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GapAnalysis } from '@/src/components/retirement/GapAnalysis';

describe('GapAnalysis Component Integration', () => {
  it('should render with surplus status', () => {
    render(
      <GapAnalysis
        projectedWealth={30000000}
        targetWealth={25000000}
        gap={5000000}
        gapStatus="surplus"
        yearsToRetirement={30}
      />
    );

    expect(screen.getByTestId('projected-wealth')).toBeInTheDocument();
    expect(screen.getByTestId('target-wealth')).toBeInTheDocument();
  });

  it('should render with shortfall status', () => {
    render(
      <GapAnalysis
        projectedWealth={20000000}
        targetWealth={25000000}
        gap={-5000000}
        gapStatus="shortfall"
        yearsToRetirement={30}
      />
    );

    expect(screen.getByTestId('projected-wealth')).toBeInTheDocument();
    expect(screen.getByTestId('target-wealth')).toBeInTheDocument();
  });

  it('should handle zero gap', () => {
    render(
      <GapAnalysis
        projectedWealth={25000000}
        targetWealth={25000000}
        gap={0}
        gapStatus="surplus"
        yearsToRetirement={30}
      />
    );

    expect(screen.getByTestId('projected-wealth')).toBeInTheDocument();
  });

  it('should handle very large numbers', () => {
    render(
      <GapAnalysis
        projectedWealth={100000000}
        targetWealth={50000000}
        gap={50000000}
        gapStatus="surplus"
        yearsToRetirement={30}
      />
    );

    expect(screen.getByTestId('projected-wealth')).toBeInTheDocument();
    expect(screen.getByTestId('target-wealth')).toBeInTheDocument();
  });
});
