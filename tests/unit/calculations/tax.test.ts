import { describe, it, expect } from 'vitest';
import {
  calculateThaiTax,
  calculateTotalDeductions,
  generateTaxOptimizationTips,
} from '../../../src/lib/calculations/tax';

describe('calculateThaiTax', () => {
  it('should return zero tax for income below 150,000', () => {
    const result = calculateThaiTax(0);
    expect(result.taxLiability).toBe(0);
    expect(result.marginalRate).toBe(0);
    expect(result.effectiveRate).toBe(0);

    const result2 = calculateThaiTax(100000);
    expect(result2.taxLiability).toBe(0);
    expect(result2.marginalRate).toBe(0);
    expect(result2.effectiveRate).toBe(0);
  });

  it('should calculate tax correctly for income in 5% bracket (150,001-300,000)', () => {
    const result = calculateThaiTax(200000);
    // First 150K: 0฿
    // Next 50K: 50,000 * 0.05 = 2,500฿
    expect(result.taxLiability).toBe(2500);
    expect(result.marginalRate).toBe(5);
    expect(result.effectiveRate).toBeCloseTo(1.25, 2); // 2500/200000 * 100
  });

  it('should calculate tax correctly for income of 500,000 (10% bracket)', () => {
    const result = calculateThaiTax(500000);
    // 0-150K: 0฿
    // 150-300K: 150,000 * 0.05 = 7,500฿
    // 300-500K: 200,000 * 0.10 = 20,000฿
    // Total: 27,500฿
    expect(result.taxLiability).toBe(27500);
    expect(result.marginalRate).toBe(10);
    expect(result.effectiveRate).toBeCloseTo(5.5, 2); // 27500/500000 * 100
  });

  it('should calculate tax correctly for income of 2,000,000 (25% bracket)', () => {
    const result = calculateThaiTax(2000000);
    // 0-150K: 0฿
    // 150-300K: 150,000 * 0.05 = 7,500฿
    // 300-500K: 200,000 * 0.10 = 20,000฿
    // 500-750K: 250,000 * 0.15 = 37,500฿
    // 750K-1M: 250,000 * 0.20 = 50,000฿
    // 1M-2M: 1,000,000 * 0.25 = 250,000฿
    // Total: 365,000฿
    expect(result.taxLiability).toBe(365000);
    expect(result.marginalRate).toBe(25);
    expect(result.effectiveRate).toBeCloseTo(18.25, 2);
  });

  it('should calculate tax correctly for very high income (35% bracket)', () => {
    const result = calculateThaiTax(10000000);
    // 0-150K: 0฿
    // 150-300K: 150,000 * 0.05 = 7,500฿
    // 300-500K: 200,000 * 0.10 = 20,000฿
    // 500-750K: 250,000 * 0.15 = 37,500฿
    // 750K-1M: 250,000 * 0.20 = 50,000฿
    // 1M-2M: 1,000,000 * 0.25 = 250,000฿
    // 2M-5M: 3,000,000 * 0.30 = 900,000฿
    // 5M-10M: 5,000,000 * 0.35 = 1,750,000฿
    // Total: 3,015,000฿
    expect(result.taxLiability).toBe(3015000);
    expect(result.marginalRate).toBe(35);
    expect(result.effectiveRate).toBeCloseTo(30.15, 2);
  });

  it('should provide bracket breakdown with correct details', () => {
    const result = calculateThaiTax(500000);
    expect(result.bracketBreakdown).toBeDefined();
    expect(result.bracketBreakdown.length).toBeGreaterThan(0);

    // Check first bracket (0%)
    const bracket0 = result.bracketBreakdown.find((b) => b.rate === 0);
    expect(bracket0).toBeDefined();
    expect(bracket0?.taxFromThisBracket).toBe(0);

    // Check 5% bracket
    const bracket5 = result.bracketBreakdown.find((b) => b.rate === 5);
    expect(bracket5).toBeDefined();
    expect(bracket5?.taxFromThisBracket).toBe(7500);

    // Check 10% bracket
    const bracket10 = result.bracketBreakdown.find((b) => b.rate === 10);
    expect(bracket10).toBeDefined();
    expect(bracket10?.taxFromThisBracket).toBe(20000);
  });

  it('should handle edge case at bracket boundaries', () => {
    const result = calculateThaiTax(150000);
    expect(result.taxLiability).toBe(0);
    expect(result.marginalRate).toBe(0);

    const result2 = calculateThaiTax(150001);
    expect(result2.taxLiability).toBeCloseTo(0.05, 2);
    expect(result2.marginalRate).toBe(5);
  });
});

