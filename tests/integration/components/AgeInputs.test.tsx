// T073: Integration test for AgeInputs component
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AgeInputs } from '@/src/components/retirement/AgeInputs';

describe('AgeInputs Component Integration', () => {
  const defaultProps = {
    currentAge: 30,
    retirementAge: 60,
    lifeExpectancy: 85,
    onCurrentAgeChange: vi.fn(),
    onRetirementAgeChange: vi.fn(),
    onLifeExpectancyChange: vi.fn(),
  };

  it('should render all age inputs with testids', () => {
    render(<AgeInputs {...defaultProps} />);

    expect(screen.getByTestId('current-age')).toBeInTheDocument();
    expect(screen.getByTestId('retirement-age')).toBeInTheDocument();
    expect(screen.getByTestId('life-expectancy')).toBeInTheDocument();
  });

  it('should display current values in inputs', () => {
    render(<AgeInputs {...defaultProps} />);

    expect(screen.getByTestId('current-age')).toHaveValue(30);
    expect(screen.getByTestId('retirement-age')).toHaveValue(60);
    expect(screen.getByTestId('life-expectancy')).toHaveValue(85);
  });

  it('should call onCurrentAgeChange when current age is updated', () => {
    const mockOnChange = vi.fn();
    render(<AgeInputs {...defaultProps} onCurrentAgeChange={mockOnChange} />);

    fireEvent.change(screen.getByTestId('current-age'), { target: { value: '35' } });

    expect(mockOnChange).toHaveBeenCalledWith(35);
  });

  it('should call onRetirementAgeChange when retirement age is updated', () => {
    const mockOnChange = vi.fn();
    render(<AgeInputs {...defaultProps} onRetirementAgeChange={mockOnChange} />);

    fireEvent.change(screen.getByTestId('retirement-age'), { target: { value: '65' } });

    expect(mockOnChange).toHaveBeenCalledWith(65);
  });

  it('should call onLifeExpectancyChange when life expectancy is updated', () => {
    const mockOnChange = vi.fn();
    render(<AgeInputs {...defaultProps} onLifeExpectancyChange={mockOnChange} />);

    fireEvent.change(screen.getByTestId('life-expectancy'), { target: { value: '90' } });

    expect(mockOnChange).toHaveBeenCalledWith(90);
  });

  it('should enforce minimum age constraints', () => {
    render(<AgeInputs {...defaultProps} />);

    expect(screen.getByTestId('current-age')).toHaveAttribute('min', '18');
    expect(screen.getByTestId('retirement-age')).toHaveAttribute('min', '31');
    expect(screen.getByTestId('life-expectancy')).toHaveAttribute('min', '61');
  });

  it('should enforce maximum age constraints', () => {
    render(<AgeInputs {...defaultProps} />);

    expect(screen.getByTestId('current-age')).toHaveAttribute('max', '100');
    expect(screen.getByTestId('retirement-age')).toHaveAttribute('max', '100');
    expect(screen.getByTestId('life-expectancy')).toHaveAttribute('max', '120');
  });

  it('should be disabled when disabled prop is true', () => {
    render(<AgeInputs {...defaultProps} disabled={true} />);

    expect(screen.getByTestId('current-age')).toBeDisabled();
    expect(screen.getByTestId('retirement-age')).toBeDisabled();
    expect(screen.getByTestId('life-expectancy')).toBeDisabled();
  });
});
