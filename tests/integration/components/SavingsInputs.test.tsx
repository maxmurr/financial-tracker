// T074: Integration test for SavingsInputs component
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SavingsInputs } from '@/src/components/retirement/SavingsInputs';

describe('SavingsInputs Component Integration', () => {
  const defaultProps = {
    monthlySavings: 50000,
    expectedReturnRate: 3,
    inflationAdjusted: false,
    onMonthlySavingsChange: vi.fn(),
    onExpectedReturnRateChange: vi.fn(),
    onInflationAdjustedChange: vi.fn(),
  };

  it('should render all savings inputs with testids', () => {
    render(<SavingsInputs {...defaultProps} />);

    expect(screen.getByTestId('monthly-savings')).toBeInTheDocument();
    expect(screen.getByTestId('return-rate')).toBeInTheDocument();
    expect(screen.getByTestId('inflation-toggle')).toBeInTheDocument();
  });

  it('should display current values in inputs', () => {
    render(<SavingsInputs {...defaultProps} />);

    expect(screen.getByTestId('monthly-savings')).toHaveValue(50000);
    expect(screen.getByTestId('return-rate')).toHaveValue(3);
  });

  it('should call onMonthlySavingsChange when monthly savings is updated', () => {
    const mockOnChange = vi.fn();
    render(<SavingsInputs {...defaultProps} onMonthlySavingsChange={mockOnChange} />);

    fireEvent.change(screen.getByTestId('monthly-savings'), { target: { value: '75000' } });

    expect(mockOnChange).toHaveBeenCalledWith(75000);
  });

  it('should call onExpectedReturnRateChange when return rate is updated', () => {
    const mockOnChange = vi.fn();
    render(<SavingsInputs {...defaultProps} onExpectedReturnRateChange={mockOnChange} />);

    fireEvent.change(screen.getByTestId('return-rate'), { target: { value: '5' } });

    expect(mockOnChange).toHaveBeenCalledWith(5);
  });

  it('should call onInflationAdjustedChange when checkbox is toggled', () => {
    const mockOnChange = vi.fn();
    render(<SavingsInputs {...defaultProps} onInflationAdjustedChange={mockOnChange} />);

    fireEvent.click(screen.getByTestId('inflation-toggle'));

    expect(mockOnChange).toHaveBeenCalledWith(true);
  });

  it('should display checkbox as checked when inflationAdjusted is true', () => {
    render(<SavingsInputs {...defaultProps} inflationAdjusted={true} />);

    const checkbox = screen.getByTestId('inflation-toggle') as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
  });

  it('should enforce minimum constraints', () => {
    render(<SavingsInputs {...defaultProps} />);

    expect(screen.getByTestId('monthly-savings')).toHaveAttribute('min', '0');
    expect(screen.getByTestId('return-rate')).toHaveAttribute('min', '-10');
  });

  it('should enforce maximum constraints', () => {
    render(<SavingsInputs {...defaultProps} />);

    expect(screen.getByTestId('monthly-savings')).toHaveAttribute('max', '1000000');
    expect(screen.getByTestId('return-rate')).toHaveAttribute('max', '20');
  });

  it('should be disabled when disabled prop is true', () => {
    render(<SavingsInputs {...defaultProps} disabled={true} />);

    expect(screen.getByTestId('monthly-savings')).toBeDisabled();
    expect(screen.getByTestId('return-rate')).toBeDisabled();
    expect(screen.getByTestId('inflation-toggle')).toBeDisabled();
  });
});
