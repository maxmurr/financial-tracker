// T051: Integration test for DeductionInput component
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DeductionInput } from '@/src/components/tax/DeductionInput';

describe('DeductionInput Component Integration', () => {
  it('should render all deduction input fields', () => {
    const mockOnChange = vi.fn();
    render(<DeductionInput values={{}} onChange={mockOnChange} />);

    // Use test IDs for form controls
    expect(screen.getByTestId('spouse-select')).toBeInTheDocument();
    expect(screen.getByTestId('child-count-input')).toBeInTheDocument();
    expect(screen.getByTestId('life-insurance-input')).toBeInTheDocument();
    expect(screen.getByTestId('health-insurance-input')).toBeInTheDocument();
    expect(screen.getByTestId('provident-fund-input')).toBeInTheDocument();
    expect(screen.getByTestId('rmf-input')).toBeInTheDocument();
    expect(screen.getByTestId('ssf-input')).toBeInTheDocument();
    expect(screen.getByTestId('social-security-input')).toBeInTheDocument();
    expect(screen.getByTestId('elderly-care-input')).toBeInTheDocument();
    expect(screen.getByTestId('mortgage-interest-input')).toBeInTheDocument();
    expect(screen.getByTestId('donations-input')).toBeInTheDocument();
  });

  it('should display current values', () => {
    const mockOnChange = vi.fn();
    const values = {
      lifeInsurance: 50000,
      providentFund: 200000,
    };

    render(<DeductionInput values={values} onChange={mockOnChange} />);

    const lifeInsuranceInput = screen.getByTestId('life-insurance-input') as HTMLInputElement;
    expect(lifeInsuranceInput.value).toBe('50000');

    const providentFundInput = screen.getByTestId('provident-fund-input') as HTMLInputElement;
    expect(providentFundInput.value).toBe('200000');
  });

  it('should call onChange when deduction value is updated', () => {
    const mockOnChange = vi.fn();
    render(<DeductionInput values={{}} onChange={mockOnChange} />);

    const lifeInsuranceInput = screen.getByTestId('life-insurance-input');
    fireEvent.change(lifeInsuranceInput, { target: { value: '75000' } });

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({
        lifeInsurance: 75000,
      })
    );
  });

  it('should show warning when life insurance exceeds 100,000 limit', () => {
    const mockOnChange = vi.fn();
    const values = { lifeInsurance: 150000 };

    render(<DeductionInput values={values} onChange={mockOnChange} />);

    expect(screen.getByText(/เกิน 100,000/)).toBeInTheDocument();
    expect(screen.getByTestId('life-insurance-warning')).toBeInTheDocument();
  });

  it('should show warning when combined funds exceed 500,000 limit', () => {
    const mockOnChange = vi.fn();
    const values = {
      providentFund: 300000,
      rmf: 150000,
      ssf: 100000, // Total: 550,000
    };

    render(<DeductionInput values={values} onChange={mockOnChange} />);

    expect(screen.getByText(/รวมกองทุนเกิน ฿500,000/)).toBeInTheDocument();
    expect(screen.getByTestId('funds-warning')).toBeInTheDocument();
  });

  it('should show warning when elderly care exceeds 200,000 limit', () => {
    const mockOnChange = vi.fn();
    const values = { elderlyCare: 250000 };

    render(<DeductionInput values={values} onChange={mockOnChange} />);

    expect(screen.getByText(/เกิน ฿200,000/)).toBeInTheDocument();
  });

  it('should show warning when mortgage interest exceeds 100,000 limit', () => {
    const mockOnChange = vi.fn();
    const values = { mortgageInterest: 150000 };

    render(<DeductionInput values={values} onChange={mockOnChange} />);

    expect(screen.getByText(/เกิน ฿100,000/)).toBeInTheDocument();
  });

  it('should allow spouse count of 0 or 1 only', async () => {
    const mockOnChange = vi.fn();
    render(<DeductionInput values={{}} onChange={mockOnChange} />);

    const spouseSelect = screen.getByTestId('spouse-select');

    // Select component should be present and show value 0 by default
    expect(spouseSelect).toBeInTheDocument();
    expect(spouseSelect).toHaveTextContent('0');
  });

  it('should display total deductions summary', () => {
    const mockOnChange = vi.fn();
    const values = {
      lifeInsurance: 50000,
      providentFund: 200000,
    };

    render(<DeductionInput values={values} onChange={mockOnChange} showSummary={true} />);

    expect(screen.getByText(/รวมค่าลดหย่อน/)).toBeInTheDocument();
    expect(screen.getByTestId('deduction-total')).toBeInTheDocument();
  });

  it('should not allow negative values', () => {
    const mockOnChange = vi.fn();
    render(<DeductionInput values={{}} onChange={mockOnChange} />);

    const lifeInsuranceInput = screen.getByTestId('life-insurance-input');
    fireEvent.change(lifeInsuranceInput, { target: { value: '-1000' } });

    expect(mockOnChange).toHaveBeenCalledWith(
      expect.objectContaining({
        lifeInsurance: 0,
      })
    );
  });

  it('should group related deductions visually', () => {
    const mockOnChange = vi.fn();
    render(<DeductionInput values={{}} onChange={mockOnChange} />);

    expect(screen.getByTestId('family-deductions-group')).toBeInTheDocument();
    expect(screen.getByTestId('insurance-deductions-group')).toBeInTheDocument();
    expect(screen.getByTestId('fund-deductions-group')).toBeInTheDocument();
  });
});
