// T039: Create useCashFlowData custom hook
'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { CashFlowProfile, CashFlowMetrics } from '../lib/types/cashFlow';
import {
  saveCashFlow,
  loadCashFlow,
  deleteCashFlow
} from '../lib/storage/indexedDB';
import { calculateCashFlowMetrics } from '../lib/calculations/cashFlow';

export function useCashFlowData() {
  const [data, setData] = useState<CashFlowProfile | null>(null);
  const [metrics, setMetrics] = useState<CashFlowMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const loaded = await loadCashFlow('default');
        if (loaded) {
          setData(loaded);
          // Always calculate metrics, even if income is 0
          const calculatedMetrics = calculateCashFlowMetrics(loaded);
          setMetrics(calculatedMetrics);
        }
      } catch (err) {
        console.error('[useCashFlowData] Error loading data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Save data - use setData callback to access current state without dependency
  const save = useCallback(async (profile: Partial<CashFlowProfile>) => {
    try {
      setError(null);

      const now = new Date();

      // Use functional update to access current data without dependency
      return await new Promise<CashFlowMetrics | null>((resolve, reject) => {
        setData(currentData => {
          const updatedProfile: CashFlowProfile = {
            id: currentData?.id || uuidv4(),
            userId: 'default',
            monthlyIncome: profile.monthlyIncome ?? currentData?.monthlyIncome ?? 0,
            expenses: profile.expenses ?? currentData?.expenses ?? 0,
            debt: profile.debt ?? currentData?.debt ?? 0,
            investments: profile.investments ?? currentData?.investments ?? 0,
            createdAt: currentData?.createdAt || now,
            updatedAt: now
          };

          // Save asynchronously (don't block state update)
          saveCashFlow(updatedProfile)
            .then(() => {
              // Always calculate and update metrics, even if income is 0
              const calculatedMetrics = calculateCashFlowMetrics(updatedProfile);
              setMetrics(calculatedMetrics);
              resolve(calculatedMetrics);
            })
            .catch(err => {
              console.error('[useCashFlowData] Error saving data:', err);
              const errorMsg = err instanceof Error ? err.message : 'Failed to save data';
              setError(errorMsg);
              reject(new Error(errorMsg));
            });

          return updatedProfile;
        });
      });
    } catch (err) {
      console.error('[useCashFlowData] Error in save:', err);
      const errorMsg = err instanceof Error ? err.message : 'Failed to save data';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []); // No dependencies - uses functional setState

  // Delete data - use functional update to avoid dependency
  const remove = useCallback(async () => {
    try {
      setError(null);

      // Get current data using functional update
      let currentId: string | null = null;
      setData(currentData => {
        currentId = currentData?.id || null;
        return currentData;
      });

      if (currentId) {
        await deleteCashFlow(currentId);
      }
      setData(null);
      setMetrics(null);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete data';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []);

  // Update specific field and recalculate
  const updateField = useCallback(async (
    field: keyof Pick<CashFlowProfile, 'monthlyIncome' | 'expenses' | 'debt' | 'investments'>,
    value: number
  ) => {
    return save({ [field]: value });
  }, [save]);

  return {
    data,
    metrics,
    loading,
    error,
    save,
    remove,
    updateField
  };
}
