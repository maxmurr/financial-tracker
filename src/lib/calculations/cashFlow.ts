// T032-T035: Cash Flow calculation functions
import type { CashFlowProfile, CashFlowMetrics } from '../types/cashFlow';

/**
 * T032: Calculate Financial Health Score (0-100)
 *
 * Algorithm based on weighted scoring:
 * - Savings component (max 50 points): Rewards >= 20% savings ratio
 * - Debt component (max 30 points): Penalizes debt > 10% of income
 * - Liquidity component (max 20 points): Rewards having >= 10% cash buffer
 */
export function calculateFinancialHealthScore(
  income: number,
  expenses: number,
  debt: number,
  savings: number
): number {
  // If income is 0, return 0 score (no income means no financial health to measure)
  if (income === 0) {
    return 0;
  }

  // Negative income is not allowed
  if (income < 0) {
    throw new Error('Income cannot be negative');
  }

  const savingsRatio = (savings / income) * 100;
  const debtRatio = (debt / income) * 100;
  const remainingCash = income - expenses - debt - savings;
  const liquidityRatio = (remainingCash / income) * 100;

  let score = 0;

  // Savings component (max 50 points)
  if (savingsRatio >= 20) {
    score += 50;
  } else {
    score += (savingsRatio / 20) * 50;
  }

  // Debt component (max 30 points)
  if (debtRatio <= 10) {
    score += 30;
  } else if (debtRatio <= 30) {
    score += 30 - ((debtRatio - 10) / 20) * 30;
  } else {
    score += 0; // High debt, no points
  }

  // Liquidity component (max 20 points)
  if (liquidityRatio >= 10) {
    score += 20;
  } else if (liquidityRatio >= 0) {
    score += (liquidityRatio / 10) * 20;
  } else {
    // Penalty for negative cash (overspending)
    score -= Math.abs(liquidityRatio);
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * T033: Calculate Debt-to-Equity Ratio
 * Formula: (Debt / (Income - Debt)) * 100
 */
export function calculateDebtToEquityRatio(
  income: number,
  debt: number
): number {
  // If income is 0, return 0 (no income means no equity to measure against)
  if (income === 0) {
    return 0;
  }

  if (income < 0) {
    throw new Error('Income cannot be negative');
  }

  if (debt === 0) {
    return 0;
  }

  const equity = income - debt;
  if (equity <= 0) {
    // Debt exceeds income, return very high ratio
    return (debt / Math.abs(equity)) * 100;
  }

  return (debt / equity) * 100;
}

/**
 * T034: Calculate Saving Ratio
 * Formula: (Savings / Income) * 100
 */
export function calculateSavingRatio(
  income: number,
  savings: number
): number {
  // If income is 0, return 0 (no income means no savings ratio to measure)
  if (income === 0) {
    return 0;
  }

  if (income < 0) {
    throw new Error('Income cannot be negative');
  }

  return (savings / income) * 100;
}

/**
 * T035: Get Cash Flow Health Category based on score
 * - Excellent: 80-100
 * - Good: 60-79
 * - Fair: 40-59
 * - Poor: <40
 */
export function getCashFlowHealthCategory(
  score: number
): 'Excellent' | 'Good' | 'Fair' | 'Poor' {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Poor';
}

/**
 * Helper function to calculate all metrics at once
 * (not part of original tasks, but useful for components)
 */
export function calculateCashFlowMetrics(
  profile: CashFlowProfile
): CashFlowMetrics {
  const { monthlyIncome, expenses, debt, investments } = profile;

  const remainingCash = monthlyIncome - expenses - debt - investments;
  const financialHealthScore = calculateFinancialHealthScore(
    monthlyIncome,
    expenses,
    debt,
    investments
  );
  const debtToEquityRatio = calculateDebtToEquityRatio(monthlyIncome, debt);
  const savingRatio = calculateSavingRatio(monthlyIncome, investments);
  const healthCategory = getCashFlowHealthCategory(financialHealthScore);

  return {
    ...profile,
    remainingCash,
    financialHealthScore,
    debtToEquityRatio,
    savingRatio,
    healthCategory
  };
}
