// T044-T046: Build Cash Flow page composing all components
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { IncomeInput } from '@/src/components/cash-flow/IncomeInput';
import { AllocationSlider } from '@/src/components/cash-flow/AllocationSlider';
import { FinancialHealthScore } from '@/src/components/cash-flow/FinancialHealthScore';
import { CashFlowChart } from '@/src/components/cash-flow/CashFlowChart';
import { useCashFlowData } from '@/src/hooks/useCashFlowData';
import { calculateCashFlowMetrics } from '@/src/lib/calculations/cashFlow';
import type { CashFlowProfile } from '@/src/lib/types/cashFlow';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function CashFlowPage() {
  const { data, metrics, loading, error, updateField } = useCashFlowData();

  // Local state for real-time updates
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [debt, setDebt] = useState(0);
  const [investments, setInvestments] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);

  // Sync with loaded data only once on mount
  useEffect(() => {
    if (!loading && !isInitialized) {
      if (data) {
        setMonthlyIncome(data.monthlyIncome);
        setExpenses(data.expenses);
        setDebt(data.debt);
        setInvestments(data.investments);
      }
      setIsInitialized(true);
    }
  }, [data, loading, isInitialized]);

  // Auto-save with debounce (only after initialization)
  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      updateField('monthlyIncome', monthlyIncome);
    }, 500);

    return () => clearTimeout(timer);
  }, [monthlyIncome, isInitialized, updateField]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      updateField('expenses', expenses);
    }, 500);

    return () => clearTimeout(timer);
  }, [expenses, isInitialized, updateField]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      updateField('debt', debt);
    }, 500);

    return () => clearTimeout(timer);
  }, [debt, isInitialized, updateField]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      updateField('investments', investments);
    }, 500);

    return () => clearTimeout(timer);
  }, [investments, isInitialized, updateField]);

  // Calculate total allocation
  const totalAllocated = expenses + debt + investments;
  const isOverAllocated = totalAllocated > monthlyIncome;
  const maxAllocation = monthlyIncome;

  // Calculate metrics locally in real-time (without waiting for save)
  const localMetrics = useMemo(() => {
    try {
      const profile: CashFlowProfile = {
        id: data?.id || 'temp',
        userId: 'default',
        monthlyIncome,
        expenses,
        debt,
        investments,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Always calculate metrics, even if income is 0
      return calculateCashFlowMetrics(profile);
    } catch (error) {
      return null;
    }
  }, [monthlyIncome, expenses, debt, investments, data?.id]);

  if (loading) {
    return (
      <div className="container mx-auto p-8 flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
      {/* Header - Responsive */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
          การจัดการกระแสเงินสด
          <span className="hidden sm:inline"> (Cash Flow Management)</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground">
          วิเคราะห์สุขภาพการเงินของคุณด้วยคะแนนและแผนภูมิแบบเรียลไทม์
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-sm text-red-800 dark:text-red-200">
            ⚠️ {error}
          </p>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column: Input Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>ข้อมูลรายได้และค่าใช้จ่าย</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Income Input */}
              <IncomeInput
                value={monthlyIncome}
                onChange={setMonthlyIncome}
              />

              {/* Allocation Warning */}
              {isOverAllocated && (
                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">
                    ⚠️ การจัดสรรรวมเกินรายได้!
                  </p>
                </div>
              )}

              {/* Allocation Sliders */}
              <div className="space-y-6 pt-4">
                <AllocationSlider
                  label="Expenses"
                  labelThai="ค่าใช้จ่าย"
                  value={expenses}
                  maxValue={maxAllocation}
                  onChange={setExpenses}
                  disabled={monthlyIncome === 0}
                  color="bg-red-500"
                  testId="expenses-slider"
                />

                <AllocationSlider
                  label="Debt Payment"
                  labelThai="ชำระหนี้"
                  value={debt}
                  maxValue={maxAllocation}
                  onChange={setDebt}
                  disabled={monthlyIncome === 0}
                  color="bg-amber-500"
                  testId="debt-slider"
                />

                <AllocationSlider
                  label="Savings/Investment"
                  labelThai="การออม/ลงทุน"
                  value={investments}
                  maxValue={maxAllocation}
                  onChange={setInvestments}
                  disabled={monthlyIncome === 0}
                  color="bg-green-500"
                  testId="savings-slider"
                />
              </div>

              {/* Summary */}
              <div className="pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">รวมการจัดสรร:</span>
                  <span className={isOverAllocated ? 'text-red-600 font-semibold' : ''}>
                    {totalAllocated.toLocaleString('th-TH')} ฿
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">รายได้:</span>
                  <span>{monthlyIncome.toLocaleString('th-TH')} ฿</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Results */}
        <div className="space-y-6">
          <FinancialHealthScore metrics={localMetrics} />
          <CashFlowChart metrics={localMetrics} />
        </div>
      </div>

      {/* Tips Section */}
      {localMetrics && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>เกณฑ์การประเมิน (Scoring Criteria)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div>
              <h3 className="font-semibold mb-2 text-green-600">
                ดีเยี่ยม (80-100)
              </h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• ออมมากกว่า 20% ของรายได้</li>
                <li>• หนี้สินต่ำกว่า 10%</li>
                <li>• มีเงินสำรองเพียงพอ</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-blue-600">
                ดี (60-79)
              </h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• ออม 15-20% ของรายได้</li>
                <li>• หนี้สิน 10-20%</li>
                <li>• มีเงินสำรองบ้าง</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-yellow-600">
                ต้องปรับปรุง (&lt;60)
              </h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• ออมน้อยกว่า 15%</li>
                <li>• หนี้สินมากกว่า 20%</li>
                <li>• ไม่มีเงินสำรอง</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
