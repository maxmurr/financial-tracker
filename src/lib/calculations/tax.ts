import { TAX_BRACKETS, TAX_LIMITS } from '../constants/thaiTax';
import type { TaxBracketDetail, DeductionResult, TaxTip, TaxResult } from '../types/tax';

// T055: Implement calculateThaiTax function with progressive brackets
export function calculateThaiTax(netTaxableIncome: number): {
  taxLiability: number;
  marginalRate: number;
  effectiveRate: number;
  bracketBreakdown: TaxBracketDetail[];
} {
  if (netTaxableIncome < 0) {
    throw new Error('Net taxable income cannot be negative');
  }

  if (netTaxableIncome === 0) {
    return {
      taxLiability: 0,
      marginalRate: 0,
      effectiveRate: 0,
      bracketBreakdown: [],
    };
  }

  let totalTax = 0;
  let marginalRate = 0;
  const bracketBreakdown: TaxBracketDetail[] = [];

  for (let i = 0; i < TAX_BRACKETS.length; i++) {
    const bracket = TAX_BRACKETS[i];

    // Skip if income doesn't reach this bracket
    if (netTaxableIncome < bracket.min) {
      break;
    }

    // Calculate taxable amount in this bracket
    // The amount is from bracket.min to the lesser of income or bracket.max
    const lowerBound = bracket.min;
    const upperBound = Math.min(netTaxableIncome, bracket.max);

    // For the first bracket (0-150,000), taxable is 150,000 - 0 = 150,000
    // For the second bracket (150,001-300,000) with income 150,001:
    //   taxable = 150,001 - 150,001 = 0? No!
    // We need: Math.min(150,001, 300,000) - 150,000 = 1
    const taxableInThisBracket = upperBound - (i === 0 ? lowerBound : (TAX_BRACKETS[i - 1].max));

    if (taxableInThisBracket > 0) {
      const taxFromThisBracket = taxableInThisBracket * bracket.rate;
      totalTax += taxFromThisBracket;
      marginalRate = bracket.rate * 100; // Convert to percentage

      bracketBreakdown.push({
        bracket: i,
        min: bracket.min,
        max: bracket.max,
        rate: bracket.rate * 100, // Store as percentage
        taxableInThisBracket,
        taxFromThisBracket,
      });
    }

    // Stop if we've processed all income
    if (netTaxableIncome <= bracket.max) {
      break;
    }
  }

  const effectiveRate = (totalTax / netTaxableIncome) * 100;

  return {
    taxLiability: Math.round(totalTax * 100) / 100, // Round to 2 decimal places
    marginalRate,
    effectiveRate,
    bracketBreakdown,
  };
}