describe('calculateTotalDeductions', () => {
  it('should calculate basic deductions correctly', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 500000,
    });

    expect(result.personal).toBe(60000);
    expect(result.spouse).toBe(0);
    expect(result.child).toBe(0);
    expect(result.total).toBe(60000);
    expect(result.warnings).toHaveLength(0);
  });

  it('should calculate spouse and child deductions correctly', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 1,
      childCount: 3,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 1000000,
    });

    expect(result.personal).toBe(60000);
    expect(result.spouse).toBe(60000); // 1 spouse * 60,000
    expect(result.child).toBe(90000);  // 3 children * 30,000
    expect(result.total).toBe(210000);
  });

  it('should cap child deductions at 500,000', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 20, // 20 * 30,000 = 600,000, but capped at 500,000
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 2000000,
    });

    expect(result.child).toBe(500000);
  });

  it('should cap life insurance deduction at 100,000', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 150000, // Exceeds limit
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 1000000,
    });

    expect(result.insurance).toBe(100000); // Capped
    expect(result.warnings).toContainEqual(
      expect.objectContaining({
        field: 'lifeInsurance',
        limit: 100000,
        input: 150000,
      })
    );
  });

  it('should allow health insurance without limit', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 50000,
      healthInsurance: 200000, // No limit
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 1000000,
    });

    expect(result.insurance).toBe(250000); // 50K life + 200K health
  });

  it('should cap combined fund deductions at 500,000', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 300000,
      rmf: 150000,
      ssf: 100000, // Total 550K, should be capped at 500K
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 2000000,
    });

    expect(result.funds).toBe(500000);
    expect(result.warnings).toContainEqual(
      expect.objectContaining({
        field: 'funds',
        limit: 500000,
        input: 550000,
      })
    );
  });

  it('should cap elderly care deduction at 200,000', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 250000, // Exceeds limit
      mortgageInterest: 0,
      donations: 0,
      annualIncome: 1000000,
    });

    expect(result.elderly).toBe(200000);
    expect(result.warnings).toContainEqual(
      expect.objectContaining({
        field: 'elderlyCare',
        limit: 200000,
        input: 250000,
      })
    );
  });

  it('should cap mortgage interest deduction at 100,000', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 150000, // Exceeds limit
      donations: 0,
      annualIncome: 1000000,
    });

    expect(result.mortgage).toBe(100000);
    expect(result.warnings).toContainEqual(
      expect.objectContaining({
        field: 'mortgageInterest',
        limit: 100000,
        input: 150000,
      })
    );
  });

  it('should cap donations at 10% of net income after other deductions', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 0,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      rmf: 0,
      ssf: 0,
      socialSecurity: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 200000, // High donation
      annualIncome: 1000000,
    });

    // Net income after deductions: 1,000,000 - 60,000 = 940,000
    // Max donation: 940,000 * 0.1 = 94,000
    expect(result.donation).toBe(94000);
    expect(result.warnings).toContainEqual(
      expect.objectContaining({
        field: 'donations',
      })
    );
  });

  it('should calculate total with all deductions correctly', () => {
    const result = calculateTotalDeductions({
      personalDeduction: 60000,
      spouseCount: 1,
      childCount: 2,
      lifeInsurance: 100000,
      healthInsurance: 50000,
      providentFund: 300000,
      rmf: 0,
      ssf: 0,
      socialSecurity: 9000,
      elderlyCare: 100000,
      mortgageInterest: 80000,
      donations: 50000,
      annualIncome: 1500000,
    });

    // Personal: 60,000
    // Spouse: 60,000
    // Child: 60,000 (2 * 30,000)
    // Insurance: 150,000 (100K life + 50K health)
    // Funds: 300,000 (provident only)
    // Social Security: 9,000
    // Elderly: 100,000
    // Mortgage: 80,000
    // Donation: 50,000
    // Total: 869,000
    expect(result.total).toBe(869000);
  });
});

