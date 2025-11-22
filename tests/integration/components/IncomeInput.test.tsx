// T027: Integration test for IncomeInput component
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { IncomeInput } from '@/src/components/cash-flow/IncomeInput';

describe('IncomeInput Component Integration', () => {
  it('should render input with label', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={0} onChange={mockOnChange} />);

    expect(screen.getByLabelText(/รายได้ต่อเดือน/i)).toBeInTheDocument();
    expect(screen.getByTestId('income-input')).toBeInTheDocument();
  });

  it('should display current value', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={50000} onChange={mockOnChange} />);

    const input = screen.getByTestId('income-input') as HTMLInputElement;
    expect(input.value).toBe('50000');
  });

  it('should display zero value as empty string', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={0} onChange={mockOnChange} />);

    const input = screen.getByTestId('income-input') as HTMLInputElement;
    expect(input.value).toBe('');
  });

  it('should call onChange when value is updated', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={0} onChange={mockOnChange} />);

    const input = screen.getByTestId('income-input');
    fireEvent.change(input, { target: { value: '75000' } });

    expect(mockOnChange).toHaveBeenCalledWith(75000);
  });

  it('should display formatted currency when value > 0', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={100000} onChange={mockOnChange} />);

    expect(screen.getByText(/฿100,000/)).toBeInTheDocument();
  });

  it('should not allow negative values', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={50000} onChange={mockOnChange} />);

    const input = screen.getByTestId('income-input');
    fireEvent.change(input, { target: { value: '-1000' } });

    expect(mockOnChange).toHaveBeenCalledWith(0);
  });

  it('should be disabled when disabled prop is true', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={50000} onChange={mockOnChange} disabled={true} />);

    const input = screen.getByTestId('income-input') as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });

  it('should handle empty input', () => {
    const mockOnChange = vi.fn();
    render(<IncomeInput value={50000} onChange={mockOnChange} />);

    const input = screen.getByTestId('income-input');
    fireEvent.change(input, { target: { value: '' } });

    expect(mockOnChange).toHaveBeenCalledWith(0);
  });
});
