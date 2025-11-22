// T052: Integration test for TaxSummary component
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaxSummary } from '@/src/components/tax/TaxSummary';
import type { TaxResult } from '@/src/lib/types/tax';

describe('TaxSummary Component Integration', () => {
  const mockTaxResult: TaxResult = {
    id: 'test',
    userId: 'test',
    year: 2025,
    annualIncome: 1000000,
    personalDeduction: 60000,
    spouseCount: 1,
    childCount: 2,
    lifeInsurance: 100000,
    healthInsurance: 50000,
    providentFund: 300000,
    socialSecurity: 9000,
    rmf: 0,
    ssf: 0,
    elderlyCare: 100000,
    mortgageInterest: 80000,
    donations: 50000,
    createdAt: new Date(),
    updatedAt: new Date(),
    spouseDeduction: 60000,
    childDeduction: 60000,
    totalInsuranceDeduction: 150000,
    totalFundDeduction: 300000,
    donationDeduction: 50000,
    totalDeductions: 869000,
    netTaxableIncome: 131000,
    taxLiability: 0,
    marginalRate: 0,
    effectiveRate: 0,
    optimizationTips: [],
  };

  it('should display annual income', () => {
    render(<TaxSummary taxResult={mockTaxResult} />);

    expect(screen.getByText(/รายได้ต่อปี/)).toBeInTheDocument();
    expect(screen.getByText(/฿1,000,000/)).toBeInTheDocument();
  });

  it('should display total deductions', () => {
    render(<TaxSummary taxResult={mockTaxResult} />);

    expect(screen.getByText(/รวมค่าลดหย่อน/)).toBeInTheDocument();
    expect(screen.getByText(/฿869,000/)).toBeInTheDocument();
  });

  it('should display net taxable income', () => {
    render(<TaxSummary taxResult={mockTaxResult} />);

    expect(screen.getByText(/รายได้สุทธิ/)).toBeInTheDocument();
    expect(screen.getByText(/฿131,000/)).toBeInTheDocument();
  });

  it('should display tax liability prominently', () => {
    const resultWithTax = {
      ...mockTaxResult,
      netTaxableIncome: 500000,
      taxLiability: 27500,
      marginalRate: 10,
      effectiveRate: 5.5,
    };

    render(<TaxSummary taxResult={resultWithTax} />);

    expect(screen.getByTestId('tax-liability')).toBeInTheDocument();
    expect(screen.getByText(/฿27,500/)).toBeInTheDocument();
  });

  it('should display marginal tax rate', () => {
    const resultWithTax = {
      ...mockTaxResult,
      taxLiability: 10000, // Must be non-zero to show rates
      marginalRate: 20,
    };

    render(<TaxSummary taxResult={resultWithTax} />);

    expect(screen.getByText(/อัตราภาษีส่วนเพิ่ม/)).toBeInTheDocument();
    expect(screen.getByText('20%')).toBeInTheDocument();
  });

  it('should display effective tax rate', () => {
    const resultWithTax = {
      ...mockTaxResult,
      taxLiability: 10000, // Must be non-zero to show rates
      effectiveRate: 15.5,
    };

    render(<TaxSummary taxResult={resultWithTax} />);

    expect(screen.getByText(/อัตราภาษีเฉลี่ย/)).toBeInTheDocument();
    expect(screen.getByText(/15\.50%/)).toBeInTheDocument();
  });

  it('should show zero tax when income below threshold', () => {
    render(<TaxSummary taxResult={mockTaxResult} />);

    expect(screen.getByText(/฿0/)).toBeInTheDocument();
    expect(screen.getByText(/ไม่ต้องเสียภาษี/)).toBeInTheDocument();
  });

  it('should display deduction breakdown when showBreakdown is true', () => {
    render(<TaxSummary taxResult={mockTaxResult} showBreakdown={true} />);

    expect(screen.getByText(/ส่วนบุคคล/)).toBeInTheDocument();
    expect(screen.getByText(/คู่สมรส/)).toBeInTheDocument();
    expect(screen.getByText(/บุตร/)).toBeInTheDocument();
    // Check the values are present (they may be in separate elements)
    expect(screen.getAllByText(/฿60,000/)).toHaveLength(3);
  });

  it('should highlight tax savings when showSavings is true', () => {
    const resultWithTax = {
      ...mockTaxResult,
      netTaxableIncome: 500000,
      taxLiability: 27500,
    };

    render(<TaxSummary taxResult={resultWithTax} showSavings={true} />);

    expect(screen.getByTestId('tax-savings')).toBeInTheDocument();
  });

  it('should show visual progress bar for tax liability', () => {
    const resultWithTax = {
      ...mockTaxResult,
      taxLiability: 100000,
    };

    render(<TaxSummary taxResult={resultWithTax} showProgress={true} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should format large numbers with commas', () => {
    const largeIncome = {
      ...mockTaxResult,
      annualIncome: 5000000,
      taxLiability: 1015000,
    };

    render(<TaxSummary taxResult={largeIncome} />);

    expect(screen.getByText(/฿5,000,000/)).toBeInTheDocument();
    expect(screen.getByText(/฿1,015,000/)).toBeInTheDocument();
  });

  it('should use Thai Baht currency symbol', () => {
    render(<TaxSummary taxResult={mockTaxResult} />);

    const bahtSymbols = screen.getAllByText(/฿/);
    expect(bahtSymbols.length).toBeGreaterThan(0);
  });
});
