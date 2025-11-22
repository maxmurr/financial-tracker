// T019: Setup IndexedDB with Dexie.js
import Dexie, { Table } from 'dexie';
import type { CashFlowProfile } from '../types/cashFlow';
import type { TaxCalculation } from '../types/tax';
import type { RetirementPlan } from '../types/retirement';

export class FinancialTrackerDB extends Dexie {
  cashFlow!: Table<CashFlowProfile, string>;
  taxData!: Table<TaxCalculation, string>;
  retirement!: Table<RetirementPlan, string>;

  constructor() {
    super('financial-tracker-db');
    this.version(1).stores({
      cashFlow: '&id, userId, updatedAt',
      taxData: '&id, userId, year, updatedAt',
      retirement: '&id, userId, updatedAt'
    });

    // Version 2: Add monthlyExpenses field to retirement plans
    this.version(2).stores({
      cashFlow: '&id, userId, updatedAt',
      taxData: '&id, userId, year, updatedAt',
      retirement: '&id, userId, updatedAt'
    }).upgrade(tx => {
      // Migrate existing retirement plans to include monthlyExpenses with default value
      return tx.table('retirement').toCollection().modify((plan: any) => {
        if (!plan.monthlyExpenses) {
          plan.monthlyExpenses = 80000; // Set default value
        }
      });
    });
  }
}

export const db = new FinancialTrackerDB();

// Cash Flow CRUD operations
export async function saveCashFlow(data: CashFlowProfile): Promise<void> {
  try {
    await db.cashFlow.put(data);
  } catch (error) {
    console.error('[IndexedDB] Error saving cash flow:', error);
    throw error;
  }
}

export async function loadCashFlow(userId: string = 'default'): Promise<CashFlowProfile | undefined> {
  try {
    const profiles = await db.cashFlow.where('userId').equals(userId).toArray();
    if (profiles.length > 0) {
      console.log('[IndexedDB] Loaded data on mount:', profiles[0]);
    } else {
      console.log('[IndexedDB] No saved data found');
    }
    return profiles.length > 0 ? profiles[0] : undefined;
  } catch (error) {
    console.error('[IndexedDB] Error loading cash flow:', error);
    return undefined;
  }
}

export async function deleteCashFlow(id: string): Promise<void> {
  try {
    await db.cashFlow.delete(id);
  } catch (error) {
    console.error('Error deleting cash flow:', error);
    throw error;
  }
}

// Tax Data CRUD operations
export async function saveTaxData(data: TaxCalculation): Promise<void> {
  try {
    await db.taxData.put(data);
  } catch (error) {
    console.error('Error saving tax data:', error);
    throw error;
  }
}

export async function loadTaxData(userId: string = 'default', year?: number): Promise<TaxCalculation | undefined> {
  try {
    let query = db.taxData.where('userId').equals(userId);
    if (year) {
      const data = await query.toArray();
      return data.find(d => d.year === year);
    }
    const profiles = await query.toArray();
    return profiles.length > 0 ? profiles[0] : undefined;
  } catch (error) {
    console.error('Error loading tax data:', error);
    return undefined;
  }
}

export async function deleteTaxData(id: string): Promise<void> {
  try {
    await db.taxData.delete(id);
  } catch (error) {
    console.error('Error deleting tax data:', error);
    throw error;
  }
}

// Retirement Plan CRUD operations
export async function saveRetirementPlan(data: RetirementPlan): Promise<void> {
  try {
    await db.retirement.put(data);
  } catch (error) {
    console.error('Error saving retirement plan:', error);
    throw error;
  }
}

export async function loadRetirementPlan(userId: string = 'default'): Promise<RetirementPlan | undefined> {
  try {
    const plans = await db.retirement.where('userId').equals(userId).toArray();
    return plans.length > 0 ? plans[0] : undefined;
  } catch (error) {
    console.error('Error loading retirement plan:', error);
    return undefined;
  }
}

export async function deleteRetirementPlan(id: string): Promise<void> {
  try {
    await db.retirement.delete(id);
  } catch (error) {
    console.error('Error deleting retirement plan:', error);
    throw error;
  }
}

// Utility functions (from Phase 6 tasks, but implementing now for completeness)
export async function exportAllData(): Promise<string> {
  try {
    const cashFlow = await db.cashFlow.toArray();
    const taxData = await db.taxData.toArray();
    const retirement = await db.retirement.toArray();

    const data = {
      version: 1,
      timestamp: new Date().toISOString(),
      cashFlow,
      taxData,
      retirement
    };

    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Error exporting data:', error);
    throw error;
  }
}

export async function importAllData(jsonString: string): Promise<void> {
  try {
    const data = JSON.parse(jsonString);

    if (data.cashFlow) {
      await db.cashFlow.bulkPut(data.cashFlow);
    }
    if (data.taxData) {
      await db.taxData.bulkPut(data.taxData);
    }
    if (data.retirement) {
      await db.retirement.bulkPut(data.retirement);
    }
  } catch (error) {
    console.error('Error importing data:', error);
    throw error;
  }
}

export async function clearAllData(): Promise<void> {
  try {
    await db.cashFlow.clear();
    await db.taxData.clear();
    await db.retirement.clear();
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
}

export async function getStorageInfo(): Promise<{
  cashFlowCount: number;
  taxDataCount: number;
  retirementCount: number;
}> {
  try {
    const cashFlowCount = await db.cashFlow.count();
    const taxDataCount = await db.taxData.count();
    const retirementCount = await db.retirement.count();

    return { cashFlowCount, taxDataCount, retirementCount };
  } catch (error) {
    console.error('Error getting storage info:', error);
    return { cashFlowCount: 0, taxDataCount: 0, retirementCount: 0 };
  }
}

export async function checkStorageHealth(): Promise<boolean> {
  try {
    await db.open();
    return true;
  } catch (error) {
    console.error('IndexedDB health check failed:', error);
    return false;
  }
}
