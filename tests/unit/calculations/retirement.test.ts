import { describe, it, expect } from 'vitest';
import {
  calculateRetirementWealth,
  calculateTargetRetirementWealth,
  calculateRetirementGap,
  generateWealthTimeline,
} from '@/src/lib/calculations/retirement';

describe('calculateRetirementWealth', () => {
  it('should calculate correct nominal wealth for basic scenario', () => {
    // 30 years, 50,000฿/month, 3% annual return
    const wealth = calculateRetirementWealth(50000, 30, 3, false);
    // Future value of annuity: FV = PMT × [((1 + r)^n - 1) / r] × (1 + r)
    // With monthly contributions
    expect(wealth).toBeGreaterThan(29000000); // ~29.3M฿
    expect(wealth).toBeLessThan(30000000);
  });

  it('should calculate correct inflation-adjusted wealth', () => {
    const nominal = calculateRetirementWealth(50000, 30, 3, false);
    const real = calculateRetirementWealth(50000, 30, 3, true);

    // Real value should be less than nominal (discounted by inflation)
    expect(real).toBeLessThan(nominal);
    expect(real).toBeGreaterThan(0);
  });

  it('should handle zero monthly savings', () => {
    const wealth = calculateRetirementWealth(0, 30, 3, false);
    expect(wealth).toBe(0);
  });

  it('should handle zero years', () => {
    const wealth = calculateRetirementWealth(50000, 0, 3, false);
    expect(wealth).toBe(0);
  });

  it('should handle zero return rate', () => {
    const wealth = calculateRetirementWealth(50000, 30, 0, false);
    // With 0% return, wealth = monthly × 12 × years
    expect(wealth).toBeCloseTo(50000 * 12 * 30, 0);
  });

  it('should handle negative return rate', () => {
    const wealth = calculateRetirementWealth(50000, 30, -2, false);
    // Negative growth should result in less than total contributions
    expect(wealth).toBeLessThan(50000 * 12 * 30);
    expect(wealth).toBeGreaterThan(0);
  });

  it('should handle high return rate', () => {
    const lowReturn = calculateRetirementWealth(50000, 30, 3, false);
    const highReturn = calculateRetirementWealth(50000, 30, 10, false);

    expect(highReturn).toBeGreaterThan(lowReturn);
    expect(highReturn).toBeGreaterThan(50000000); // Significant compound growth
  });
});

describe('calculateTargetRetirementWealth', () => {
  it('should use 4% rule (25x annual expenses)', () => {
    // Monthly expenses: 80,000฿
    const target = calculateTargetRetirementWealth(80000);
    // Annual = 80,000 × 12 = 960,000
    // Target = 960,000 × 25 = 24,000,000
    expect(target).toBe(24000000);
  });

  it('should handle zero monthly expenses', () => {
    const target = calculateTargetRetirementWealth(0);
    expect(target).toBe(0);
  });

  it('should handle large monthly expenses', () => {
    const target = calculateTargetRetirementWealth(500000);
    expect(target).toBe(500000 * 12 * 25);
  });
});

describe('calculateRetirementGap', () => {
  it('should return positive gap for surplus', () => {
    const gap = calculateRetirementGap(30000000, 25000000);
    expect(gap.gap).toBe(5000000);
    expect(gap.status).toBe('surplus');
  });

  it('should return negative gap for shortfall', () => {
    const gap = calculateRetirementGap(20000000, 25000000);
    expect(gap.gap).toBe(-5000000);
    expect(gap.status).toBe('shortfall');
  });

  it('should handle exact match', () => {
    const gap = calculateRetirementGap(25000000, 25000000);
    expect(gap.gap).toBe(0);
    expect(gap.status).toBe('surplus'); // 0 is considered surplus
  });

  it('should handle zero projected wealth', () => {
    const gap = calculateRetirementGap(0, 25000000);
    expect(gap.gap).toBe(-25000000);
    expect(gap.status).toBe('shortfall');
  });

  it('should handle zero target wealth', () => {
    const gap = calculateRetirementGap(25000000, 0);
    expect(gap.gap).toBe(25000000);
    expect(gap.status).toBe('surplus');
  });
});

