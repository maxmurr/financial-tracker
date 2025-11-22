// T077: Integration test for AssetAllocation component
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AssetAllocation } from '@/src/components/retirement/AssetAllocation';

describe('AssetAllocation Component Integration', () => {
  const defaultProps = {
    stocks: 5000000,
    funds: 3000000,
    cash: 2000000,
    stockPercentage: 50,
    fundPercentage: 30,
    cashPercentage: 20,
    onStocksChange: vi.fn(),
    onFundsChange: vi.fn(),
    onCashChange: vi.fn(),
  };

  it('should render all asset allocation inputs', () => {
    render(<AssetAllocation {...defaultProps} />);

    expect(screen.getByLabelText(/Stocks/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/RMF/i)).toBeInTheDocument();
  });

  it('should display current values in inputs', () => {
    render(<AssetAllocation {...defaultProps} />);

    const stockInput = screen.getByLabelText(/Stocks/i);
    expect(stockInput).toHaveValue(5000000);
  });

  it('should call onStocksChange when stocks value is updated', () => {
    const mockOnChange = vi.fn();
    render(<AssetAllocation {...defaultProps} onStocksChange={mockOnChange} />);

    const stockInput = screen.getByLabelText(/Stocks/i);
    fireEvent.change(stockInput, { target: { value: '6000000' } });

    expect(mockOnChange).toHaveBeenCalledWith(6000000);
  });

  it('should call onFundsChange when funds value is updated', () => {
    const mockOnChange = vi.fn();
    render(<AssetAllocation {...defaultProps} onFundsChange={mockOnChange} />);

    const fundInput = screen.getByLabelText(/RMF/i);
    fireEvent.change(fundInput, { target: { value: '4000000' } });

    expect(mockOnChange).toHaveBeenCalledWith(4000000);
  });

  it('should handle zero values for all assets', () => {
    render(
      <AssetAllocation
        {...defaultProps}
        stocks={0}
        funds={0}
        cash={0}
        stockPercentage={0}
        fundPercentage={0}
        cashPercentage={0}
      />
    );

    const stockInput = screen.getByLabelText(/Stocks/i);
    // Zero values display as empty string
    expect(stockInput).toHaveValue(null);
  });

  it('should be disabled when disabled prop is true', () => {
    render(<AssetAllocation {...defaultProps} disabled={true} />);

    const stockInput = screen.getByLabelText(/Stocks/i);
    expect(stockInput).toBeDisabled();
  });
});