describe('generateTaxOptimizationTips', () => {
  it('should suggest increasing provident fund when not at limit', () => {
    const mockTaxResult = {
      id: 'test',
      userId: 'test',
      year: 2025,
      annualIncome: 1000000,
      personalDeduction: 60000,
      spouseCount: 0 as const,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 200000, // Under 500K limit
      socialSecurity: 0,
      rmf: 0,
      ssf: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      spouseDeduction: 0,
      childDeduction: 0,
      totalInsuranceDeduction: 0,
      totalFundDeduction: 200000,
      donationDeduction: 0,
      totalDeductions: 260000,
      netTaxableIncome: 740000,
      taxLiability: 73000,
      marginalRate: 20,
      effectiveRate: 7.3,
      optimizationTips: [],
    };

    const tips = generateTaxOptimizationTips(mockTaxResult);

    expect(tips.length).toBeGreaterThan(0);

    const fundTip = tips.find((tip) =>
      tip.category.includes('กองทุน') || tip.category.includes('provident')
    );
    expect(fundTip).toBeDefined();
    expect(fundTip?.potentialSaving).toBeGreaterThan(0);
  });

  it('should suggest life insurance when not at limit', () => {
    const mockTaxResult = {
      id: 'test',
      userId: 'test',
      year: 2025,
      annualIncome: 800000,
      personalDeduction: 60000,
      spouseCount: 0 as const,
      childCount: 0,
      lifeInsurance: 50000, // Under 100K limit
      healthInsurance: 0,
      providentFund: 0,
      socialSecurity: 0,
      rmf: 0,
      ssf: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      spouseDeduction: 0,
      childDeduction: 0,
      totalInsuranceDeduction: 50000,
      totalFundDeduction: 0,
      donationDeduction: 0,
      totalDeductions: 110000,
      netTaxableIncome: 690000,
      taxLiability: 66500,
      marginalRate: 20,
      effectiveRate: 8.3,
      optimizationTips: [],
    };

    const tips = generateTaxOptimizationTips(mockTaxResult);

    const insuranceTip = tips.find((tip) =>
      tip.category.includes('ประกัน') || tip.category.includes('insurance')
    );
    expect(insuranceTip).toBeDefined();
  });

  it('should not suggest tips when all deductions are maxed out', () => {
    const mockTaxResult = {
      id: 'test',
      userId: 'test',
      year: 2025,
      annualIncome: 2000000,
      personalDeduction: 60000,
      spouseCount: 1 as const,
      childCount: 5,
      lifeInsurance: 100000, // Max
      healthInsurance: 50000,
      providentFund: 500000, // Max
      socialSecurity: 9000,
      rmf: 0,
      ssf: 0,
      elderlyCare: 200000, // Max
      mortgageInterest: 100000, // Max
      donations: 100000,
      createdAt: new Date(),
      updatedAt: new Date(),
      spouseDeduction: 60000,
      childDeduction: 150000,
      totalInsuranceDeduction: 150000,
      totalFundDeduction: 500000,
      donationDeduction: 100000,
      totalDeductions: 1229000,
      netTaxableIncome: 771000,
      taxLiability: 104150,
      marginalRate: 20,
      effectiveRate: 5.2,
      optimizationTips: [],
    };

    const tips = generateTaxOptimizationTips(mockTaxResult);

    // Should have minimal or no tips since most deductions are maxed
    expect(tips.length).toBeLessThanOrEqual(2);
  });

  it('should prioritize tips by potential savings', () => {
    const mockTaxResult = {
      id: 'test',
      userId: 'test',
      year: 2025,
      annualIncome: 1500000,
      personalDeduction: 60000,
      spouseCount: 0 as const,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 100000, // Far under 500K limit
      socialSecurity: 0,
      rmf: 0,
      ssf: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      spouseDeduction: 0,
      childDeduction: 0,
      totalInsuranceDeduction: 0,
      totalFundDeduction: 100000,
      donationDeduction: 0,
      totalDeductions: 160000,
      netTaxableIncome: 1340000,
      taxLiability: 245000,
      marginalRate: 25,
      effectiveRate: 16.3,
      optimizationTips: [],
    };

    const tips = generateTaxOptimizationTips(mockTaxResult);

    // Tips should be sorted by potentialSaving (descending)
    for (let i = 0; i < tips.length - 1; i++) {
      expect(tips[i].potentialSaving).toBeGreaterThanOrEqual(tips[i + 1].potentialSaving);
    }
  });

  it('should include required contribution amounts in tips', () => {
    const mockTaxResult = {
      id: 'test',
      userId: 'test',
      year: 2025,
      annualIncome: 1000000,
      personalDeduction: 60000,
      spouseCount: 0 as const,
      childCount: 0,
      lifeInsurance: 0,
      healthInsurance: 0,
      providentFund: 0,
      socialSecurity: 0,
      rmf: 0,
      ssf: 0,
      elderlyCare: 0,
      mortgageInterest: 0,
      donations: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      spouseDeduction: 0,
      childDeduction: 0,
      totalInsuranceDeduction: 0,
      totalFundDeduction: 0,
      donationDeduction: 0,
      totalDeductions: 60000,
      netTaxableIncome: 940000,
      taxLiability: 131000,
      marginalRate: 20,
      effectiveRate: 13.1,
      optimizationTips: [],
    };

    const tips = generateTaxOptimizationTips(mockTaxResult);

    tips.forEach((tip) => {
      expect(tip.requiredContribution).toBeGreaterThan(0);
      expect(tip.potentialSaving).toBeGreaterThan(0);
      expect(tip.suggestion).toBeTruthy();
      expect(tip.category).toBeTruthy();
      expect(['high', 'medium', 'low']).toContain(tip.priority);
    });
  });
});
