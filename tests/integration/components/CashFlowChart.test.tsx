// T030: Integration test for CashFlowChart component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CashFlowChart } from '@/src/components/cash-flow/CashFlowChart';
import type { CashFlowMetrics } from '@/src/lib/types/cashFlow';

describe('CashFlowChart Component Integration', () => {
  const createMockMetrics = (overrides?: Partial<CashFlowMetrics>): CashFlowMetrics => ({
    id: 'test-id',
    userId: 'default',
    monthlyIncome: 100000,
    expenses: 40000,
    debt: 15000,
    investments: 30000,
    createdAt: new Date(),
    updatedAt: new Date(),
    remainingCash: 15000,
    financialHealthScore: 75,
    debtToEquityRatio: 17.65,
    savingRatio: 30,
    healthCategory: 'Good',
    ...overrides
  });

  it('should display placeholder when metrics is null', () => {
    render(<CashFlowChart metrics={null} />);

    expect(screen.getByText(/กรอกข้อมูลรายได้เพื่อดูแผนภูมิ/)).toBeInTheDocument();
  });

  it('should display placeholder when income is zero', () => {
    const metrics = createMockMetrics({ monthlyIncome: 0 });
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.getByText(/กรอกข้อมูลรายได้เพื่อดูแผนภูมิ/)).toBeInTheDocument();
  });

  it('should render chart container with valid metrics', () => {
    const metrics = createMockMetrics();
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.getByTestId('cash-flow-chart')).toBeInTheDocument();
    expect(screen.getByText(/การจัดสรรเงิน/)).toBeInTheDocument();
  });

  it('should render chart title', () => {
    const metrics = createMockMetrics();
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.getByText(/การจัดสรรเงิน/)).toBeInTheDocument();
  });

  it('should show warning when over-allocated (negative remaining cash)', () => {
    const metrics = createMockMetrics({
      expenses: 60000,
      debt: 30000,
      investments: 20000,
      remainingCash: -10000 // Total = 110000, over by 10000
    });
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.getByText(/การจัดสรรเกินรายได้/)).toBeInTheDocument();
    expect(screen.getByText(/฿10,000/)).toBeInTheDocument();
  });

  it('should not show warning when allocation is within income', () => {
    const metrics = createMockMetrics({
      expenses: 40000,
      debt: 20000,
      investments: 30000,
      remainingCash: 10000
    });
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.queryByText(/การจัดสรรเกินรายได้/)).not.toBeInTheDocument();
  });

  it('should render chart when all values are positive', () => {
    const metrics = createMockMetrics({
      expenses: 50000,
      debt: 10000,
      investments: 30000,
      remainingCash: 10000
    });
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.getByTestId('cash-flow-chart')).toBeInTheDocument();
  });

  it('should render chart when some values are zero', () => {
    const metrics = createMockMetrics({
      monthlyIncome: 100000,
      expenses: 0,
      debt: 0,
      investments: 0,
      remainingCash: 100000
    });
    render(<CashFlowChart metrics={metrics} />);

    expect(screen.getByTestId('cash-flow-chart')).toBeInTheDocument();
  });
});