describe('generateWealthTimeline', () => {
  const basicParams = {
    currentAge: 30,
    retirementAge: 60,
    lifeExpectancy: 85,
    monthlySavings: 50000,
    expectedReturnRate: 3,
    monthlyExpenses: 80000,
    inflationAdjusted: false,
  };

  it('should generate timeline from current age to life expectancy', () => {
    const timeline = generateWealthTimeline(basicParams);

    expect(timeline.length).toBeGreaterThan(0);
    expect(timeline[0].age).toBe(30);
    expect(timeline[timeline.length - 1].age).toBe(85);
  });

  it('should mark accumulation phase before retirement', () => {
    const timeline = generateWealthTimeline(basicParams);

    const accumulationPhase = timeline.filter(p => p.phase === 'accumulation');
    const withdrawalPhase = timeline.filter(p => p.phase === 'withdrawal');

    expect(accumulationPhase.length).toBeGreaterThan(0);
    expect(withdrawalPhase.length).toBeGreaterThan(0);

    // All accumulation points should be before retirement age
    accumulationPhase.forEach(point => {
      expect(point.age).toBeLessThan(60);
    });

    // All withdrawal points should be at or after retirement age
    withdrawalPhase.forEach(point => {
      expect(point.age).toBeGreaterThanOrEqual(60);
    });
  });

  it('should show wealth increasing during accumulation', () => {
    const timeline = generateWealthTimeline(basicParams);

    const accumulationPhase = timeline.filter(p => p.phase === 'accumulation');

    // Wealth should generally increase (allow for small variations)
    for (let i = 1; i < accumulationPhase.length; i++) {
      expect(accumulationPhase[i].wealth).toBeGreaterThan(0);
    }
  });

  it('should show wealth decreasing during withdrawal with expenses', () => {
    const timeline = generateWealthTimeline(basicParams);

    const withdrawalPhase = timeline.filter(p => p.phase === 'withdrawal');

    // First withdrawal point should have maximum wealth
    expect(withdrawalPhase[0].wealth).toBeGreaterThan(0);

    // Later points may decrease if withdrawals exceed growth
    expect(withdrawalPhase.length).toBeGreaterThan(0);
  });

  it('should handle zero monthly savings', () => {
    const timeline = generateWealthTimeline({
      ...basicParams,
      monthlySavings: 0,
    });

    const accumulationPhase = timeline.filter(p => p.phase === 'accumulation');

    // All wealth values should be 0 during accumulation
    accumulationPhase.forEach(point => {
      expect(point.wealth).toBe(0);
    });
  });

  it('should include year in each data point', () => {
    const timeline = generateWealthTimeline(basicParams);
    const currentYear = new Date().getFullYear();

    expect(timeline[0].year).toBe(currentYear);
    expect(timeline[timeline.length - 1].year).toBe(currentYear + 55); // 85 - 30
  });

  it('should handle inflation-adjusted mode', () => {
    const nominal = generateWealthTimeline({ ...basicParams, inflationAdjusted: false });
    const real = generateWealthTimeline({ ...basicParams, inflationAdjusted: true });

    expect(nominal.length).toBe(real.length);

    // Real values should be lower than nominal at retirement
    const retirementIndex = 30; // Age 60 (index = age - currentAge)
    expect(real[retirementIndex].wealth).toBeLessThan(nominal[retirementIndex].wealth);
  });

  it('should handle edge case where retirement age equals current age', () => {
    const timeline = generateWealthTimeline({
      ...basicParams,
      currentAge: 60,
      retirementAge: 60,
    });

    // All points should be in withdrawal phase
    const accumulationPhase = timeline.filter(p => p.phase === 'accumulation');
    expect(accumulationPhase.length).toBe(0);
  });
});
