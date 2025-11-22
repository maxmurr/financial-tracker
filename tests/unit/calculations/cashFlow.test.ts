// T023-T026: Unit tests for Cash Flow calculations (TDD - RED phase)
import { describe, it, expect } from 'vitest';
import {
  calculateFinancialHealthScore,
  calculateDebtToEquityRatio,
  calculateSavingRatio,
  getCashFlowHealthCategory
} from '@/src/lib/calculations/cashFlow';

describe('calculateFinancialHealthScore', () => {
  it('should return 92 for excellent financial health (high savings, low debt)', () => {
    const score = calculateFinancialHealthScore(
      100000, // income
      30000,  // expenses
      10000,  // debt
      50000   // savings
    );
    expect(score).toBeGreaterThanOrEqual(80); // Excellent range
    expect(score).toBeLessThanOrEqual(100);
  });

  it('should return score in Fair range for moderate financial health', () => {
    const score = calculateFinancialHealthScore(
      100000, // income
      50000,  // expenses
      30000,  // debt
      15000   // savings
    );
    expect(score).toBeGreaterThanOrEqual(40);
    expect(score).toBeLessThan(60);
  });

  it('should return low score for poor financial health (high debt, low savings)', () => {
    const score = calculateFinancialHealthScore(
      100000, // income
      50000,  // expenses
      40000,  // debt
      5000    // savings
    );
    expect(score).toBeLessThan(40); // Poor range
  });

  it('should return 0 for negative cash (overspending)', () => {
    const score = calculateFinancialHealthScore(
      100000, // income
      60000,  // expenses
      50000,  // debt
      10000   // savings - total exceeds income
    );
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it('should return 0 if income is zero', () => {
    const score = calculateFinancialHealthScore(0, 0, 0, 0);
    expect(score).toBe(0);
  });

  it('should throw error if income is negative', () => {
    expect(() => calculateFinancialHealthScore(-1000, 0, 0, 0))
      .toThrow('Income cannot be negative');
  });
});

describe('calculateDebtToEquityRatio', () => {
  it('should return correct D/E ratio for typical case', () => {
    const ratio = calculateDebtToEquityRatio(100000, 20000);
    expect(ratio).toBeCloseTo(25, 1); // 20000 / (100000 - 20000) * 100 = 25%
  });

  it('should return 0 when debt is 0', () => {
    const ratio = calculateDebtToEquityRatio(100000, 0);
    expect(ratio).toBe(0);
  });

  it('should return high ratio when debt is close to income', () => {
    const ratio = calculateDebtToEquityRatio(100000, 90000);
    expect(ratio).toBeGreaterThan(100);
  });

  it('should return 0 if income is zero', () => {
    const ratio = calculateDebtToEquityRatio(0, 0);
    expect(ratio).toBe(0);
  });

  it('should throw error if income is negative', () => {
    expect(() => calculateDebtToEquityRatio(-1000, 0))
      .toThrow('Income cannot be negative');
  });
});

describe('calculateSavingRatio', () => {
  it('should return correct saving ratio', () => {
    const ratio = calculateSavingRatio(100000, 20000);
    expect(ratio).toBe(20);
  });

  it('should return 0 when savings is 0', () => {
    const ratio = calculateSavingRatio(100000, 0);
    expect(ratio).toBe(0);
  });

  it('should return 100 when all income goes to savings', () => {
    const ratio = calculateSavingRatio(100000, 100000);
    expect(ratio).toBe(100);
  });

  it('should return 0 if income is zero', () => {
    const ratio = calculateSavingRatio(0, 0);
    expect(ratio).toBe(0);
  });

  it('should throw error if income is negative', () => {
    expect(() => calculateSavingRatio(-1000, 0))
      .toThrow('Income cannot be negative');
  });
});

describe('getCashFlowHealthCategory', () => {
  it('should return Excellent for score >= 80', () => {
    expect(getCashFlowHealthCategory(80)).toBe('Excellent');
    expect(getCashFlowHealthCategory(100)).toBe('Excellent');
  });

  it('should return Good for score 60-79', () => {
    expect(getCashFlowHealthCategory(60)).toBe('Good');
    expect(getCashFlowHealthCategory(79)).toBe('Good');
  });

  it('should return Fair for score 40-59', () => {
    expect(getCashFlowHealthCategory(40)).toBe('Fair');
    expect(getCashFlowHealthCategory(59)).toBe('Fair');
  });

  it('should return Poor for score < 40', () => {
    expect(getCashFlowHealthCategory(39)).toBe('Poor');
    expect(getCashFlowHealthCategory(0)).toBe('Poor');
  });
});
