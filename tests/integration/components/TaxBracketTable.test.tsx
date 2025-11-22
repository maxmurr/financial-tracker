// T050: Integration test for TaxBracketTable component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaxBracketTable } from '@/src/components/tax/TaxBracketTable';

describe('TaxBracketTable Component Integration', () => {
  it('should render all 8 Thai tax brackets', () => {
    render(<TaxBracketTable />);

    // Check that all 8 tax rates are displayed using exact text match
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('5%')).toBeInTheDocument();
    expect(screen.getByText('10%')).toBeInTheDocument();
    expect(screen.getByText('15%')).toBeInTheDocument();
    expect(screen.getByText('20%')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText('35%')).toBeInTheDocument();
  });

  it('should display bracket ranges correctly', () => {
    render(<TaxBracketTable />);

    // Check first bracket (0-150,000)
    expect(screen.getByText(/0.*-.*150,000/)).toBeInTheDocument();

    // Check last bracket (> 5,000,000)
    expect(screen.getByText(/5,000,001/)).toBeInTheDocument();
  });

  it('should highlight current user bracket when netIncome provided', () => {
    render(<TaxBracketTable netIncome={500000} />);

    const highlightedRow = screen.getByTestId('bracket-10');
    expect(highlightedRow).toHaveClass('highlighted');
  });

  it('should not highlight any bracket when netIncome is zero', () => {
    render(<TaxBracketTable netIncome={0} />);

    const brackets = screen.getAllByTestId(/^bracket-/);
    brackets.forEach((bracket) => {
      expect(bracket).not.toHaveClass('highlighted');
    });
  });

  it('should display Thai language labels', () => {
    render(<TaxBracketTable />);

    expect(screen.getByText(/รายได้สุทธิ/)).toBeInTheDocument();
    // "อัตราภาษี" appears in both title and header, so use getAllByText
    expect(screen.getAllByText(/อัตราภาษี/)[0]).toBeInTheDocument();
  });

  it('should render as table element', () => {
    render(<TaxBracketTable />);

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();
  });

  it('should show tax calculation example when showExamples is true', () => {
    render(<TaxBracketTable showExamples={true} />);

    // Should show example calculations
    expect(screen.getByTestId('tax-example')).toBeInTheDocument();
  });
});
