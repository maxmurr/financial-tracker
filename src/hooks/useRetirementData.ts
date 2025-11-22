// T086: Create useRetirementData custom hook
'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { RetirementPlan, RetirementProjection } from '../lib/types/retirement';
import {
  saveRetirementPlan,
  loadRetirementPlan,
  deleteRetirementPlan
} from '../lib/storage/indexedDB';
import { calculateRetirementMetrics } from '../lib/calculations/retirement';

export function useRetirementData() {
  const [data, setData] = useState<RetirementPlan | null>(null);
  const [projection, setProjection] = useState<RetirementProjection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const loaded = await loadRetirementPlan('default');
        if (loaded) {
          setData(loaded);
          // Calculate projection using loaded monthly expenses
          const metrics = calculateRetirementMetrics({
            currentAge: loaded.currentAge,
            retirementAge: loaded.retirementAge,
            lifeExpectancy: loaded.lifeExpectancy,
            monthlySavings: loaded.monthlySavings,
            expectedReturnRate: loaded.expectedReturnRate,
            monthlyExpenses: loaded.monthlyExpenses || 80000, // Use loaded value or default
            inflationAdjusted: loaded.inflationAdjusted,
            stocks: loaded.stocks,
            funds: loaded.funds,
            cash: loaded.cash,
          });
          setProjection({
            ...loaded,
            ...metrics,
          });
        }
      } catch (err) {
        console.error('[useRetirementData] Error loading data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Save data - use setData callback to access current state without dependency
  const save = useCallback(async (plan: Partial<RetirementPlan>) => {
    try {
      setError(null);

      const now = new Date();

      // Use functional update to access current data without dependency
      return await new Promise<RetirementProjection | null>((resolve, reject) => {
        setData(currentData => {
          const updatedPlan: RetirementPlan = {
            id: currentData?.id || uuidv4(),
            userId: 'default',
            currentAge: plan.currentAge ?? currentData?.currentAge ?? 30,
            retirementAge: plan.retirementAge ?? currentData?.retirementAge ?? 60,
            lifeExpectancy: plan.lifeExpectancy ?? currentData?.lifeExpectancy ?? 85,
            monthlySavings: plan.monthlySavings ?? currentData?.monthlySavings ?? 0,
            expectedReturnRate: plan.expectedReturnRate ?? currentData?.expectedReturnRate ?? 3,
            inflationAdjusted: plan.inflationAdjusted ?? currentData?.inflationAdjusted ?? false,
            monthlyExpenses: plan.monthlyExpenses ?? currentData?.monthlyExpenses ?? 80000,
            stocks: plan.stocks ?? currentData?.stocks ?? 0,
            funds: plan.funds ?? currentData?.funds ?? 0,
            cash: plan.cash ?? currentData?.cash ?? 0,
            createdAt: currentData?.createdAt || now,
            updatedAt: now
          };

          // Save asynchronously (don't block state update)
          saveRetirementPlan(updatedPlan)
            .then(() => {
              // Calculate projection metrics
              const metrics = calculateRetirementMetrics({
                currentAge: updatedPlan.currentAge,
                retirementAge: updatedPlan.retirementAge,
                lifeExpectancy: updatedPlan.lifeExpectancy,
                monthlySavings: updatedPlan.monthlySavings,
                expectedReturnRate: updatedPlan.expectedReturnRate,
                monthlyExpenses: updatedPlan.monthlyExpenses,
                inflationAdjusted: updatedPlan.inflationAdjusted,
                stocks: updatedPlan.stocks,
                funds: updatedPlan.funds,
                cash: updatedPlan.cash,
              });

              const calculatedProjection: RetirementProjection = {
                ...updatedPlan,
                ...metrics,
              };

              setProjection(calculatedProjection);
              resolve(calculatedProjection);
            })
            .catch(err => {
              console.error('[useRetirementData] Error saving data:', err);
              const errorMsg = err instanceof Error ? err.message : 'Failed to save data';
              setError(errorMsg);
              reject(new Error(errorMsg));
            });

          return updatedPlan;
        });
      });
    } catch (err) {
      console.error('[useRetirementData] Error in save:', err);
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
        await deleteRetirementPlan(currentId);
      }
      setData(null);
      setProjection(null);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete data';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []);

  // Update specific field and recalculate
  const updateField = useCallback(async (
    field: keyof Omit<RetirementPlan, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    value: number | boolean
  ) => {
    return save({ [field]: value });
  }, [save]);

  return {
    data,
    projection,
    loading,
    error,
    save,
    remove,
    updateField
  };
}
