// T061: Create useTaxData custom hook
'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { TaxCalculation, TaxResult } from '../lib/types/tax';
import {
  saveTaxData,
  loadTaxData,
  deleteTaxData
} from '../lib/storage/indexedDB';
import {
  calculateThaiTax,
  calculateTotalDeductions,
  generateTaxOptimizationTips
} from '../lib/calculations/tax';

// Helper function to calculate complete tax result
function calculateTaxResult(data: TaxCalculation): TaxResult {
  // Calculate deductions
  const deductions = calculateTotalDeductions({
    personalDeduction: data.personalDeduction,
    spouseCount: data.spouseCount,
    childCount: data.childCount,
    lifeInsurance: data.lifeInsurance,
    healthInsurance: data.healthInsurance,
    providentFund: data.providentFund,
    rmf: data.rmf,
    ssf: data.ssf,
    socialSecurity: data.socialSecurity,
    elderlyCare: data.elderlyCare,
    mortgageInterest: data.mortgageInterest,
    donations: data.donations,
    annualIncome: data.annualIncome,
  });

  // Calculate net taxable income
  const netTaxableIncome = Math.max(0, data.annualIncome - deductions.total);

  // Calculate tax
  const taxCalc = calculateThaiTax(netTaxableIncome);

  // Create the result
  const result: TaxResult = {
    ...data,
    spouseDeduction: deductions.spouse,
    childDeduction: deductions.child,
    totalInsuranceDeduction: deductions.insurance,
    totalFundDeduction: deductions.funds,
    donationDeduction: deductions.donation,
    totalDeductions: deductions.total,
    netTaxableIncome,
    taxLiability: taxCalc.taxLiability,
    marginalRate: taxCalc.marginalRate,
    effectiveRate: taxCalc.effectiveRate,
    optimizationTips: []
  };

  // Generate optimization tips
  result.optimizationTips = generateTaxOptimizationTips(result);

  return result;
}

export function useTaxData(year?: number) {
  const [data, setData] = useState<TaxCalculation | null>(null);
  const [result, setResult] = useState<TaxResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const currentYear = year || new Date().getFullYear();
        const loaded = await loadTaxData('default', currentYear);
        if (loaded) {
          setData(loaded);
          const calculatedResult = calculateTaxResult(loaded);
          setResult(calculatedResult);
        }
      } catch (err) {
        console.error('[useTaxData] Error loading data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [year]);

  // Save data
  const save = useCallback(async (taxData: Partial<TaxCalculation>) => {
    try {
      setError(null);

      const now = new Date();
      const currentYear = year || new Date().getFullYear();

      return await new Promise<TaxResult | null>((resolve, reject) => {
        setData(currentData => {
          const updatedData: TaxCalculation = {
            id: currentData?.id || uuidv4(),
            userId: 'default',
            year: taxData.year ?? currentData?.year ?? currentYear,
            annualIncome: taxData.annualIncome ?? currentData?.annualIncome ?? 0,
            personalDeduction: taxData.personalDeduction ?? currentData?.personalDeduction ?? 60000,
            spouseCount: taxData.spouseCount ?? currentData?.spouseCount ?? 0,
            childCount: taxData.childCount ?? currentData?.childCount ?? 0,
            lifeInsurance: taxData.lifeInsurance ?? currentData?.lifeInsurance ?? 0,
            healthInsurance: taxData.healthInsurance ?? currentData?.healthInsurance ?? 0,
            providentFund: taxData.providentFund ?? currentData?.providentFund ?? 0,
            socialSecurity: taxData.socialSecurity ?? currentData?.socialSecurity ?? 0,
            rmf: taxData.rmf ?? currentData?.rmf ?? 0,
            ssf: taxData.ssf ?? currentData?.ssf ?? 0,
            elderlyCare: taxData.elderlyCare ?? currentData?.elderlyCare ?? 0,
            mortgageInterest: taxData.mortgageInterest ?? currentData?.mortgageInterest ?? 0,
            donations: taxData.donations ?? currentData?.donations ?? 0,
            createdAt: currentData?.createdAt || now,
            updatedAt: now
          };

          // Save asynchronously
          saveTaxData(updatedData)
            .then(() => {
              const calculatedResult = calculateTaxResult(updatedData);
              setResult(calculatedResult);
              resolve(calculatedResult);
            })
            .catch(err => {
              console.error('[useTaxData] Error saving data:', err);
              const errorMsg = err instanceof Error ? err.message : 'Failed to save data';
              setError(errorMsg);
              reject(new Error(errorMsg));
            });

          return updatedData;
        });
      });
    } catch (err) {
      console.error('[useTaxData] Error in save:', err);
      const errorMsg = err instanceof Error ? err.message : 'Failed to save data';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, [year]);

  // Delete data
  const remove = useCallback(async () => {
    try {
      setError(null);

      let currentId: string | null = null;
      setData(currentData => {
        currentId = currentData?.id || null;
        return currentData;
      });

      if (currentId) {
        await deleteTaxData(currentId);
      }
      setData(null);
      setResult(null);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete data';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []);

  // Update specific field and recalculate
  const updateField = useCallback(async (
    field: keyof Omit<TaxCalculation, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
    value: number
  ) => {
    return save({ [field]: value });
  }, [save]);

  return {
    data,
    result,
    loading,
    error,
    save,
    remove,
    updateField
  };
}
