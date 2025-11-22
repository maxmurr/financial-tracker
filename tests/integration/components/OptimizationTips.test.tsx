// T053: Integration test for OptimizationTips component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OptimizationTips } from '@/src/components/tax/OptimizationTips';
import type { TaxTip } from '@/src/lib/types/tax';

describe('OptimizationTips Component Integration', () => {
  const mockTips: TaxTip[] = [
    {
      category: 'กองทุนสำรองเลี้ยงชีพ/RMF/SSF',
      suggestion: 'เพิ่มกองทุน 300,000฿ เพื่อลดภาษี 75,000฿',
      potentialSaving: 75000,
      requiredContribution: 300000,
      priority: 'high',
    },
    {
      category: 'ประกันชีวิต',
      suggestion: 'ซื้อประกันชีวิตเพิ่ม 50,000฿ เพื่อลดภาษี 12,500฿',
      potentialSaving: 12500,
      requiredContribution: 50000,
      priority: 'medium',
    },
    {
      category: 'เงินบริจาค',
      suggestion: 'บริจาคเพิ่ม 10,000฿ เพื่อลดภาษี 2,500฿',
      potentialSaving: 2500,
      requiredContribution: 10000,
      priority: 'low',
    },
  ];

  it('should render all optimization tips', () => {
    render(<OptimizationTips tips={mockTips} />);

    // Use getAllByText since text may appear multiple times (category + suggestion)
    expect(screen.getAllByText(/กองทุนสำรองเลี้ยงชีพ/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/ประกันชีวิต/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/เงินบริจาค/)[0]).toBeInTheDocument();
  });

  it('should display tip suggestions', () => {
    render(<OptimizationTips tips={mockTips} />);

    expect(screen.getByText(/เพิ่มกองทุน 300,000฿/)).toBeInTheDocument();
    expect(screen.getByText(/ซื้อประกันชีวิตเพิ่ม 50,000฿/)).toBeInTheDocument();
  });

  it('should display potential savings for each tip', () => {
    render(<OptimizationTips tips={mockTips} />);

    expect(screen.getByText(/฿75,000/)).toBeInTheDocument();
    expect(screen.getByText(/฿12,500/)).toBeInTheDocument();
    expect(screen.getByText(/฿2,500/)).toBeInTheDocument();
  });

  it('should display required contribution amounts', () => {
    render(<OptimizationTips tips={mockTips} />);

    expect(screen.getByText(/300,000฿/)).toBeInTheDocument();
    expect(screen.getByText(/50,000฿/)).toBeInTheDocument();
  });

  it('should show priority badges', () => {
    render(<OptimizationTips tips={mockTips} />);

    expect(screen.getByTestId('priority-high')).toBeInTheDocument();
    expect(screen.getByTestId('priority-medium')).toBeInTheDocument();
    expect(screen.getByTestId('priority-low')).toBeInTheDocument();
  });

  it('should highlight high priority tips', () => {
    render(<OptimizationTips tips={mockTips} />);

    const highPriorityTip = screen.getByTestId('tip-0');
    expect(highPriorityTip).toHaveClass('priority-high');
  });

  it('should display total potential savings', () => {
    render(<OptimizationTips tips={mockTips} showTotal={true} />);

    // 75,000 + 12,500 + 2,500 = 90,000
    expect(screen.getByText(/รวมการประหยัดภาษี/)).toBeInTheDocument();
    expect(screen.getByText(/฿90,000/)).toBeInTheDocument();
  });

  it('should show empty state when no tips available', () => {
    render(<OptimizationTips tips={[]} />);

    expect(screen.getByText(/ไม่มีคำแนะนำ/)).toBeInTheDocument();
    expect(screen.getByText(/คุณใช้ค่าลดหย่อนอย่างเหมาะสมแล้ว/)).toBeInTheDocument();
  });

  it('should be expandable/collapsible', () => {
    render(<OptimizationTips tips={mockTips} collapsible={true} />);

    const expandButton = screen.getByRole('button', { name: /ดูรายละเอียด/ });
    expect(expandButton).toBeInTheDocument();
  });

  it('should sort tips by priority (high to low) when sortByPriority is true', () => {
    const unsortedTips = [mockTips[2], mockTips[0], mockTips[1]]; // low, high, medium

    render(<OptimizationTips tips={unsortedTips} sortByPriority={true} />);

    const tipElements = screen.getAllByTestId(/^tip-/);

    // First tip should be high priority
    expect(tipElements[0]).toHaveClass('priority-high');
    // Last tip should be low priority
    expect(tipElements[2]).toHaveClass('priority-low');
  });

  it('should show ROI percentage', () => {
    render(<OptimizationTips tips={mockTips} showROI={true} />);

    // ROI = (potentialSaving / requiredContribution) * 100
    // For first tip: (75000 / 300000) * 100 = 25.0%
    const roiElements = screen.getAllByText(/25\.0%/);
    expect(roiElements[0]).toBeInTheDocument();
  });

  it('should display category icons', () => {
    render(<OptimizationTips tips={mockTips} showIcons={true} />);

    expect(screen.getByTestId('icon-fund')).toBeInTheDocument();
    expect(screen.getByTestId('icon-insurance')).toBeInTheDocument();
    expect(screen.getByTestId('icon-donation')).toBeInTheDocument();
  });

  it('should have accessible labels', () => {
    render(<OptimizationTips tips={mockTips} />);

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('should display tips in Thai language', () => {
    render(<OptimizationTips tips={mockTips} />);

    expect(screen.getAllByText(/เพื่อลดภาษี/)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/เพิ่ม/)[0]).toBeInTheDocument();
  });
});
