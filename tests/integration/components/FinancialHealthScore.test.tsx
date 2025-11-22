// T029: Integration test for FinancialHealthScore component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FinancialHealthScore } from '@/src/components/cash-flow/FinancialHealthScore';
import type { CashFlowMetrics } from '@/src/lib/types/cashFlow';

describe('FinancialHealthScore Component Integration', () => {
  const createMockMetrics = (overrides?: Partial<CashFlowMetrics>): CashFlowMetrics => ({
    id: 'test-id',
    userId: 'default',
    monthlyIncome: 100000,
    expenses: 40000,
    debt: 10000,
    investments: 30000,
    createdAt: new Date(),
    updatedAt: new Date(),
    remainingCash: 20000,
    financialHealthScore: 85,
    debtToEquityRatio: 11.11,
    savingRatio: 30,
    healthCategory: 'Excellent',
    ...overrides
  });

  it('should display placeholder when metrics is null', () => {
    render(<FinancialHealthScore metrics={null} />);

    expect(screen.getByText(/กรอกข้อมูลรายได้เพื่อดูคะแนน/)).toBeInTheDocument();
  });

  it('should display financial health score', () => {
    const metrics = createMockMetrics();
    render(<FinancialHealthScore metrics={metrics} />);

    expect(screen.getByTestId('health-score')).toHaveTextContent('85');
  });

  it('should display health category badge for Excellent', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 90,
      healthCategory: 'Excellent'
    });
    render(<FinancialHealthScore metrics={metrics} />);

    const badge = screen.getByTestId('health-category');
    expect(badge).toHaveTextContent('ดีเยี่ยม');
  });

  it('should display health category badge for Good', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 70,
      healthCategory: 'Good'
    });
    render(<FinancialHealthScore metrics={metrics} />);

    const badge = screen.getByTestId('health-category');
    expect(badge).toHaveTextContent('ดี');
  });

  it('should display health category badge for Fair', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 50,
      healthCategory: 'Fair'
    });
    render(<FinancialHealthScore metrics={metrics} />);

    const badge = screen.getByTestId('health-category');
    expect(badge).toHaveTextContent('พอใช้');
  });

  it('should display health category badge for Poor', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 30,
      healthCategory: 'Poor'
    });
    render(<FinancialHealthScore metrics={metrics} />);

    const badge = screen.getByTestId('health-category');
    expect(badge).toHaveTextContent('ต้องปรับปรุง');
  });

  it('should display saving ratio', () => {
    const metrics = createMockMetrics({ savingRatio: 25.5 });
    render(<FinancialHealthScore metrics={metrics} />);

    expect(screen.getByTestId('saving-ratio')).toHaveTextContent('25.5%');
  });

  it('should display debt-to-equity ratio', () => {
    const metrics = createMockMetrics({ debtToEquityRatio: 15.8 });
    render(<FinancialHealthScore metrics={metrics} />);

    expect(screen.getByTestId('debt-ratio')).toHaveTextContent('15.8%');
  });

  it('should display positive remaining cash in green', () => {
    const metrics = createMockMetrics({ remainingCash: 10000 });
    render(<FinancialHealthScore metrics={metrics} />);

    const remainingCash = screen.getByTestId('remaining-cash');
    expect(remainingCash).toHaveTextContent('฿10,000');
    expect(remainingCash.className).toContain('text-green-600');
  });

  it('should display negative remaining cash in red', () => {
    const metrics = createMockMetrics({ remainingCash: -5000 });
    render(<FinancialHealthScore metrics={metrics} />);

    const remainingCash = screen.getByTestId('remaining-cash');
    expect(remainingCash).toHaveTextContent('-฿5,000');
    expect(remainingCash.className).toContain('text-red-600');
  });

  it('should show recommendations for Poor category', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 30,
      healthCategory: 'Poor',
      savingRatio: 5,
      debtToEquityRatio: 35,
      remainingCash: -1000
    });
    render(<FinancialHealthScore metrics={metrics} />);

    expect(screen.getByText(/คำแนะนำ/)).toBeInTheDocument();
  });

  it('should show recommendations for Fair category', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 50,
      healthCategory: 'Fair',
      savingRatio: 15
    });
    render(<FinancialHealthScore metrics={metrics} />);

    expect(screen.getByText(/คำแนะนำ/)).toBeInTheDocument();
  });

  it('should not show recommendations for Excellent category', () => {
    const metrics = createMockMetrics({
      financialHealthScore: 90,
      healthCategory: 'Excellent'
    });
    render(<FinancialHealthScore metrics={metrics} />);

    expect(screen.queryByText(/คำแนะนำ/)).not.toBeInTheDocument();
  });
});