// T056: Implement calculateTotalDeductions function with all limits
export function calculateTotalDeductions(input: {
  personalDeduction: number;
  spouseCount: 0 | 1;
  childCount: number;
  lifeInsurance: number;
  healthInsurance: number;
  providentFund: number;
  rmf: number;
  ssf: number;
  socialSecurity: number;
  elderlyCare: number;
  mortgageInterest: number;
  donations: number;
  annualIncome: number;
}): DeductionResult {
  const warnings: DeductionResult['warnings'] = [];

  // 1. Personal deduction (fixed)
  const personal = input.personalDeduction;

  // 2. Spouse deduction
  const spouse = input.spouseCount * TAX_LIMITS.spouseAllowance;

  // 3. Child deduction (capped at 500,000)
  const childRaw = input.childCount * TAX_LIMITS.childAllowance;
  const child = Math.min(childRaw, TAX_LIMITS.childAllowanceMax);
  if (childRaw > TAX_LIMITS.childAllowanceMax) {
    warnings.push({
      field: 'childCount',
      limit: TAX_LIMITS.childAllowanceMax,
      input: childRaw,
      message: `ค่าลดหย่อนบุตรเกิน ${TAX_LIMITS.childAllowanceMax.toLocaleString()}฿`,
    });
  }

  // 4. Life insurance (capped at 100,000)
  const lifeInsuranceCapped = Math.min(input.lifeInsurance, TAX_LIMITS.lifeInsurance);
  if (input.lifeInsurance > TAX_LIMITS.lifeInsurance) {
    warnings.push({
      field: 'lifeInsurance',
      limit: TAX_LIMITS.lifeInsurance,
      input: input.lifeInsurance,
      message: `ประกันชีวิตเกิน ${TAX_LIMITS.lifeInsurance.toLocaleString()}฿`,
    });
  }

  // 5. Health insurance (no limit)
  const healthInsurance = input.healthInsurance;

  // 6. Insurance total
  const insurance = lifeInsuranceCapped + healthInsurance;

  // 7. Funds (Provident + RMF + SSF, combined max 500,000)
  const fundsRaw = input.providentFund + input.rmf + input.ssf;
  const funds = Math.min(fundsRaw, TAX_LIMITS.providentFund);
  if (fundsRaw > TAX_LIMITS.providentFund) {
    warnings.push({
      field: 'funds',
      limit: TAX_LIMITS.providentFund,
      input: fundsRaw,
      message: `รวมกองทุนเกิน ${TAX_LIMITS.providentFund.toLocaleString()}฿`,
    });
  }

  // 8. Social security (no limit)
  const socialSecurity = input.socialSecurity;

  // 9. Elderly care (capped at 200,000)
  const elderly = Math.min(input.elderlyCare, TAX_LIMITS.elderCare);
  if (input.elderlyCare > TAX_LIMITS.elderCare) {
    warnings.push({
      field: 'elderlyCare',
      limit: TAX_LIMITS.elderCare,
      input: input.elderlyCare,
      message: `ค่าดูแลผู้สูงอายุเกิน ${TAX_LIMITS.elderCare.toLocaleString()}฿`,
    });
  }

  // 10. Mortgage interest (capped at 100,000)
  const mortgage = Math.min(input.mortgageInterest, TAX_LIMITS.mortgageInterest);
  if (input.mortgageInterest > TAX_LIMITS.mortgageInterest) {
    warnings.push({
      field: 'mortgageInterest',
      limit: TAX_LIMITS.mortgageInterest,
      input: input.mortgageInterest,
      message: `ดอกเบี้ยที่อยู่อาศัยเกิน ${TAX_LIMITS.mortgageInterest.toLocaleString()}฿`,
    });
  }

  // 11. Calculate net income before donation
  const deductionsBeforeDonation =
    personal + spouse + child + insurance + funds + socialSecurity + elderly + mortgage;
  const netIncomeBeforeDonation = input.annualIncome - deductionsBeforeDonation;

  // 12. Donations (capped at 10% of net income)
  const donationLimit = netIncomeBeforeDonation * TAX_LIMITS.donationPercentage;
  const donation = Math.min(input.donations, donationLimit);
  if (input.donations > donationLimit) {
    warnings.push({
      field: 'donations',
      limit: donationLimit,
      input: input.donations,
      message: `เงินบริจาคเกิน 10% ของรายได้สุทธิ (${donationLimit.toLocaleString()}฿)`,
    });
  }

  // 13. Total deductions
  const total = deductionsBeforeDonation + donation;

  return {
    personal,
    spouse,
    child,
    insurance,
    funds,
    elderly,
    mortgage,
    donation,
    total,
    warnings,
  };
}

