import type { WealthDataPoint } from '@/lib/types/retirement';

// T079: Implement calculateRetirementWealth function with nominal and inflation-adjusted modes
/**
 * Calculate retirement wealth using compound interest formula
 * @param monthlyContribution - Monthly savings amount
 * @param years - Number of years until retirement
 * @param annualReturnRate - Expected annual return rate (percentage)
 * @param inflationAdjusted - Whether to adjust for inflation (2.5% default)
 * @returns Total wealth at retirement
 */
export function calculateRetirementWealth(
  monthlyContribution: number,
  years: number,
  annualReturnRate: number,
  inflationAdjusted: boolean = false
): number {
  if (monthlyContribution === 0 || years === 0) {
    return 0;
  }

  // Handle zero return rate case (simple sum)
  if (annualReturnRate === 0) {
    return monthlyContribution * 12 * years;
  }

  const monthlyRate = annualReturnRate / 12 / 100;
  const months = years * 12;

  // Future value of annuity formula: FV = PMT × [((1 + r)^n - 1) / r] × (1 + r)
  const futureValue =
    monthlyContribution *
    ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
    (1 + monthlyRate);

  if (inflationAdjusted) {
    const DEFAULT_INFLATION_RATE = 0.025; // 2.5%
    const realValue = futureValue / Math.pow(1 + DEFAULT_INFLATION_RATE, years);
    return Math.max(0, realValue);
  }

  return Math.max(0, futureValue);
}

// T080: Implement calculateTargetRetirementWealth function
/**
 * Calculate target retirement wealth using 4% safe withdrawal rule
 * @param monthlyExpenses - Expected monthly expenses in retirement
 * @returns Required retirement corpus
 */
export function calculateTargetRetirementWealth(monthlyExpenses: number): number {
  const annualExpenses = monthlyExpenses * 12;
  // 4% rule: multiply annual expenses by 25
  return annualExpenses * 25;
}

// T081: Implement calculateRetirementGap function
/**
 * Calculate retirement gap (surplus or shortfall)
 * @param projectedWealth - Projected wealth at retirement
 * @param targetWealth - Target wealth needed
 * @returns Gap analysis with status
 */
export function calculateRetirementGap(
  projectedWealth: number,
  targetWealth: number
): { gap: number; status: 'surplus' | 'shortfall' } {
  const gap = projectedWealth - targetWealth;

  return {
    gap,
    status: gap >= 0 ? 'surplus' : 'shortfall',
  };
}

// T082: Implement generateWealthTimeline function
/**
 * Generate wealth accumulation timeline from current age to life expectancy
 * @param params - Retirement planning parameters
 * @returns Array of wealth data points for each year
 */
export function generateWealthTimeline(params: {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  monthlySavings: number;
  expectedReturnRate: number;
  monthlyExpenses: number;
  inflationAdjusted: boolean;
}): WealthDataPoint[] {
  const {
    currentAge,
    retirementAge,
    lifeExpectancy,
    monthlySavings,
    expectedReturnRate,
    monthlyExpenses,
    inflationAdjusted,
  } = params;

  const timeline: WealthDataPoint[] = [];
  const currentYear = new Date().getFullYear();
  const monthlyRate = expectedReturnRate / 12 / 100;
  const DEFAULT_INFLATION_RATE = 0.025; // 2.5%

  let currentWealth = 0;

  // Accumulation phase: current age to retirement age
  for (let age = currentAge; age < retirementAge; age++) {
    const yearsElapsed = age - currentAge;
    const monthsElapsed = yearsElapsed * 12;

    if (monthlySavings > 0 && expectedReturnRate !== 0) {
      // Calculate wealth using future value of annuity
      currentWealth =
        monthlySavings *
        ((Math.pow(1 + monthlyRate, monthsElapsed + 12) - 1) / monthlyRate) *
        (1 + monthlyRate);
    } else if (monthlySavings > 0) {
      // Simple sum if no return
      currentWealth = monthlySavings * (monthsElapsed + 12);
    }

    let displayWealth = currentWealth;
    if (inflationAdjusted) {
      displayWealth = currentWealth / Math.pow(1 + DEFAULT_INFLATION_RATE, yearsElapsed);
    }

    timeline.push({
      age,
      year: currentYear + yearsElapsed,
      wealth: Math.max(0, displayWealth),
      phase: 'accumulation',
    });
  }

  // Calculate peak wealth at retirement
  const yearsToRetirement = retirementAge - currentAge;
  const peakWealth = calculateRetirementWealth(
    monthlySavings,
    yearsToRetirement,
    expectedReturnRate,
    inflationAdjusted
  );

  // Withdrawal phase: retirement age to life expectancy
  for (let age = retirementAge; age <= lifeExpectancy; age++) {
    const yearsInRetirement = age - retirementAge;
    const yearsSinceStart = age - currentAge;

    // Calculate wealth with withdrawals and continued growth
    // Simplified model: subtract annual expenses, apply growth
    let retirementWealth = peakWealth;

    for (let year = 0; year < yearsInRetirement; year++) {
      // Withdraw annual expenses at the beginning of the year
      retirementWealth -= monthlyExpenses * 12;

      // Apply growth for the year
      if (expectedReturnRate !== 0) {
        retirementWealth = retirementWealth * (1 + expectedReturnRate / 100);
      }
    }

    let displayWealth = retirementWealth;
    if (inflationAdjusted) {
      displayWealth = retirementWealth / Math.pow(1 + DEFAULT_INFLATION_RATE, yearsInRetirement);
    }

    timeline.push({
      age,
      year: currentYear + yearsSinceStart,
      wealth: Math.max(0, displayWealth),
      phase: 'withdrawal',
    });
  }

  return timeline;
}

/**
 * Calculate derived metrics for retirement projection
 */
export function calculateRetirementMetrics(params: {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  monthlySavings: number;
  expectedReturnRate: number;
  monthlyExpenses: number;
  inflationAdjusted: boolean;
  stocks: number;
  funds: number;
  cash: number;
}) {
  const {
    currentAge,
    retirementAge,
    lifeExpectancy,
    monthlySavings,
    expectedReturnRate,
    monthlyExpenses,
    inflationAdjusted,
    stocks,
    funds,
    cash,
  } = params;

  const yearsToRetirement = retirementAge - currentAge;
  const retirementYears = lifeExpectancy - retirementAge;
  const totalInvested = monthlySavings * 12 * yearsToRetirement;

  const projectedWealth = calculateRetirementWealth(
    monthlySavings,
    yearsToRetirement,
    expectedReturnRate,
    inflationAdjusted
  );

  const targetWealth = calculateTargetRetirementWealth(monthlyExpenses);

  const { gap, status } = calculateRetirementGap(projectedWealth, targetWealth);

  const totalAllocated = stocks + funds + cash;
  const stockPercentage = totalAllocated > 0 ? (stocks / totalAllocated) * 100 : 0;
  const fundPercentage = totalAllocated > 0 ? (funds / totalAllocated) * 100 : 0;
  const cashPercentage = totalAllocated > 0 ? (cash / totalAllocated) * 100 : 0;

  const wealthTimeline = generateWealthTimeline({
    currentAge,
    retirementAge,
    lifeExpectancy,
    monthlySavings,
    expectedReturnRate,
    monthlyExpenses,
    inflationAdjusted,
  });

  return {
    yearsToRetirement,
    retirementYears,
    totalInvested,
    projectedWealth,
    targetWealth,
    gap,
    gapStatus: status,
    stockPercentage,
    fundPercentage,
    cashPercentage,
    wealthTimeline,
  };
}
