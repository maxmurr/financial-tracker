// T028: Integration test for AllocationSlider component
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AllocationSlider } from '@/src/components/cash-flow/AllocationSlider';

describe('AllocationSlider Component Integration', () => {
  const defaultProps = {
    label: 'Expenses',
    labelThai: 'ค่าใช้จ่าย',
    value: 30000,
    maxValue: 100000,
    onChange: vi.fn(),
    testId: 'expenses-slider'
  };

  it('should render with Thai and English labels', () => {
    render(<AllocationSlider {...defaultProps} />);

    expect(screen.getByText(/ค่าใช้จ่าย/)).toBeInTheDocument();
    expect(screen.getByText(/Expenses/)).toBeInTheDocument();
  });

  it('should display current value in input', () => {
    render(<AllocationSlider {...defaultProps} />);

    const input = screen.getByTestId('expenses-slider') as HTMLInputElement;
    expect(input.value).toBe('30000');
  });

  it('should display percentage of max value', () => {
    render(<AllocationSlider {...defaultProps} />);

    // 30000 / 100000 * 100 = 30%
    expect(screen.getByText(/30\.0% ของรายได้/)).toBeInTheDocument();
  });

  it('should call onChange when input value changes', () => {
    const mockOnChange = vi.fn();
    render(<AllocationSlider {...defaultProps} onChange={mockOnChange} />);

    const input = screen.getByTestId('expenses-slider');
    fireEvent.change(input, { target: { value: '50000' } });

    expect(mockOnChange).toHaveBeenCalledWith(50000);
  });

  it('should not allow value greater than maxValue', () => {
    const mockOnChange = vi.fn();
    render(<AllocationSlider {...defaultProps} onChange={mockOnChange} />);

    const input = screen.getByTestId('expenses-slider');
    fireEvent.change(input, { target: { value: '150000' } }); // Greater than maxValue

    expect(mockOnChange).toHaveBeenCalledWith(100000); // Clamped to maxValue
  });

  it('should not allow negative values', () => {
    const mockOnChange = vi.fn();
    render(<AllocationSlider {...defaultProps} onChange={mockOnChange} />);

    const input = screen.getByTestId('expenses-slider');
    fireEvent.change(input, { target: { value: '-5000' } });

    expect(mockOnChange).toHaveBeenCalledWith(0);
  });

  it('should display formatted currency', () => {
    render(<AllocationSlider {...defaultProps} />);

    expect(screen.getByText(/฿30,000/)).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<AllocationSlider {...defaultProps} disabled={true} />);

    const input = screen.getByTestId('expenses-slider') as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });

  it('should handle zero value correctly', () => {
    render(<AllocationSlider {...defaultProps} value={0} />);

    expect(screen.getByText(/0\.0% ของรายได้/)).toBeInTheDocument();
  });
});