// T057: Implement generateTaxOptimizationTips function
export function generateTaxOptimizationTips(currentTax: TaxResult): TaxTip[] {
  const tips: TaxTip[] = [];
  const marginalRate = currentTax.marginalRate / 100; // Convert from percentage

  // 1. Check provident fund + RMF + SSF (combined limit 500,000)
  const currentFunds = currentTax.totalFundDeduction;
  const fundRoomRemaining = TAX_LIMITS.providentFund - currentFunds;
  if (fundRoomRemaining > 0) {
    const potentialSaving = fundRoomRemaining * marginalRate;
    tips.push({
      category: 'กองทุนสำรองเลี้ยงชีพ/RMF/SSF',
      suggestion: `เพิ่มกองทุน ${fundRoomRemaining.toLocaleString()}฿ เพื่อลดภาษี ${potentialSaving.toLocaleString()}฿`,
      potentialSaving: Math.round(potentialSaving),
      requiredContribution: fundRoomRemaining,
      priority: potentialSaving > 50000 ? 'high' : potentialSaving > 20000 ? 'medium' : 'low',
    });
  }

  // 2. Check life insurance (limit 100,000)
  const currentLifeInsurance = Math.min(currentTax.lifeInsurance, TAX_LIMITS.lifeInsurance);
  const lifeInsuranceRoomRemaining = TAX_LIMITS.lifeInsurance - currentLifeInsurance;
  if (lifeInsuranceRoomRemaining > 0) {
    const potentialSaving = lifeInsuranceRoomRemaining * marginalRate;
    tips.push({
      category: 'ประกันชีวิต',
      suggestion: `ซื้อประกันชีวิตเพิ่ม ${lifeInsuranceRoomRemaining.toLocaleString()}฿ เพื่อลดภาษี ${potentialSaving.toLocaleString()}฿`,
      potentialSaving: Math.round(potentialSaving),
      requiredContribution: lifeInsuranceRoomRemaining,
      priority: potentialSaving > 10000 ? 'medium' : 'low',
    });
  }

  // 3. Check elderly care (limit 200,000)
  const currentElderlyCare = Math.min(currentTax.elderlyCare, TAX_LIMITS.elderCare);
  const elderlyCareRoomRemaining = TAX_LIMITS.elderCare - currentElderlyCare;
  if (elderlyCareRoomRemaining > 0 && currentTax.spouseCount === 1) {
    // Only suggest if married (common scenario)
    const potentialSaving = elderlyCareRoomRemaining * marginalRate;
    tips.push({
      category: 'ค่าดูแลผู้สูงอายุ',
      suggestion: `เพิ่มค่าดูแลผู้สูงอายุ ${elderlyCareRoomRemaining.toLocaleString()}฿ เพื่อลดภาษี ${potentialSaving.toLocaleString()}฿`,
      potentialSaving: Math.round(potentialSaving),
      requiredContribution: elderlyCareRoomRemaining,
      priority: potentialSaving > 20000 ? 'medium' : 'low',
    });
  }

  // 4. Check mortgage interest (limit 100,000)
  const currentMortgage = Math.min(currentTax.mortgageInterest, TAX_LIMITS.mortgageInterest);
  const mortgageRoomRemaining = TAX_LIMITS.mortgageInterest - currentMortgage;
  if (mortgageRoomRemaining > 0 && currentMortgage > 0) {
    // Only suggest if user already has mortgage
    const potentialSaving = mortgageRoomRemaining * marginalRate;
    tips.push({
      category: 'ดอกเบี้ยที่อยู่อาศัย',
      suggestion: `ตรวจสอบดอกเบี้ยที่อยู่อาศัยเพิ่มเติม สูงสุด ${mortgageRoomRemaining.toLocaleString()}฿ เพื่อลดภาษี ${potentialSaving.toLocaleString()}฿`,
      potentialSaving: Math.round(potentialSaving),
      requiredContribution: mortgageRoomRemaining,
      priority: 'low',
    });
  }

  // 5. Check donations (10% of net income)
  const netIncome = currentTax.annualIncome - currentTax.totalDeductions + currentTax.donationDeduction;
  const donationLimit = netIncome * TAX_LIMITS.donationPercentage;
  const donationRoomRemaining = donationLimit - currentTax.donationDeduction;
  if (donationRoomRemaining > 5000) {
    // Suggest if room > 5K
    const potentialSaving = donationRoomRemaining * marginalRate;
    tips.push({
      category: 'เงินบริจาค',
      suggestion: `บริจาคเพิ่ม ${donationRoomRemaining.toLocaleString()}฿ เพื่อลดภาษี ${potentialSaving.toLocaleString()}฿`,
      potentialSaving: Math.round(potentialSaving),
      requiredContribution: donationRoomRemaining,
      priority: 'low',
    });
  }

  // Sort by potential saving (descending)
  tips.sort((a, b) => b.potentialSaving - a.potentialSaving);

  return tips;
}
