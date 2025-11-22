// T011: Error message templates

export interface ValidationError {
  type: string;
  text: string;
  action: string;
  suggestion?: string;
}

export const ERROR_MESSAGES = {
  income: {
    required: {
      type: 'required',
      text: 'Please enter your monthly income to continue',
      action: 'Enter an amount between ฿0 and ฿10,000,000',
    },
    tooHigh: {
      type: 'tooHigh',
      text: 'Income must be below ฿10,000,000 per month',
      action: 'Please adjust your entry to a realistic monthly income',
    },
    tooLow: {
      type: 'tooLow',
      text: 'Income should be greater than ฿0',
      action: 'Enter your estimated monthly income',
    },
    notNumber: {
      type: 'notNumber',
      text: 'Income must be a number',
      action: 'Enter digits only, without currency symbols or commas',
    },
  },
  allocation: {
    notHundred: {
      type: 'notHundred',
      text: 'Allocations must total 100%',
      action: 'Currently at {current}%. Adjust sliders to reach exactly 100%',
      suggestion: 'Try {action} {highest} by {difference}%',
    },
    negative: {
      type: 'negative',
      text: 'Allocation percentages cannot be negative',
      action: 'Use the sliders or enter a positive number',
    },
  },
  age: {
    required: {
      type: 'required',
      text: 'Please enter your age',
      action: 'Enter your current age to calculate retirement needs',
    },
    tooYoung: {
      type: 'tooYoung',
      text: 'Age must be at least 18',
      action: 'Enter your current age (18 or older)',
    },
    tooOld: {
      type: 'tooOld',
      text: 'Age must be below 100',
      action: 'Please verify your age entry',
    },
    retirementBeforeCurrent: {
      type: 'retirementBeforeCurrent',
      text: 'Retirement age must be greater than current age',
      action: 'Enter a retirement age greater than {currentAge}',
    },
  },
  deduction: {
    tooHigh: {
      type: 'tooHigh',
      text: 'Deduction exceeds maximum allowed',
      action: 'Enter an amount below the maximum limit',
      suggestion: 'Refer to tax guidelines for maximum deduction amounts',
    },
    negative: {
      type: 'negative',
      text: 'Deduction amount cannot be negative',
      action: 'Enter a positive deduction amount',
    },
  },
} as const;

/**
 * Interpolate values into error message templates
 * @param template Message template with {placeholder} syntax
 * @param values Values to interpolate
 * @returns Interpolated message
 */
export function interpolateValues(
  template: string,
  values?: Record<string, string | number>
): string {
  if (!values) return template;

  return Object.entries(values).reduce(
    (result, [key, value]) => result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value)),
    template
  );
}

/**
 * T060-T090: Solution-oriented error message helpers for validation
 * These provide actionable, user-friendly error messages across the application
 */
export const errorMessages = {
  /**
   * Required field validation message
   * @param fieldName Name of the field that is required
   * @returns User-friendly error message
   */
  required: (fieldName: string): string => {
    return `Please enter ${fieldName} to continue`;
  },

  /**
   * Minimum value validation message
   * @param fieldName Name of the field
   * @param minValue Minimum allowed value
   * @returns User-friendly error message
   */
  min: (fieldName: string, minValue: number): string => {
    return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${minValue}`;
  },

  /**
   * Maximum value validation message
   * @param fieldName Name of the field
   * @param maxValue Maximum allowed value
   * @returns User-friendly error message
   */
  max: (fieldName: string, maxValue: number): string => {
    return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be ${maxValue} or less`;
  },

  /**
   * Invalid format validation message
   * @param fieldName Name of the field
   * @returns User-friendly error message
   */
  invalid: (fieldName: string): string => {
    return `Please enter a valid ${fieldName}`;
  },

  /**
   * Out of range validation message
   * @param fieldName Name of the field
   * @param minValue Minimum allowed value
   * @param maxValue Maximum allowed value
   * @returns User-friendly error message
   */
  outOfRange: (fieldName: string, minValue: number, maxValue: number): string => {
    return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be between ${minValue} and ${maxValue}`;
  },

  /**
   * Custom validation message
   * @param message Custom error message
   * @returns User-friendly error message
   */
  custom: (message: string): string => {
    return message;
  },
} as const;
