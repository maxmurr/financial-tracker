// T020: Implement localStorage fallback wrapper
import type { CashFlowProfile } from '../types/cashFlow';
import type { TaxCalculation } from '../types/tax';
import type { RetirementPlan } from '../types/retirement';

const STORAGE_KEYS = {
  CASH_FLOW: 'financial-tracker-cash-flow',
  TAX_DATA: 'financial-tracker-tax-data',
  RETIREMENT: 'financial-tracker-retirement'
} as const;

// Cash Flow operations
export function saveCashFlowToLS(data: CashFlowProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CASH_FLOW, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

export function loadCashFlowFromLS(): CashFlowProfile | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CASH_FLOW);
    if (!data) return null;

    const parsed = JSON.parse(data);
    // Convert date strings back to Date objects
    parsed.createdAt = new Date(parsed.createdAt);
    parsed.updatedAt = new Date(parsed.updatedAt);
    return parsed;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return null;
  }
}

export function deleteCashFlowFromLS(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CASH_FLOW);
  } catch (error) {
    console.error('Error deleting from localStorage:', error);
  }
}

// Tax Data operations
export function saveTaxDataToLS(data: TaxCalculation): void {
  try {
    const existing = loadTaxDataFromLS();
    const updated = existing ? [...existing, data] : [data];
    localStorage.setItem(STORAGE_KEYS.TAX_DATA, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving tax data to localStorage:', error);
  }
}

export function loadTaxDataFromLS(): TaxCalculation[] | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TAX_DATA);
    if (!data) return null;

    const parsed = JSON.parse(data);
    // Convert date strings back to Date objects
    return parsed.map((item: TaxCalculation) => ({
      ...item,
      createdAt: new Date(item.createdAt),
      updatedAt: new Date(item.updatedAt)
    }));
  } catch (error) {
    console.error('Error loading tax data from localStorage:', error);
    return null;
  }
}

export function deleteTaxDataFromLS(id: string): void {
  try {
    const existing = loadTaxDataFromLS();
    if (!existing) return;

    const filtered = existing.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.TAX_DATA, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting tax data from localStorage:', error);
  }
}

// Retirement Plan operations
export function saveRetirementPlanToLS(data: RetirementPlan): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RETIREMENT, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving retirement plan to localStorage:', error);
  }
}

export function loadRetirementPlanFromLS(): RetirementPlan | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.RETIREMENT);
    if (!data) return null;

    const parsed = JSON.parse(data);
    // Convert date strings back to Date objects
    parsed.createdAt = new Date(parsed.createdAt);
    parsed.updatedAt = new Date(parsed.updatedAt);
    return parsed;
  } catch (error) {
    console.error('Error loading retirement plan from localStorage:', error);
    return null;
  }
}

export function deleteRetirementPlanFromLS(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.RETIREMENT);
  } catch (error) {
    console.error('Error deleting retirement plan from localStorage:', error);
  }
}

// Utility functions
export function clearAllDataFromLS(): void {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing all data from localStorage:', error);
  }
}

export function exportAllDataFromLS(): string {
  try {
    const data = {
      version: 1,
      timestamp: new Date().toISOString(),
      cashFlow: loadCashFlowFromLS(),
      taxData: loadTaxDataFromLS(),
      retirement: loadRetirementPlanFromLS()
    };

    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Error exporting data from localStorage:', error);
    throw error;
  }
}

export function importAllDataToLS(jsonString: string): void {
  try {
    const data = JSON.parse(jsonString);

    if (data.cashFlow) {
      saveCashFlowToLS(data.cashFlow);
    }
    if (data.taxData && Array.isArray(data.taxData)) {
      localStorage.setItem(STORAGE_KEYS.TAX_DATA, JSON.stringify(data.taxData));
    }
    if (data.retirement) {
      saveRetirementPlanToLS(data.retirement);
    }
  } catch (error) {
    console.error('Error importing data to localStorage:', error);
    throw error;
  }
}
