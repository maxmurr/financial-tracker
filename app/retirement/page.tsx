// T092-T094: Build Retirement Planner page composing all components
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Loader2 } from 'lucide-react';
import { AgeInputs } from '@/src/components/retirement/AgeInputs';
import { SavingsInputs } from '@/src/components/retirement/SavingsInputs';
import { GapAnalysis } from '@/src/components/retirement/GapAnalysis';
import { WealthChart } from '@/src/components/retirement/WealthChart';
import { AssetAllocation } from '@/src/components/retirement/AssetAllocation';
import { useRetirementData } from '@/src/hooks/useRetirementData';
import { calculateRetirementMetrics } from '@/src/lib/calculations/retirement';
import type { RetirementPlan } from '@/src/lib/types/retirement';

export default function RetirementPage() {
  const { data, projection, loading, error, save } = useRetirementData();

  // Local state for real-time updates
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(60);
  const [lifeExpectancy, setLifeExpectancy] = useState(85);
  const [monthlySavings, setMonthlySavings] = useState(50000);
  const [expectedReturnRate, setExpectedReturnRate] = useState(3);
  const [inflationAdjusted, setInflationAdjusted] = useState(false);
  const [stocks, setStocks] = useState(0);
  const [funds, setFunds] = useState(0);
  const [cash, setCash] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(80000);
  const [customTargetWealth, setCustomTargetWealth] = useState<number | null>(null);
  const [useCustomTarget, setUseCustomTarget] = useState(false);
  const [useAutoReturnRate, setUseAutoReturnRate] = useState(true);
  const [stockReturnRate, setStockReturnRate] = useState(8); // 8% for stocks
  const [fundReturnRate, setFundReturnRate] = useState(5); // 5% for RMF/SSF/PVD
  const [cashReturnRate, setCashReturnRate] = useState(2); // 2% for low-risk
  const [isInitialized, setIsInitialized] = useState(false);

  // Calculate expected return rate based on asset allocation and custom rates
  const calculateExpectedReturn = (stockAmt: number, fundAmt: number, cashAmt: number): number => {
    const total = stockAmt + fundAmt + cashAmt;
    if (total === 0) return 3; // Default 3%

    const stockPercent = stockAmt / total;
    const fundPercent = fundAmt / total;
    const cashPercent = cashAmt / total;

    const weightedReturn = (stockReturnRate * stockPercent) + (fundReturnRate * fundPercent) + (cashReturnRate * cashPercent);
    return Math.round(weightedReturn * 10) / 10; // Round to 1 decimal
  };

  // Auto-calculate return rate when allocation changes (only if auto mode is enabled)
  const handleStocksChange = (value: number) => {
    setStocks(value);
    if (useAutoReturnRate) {
      const newReturn = calculateExpectedReturn(value, funds, cash);
      setExpectedReturnRate(newReturn);
    }
  };

  const handleFundsChange = (value: number) => {
    setFunds(value);
    if (useAutoReturnRate) {
      const newReturn = calculateExpectedReturn(stocks, value, cash);
      setExpectedReturnRate(newReturn);
    }
  };

  const handleCashChange = (value: number) => {
    setCash(value);
    if (useAutoReturnRate) {
      const newReturn = calculateExpectedReturn(stocks, funds, value);
      setExpectedReturnRate(newReturn);
    }
  };

  // Sync with loaded data only once on mount
  useEffect(() => {
    if (!loading && !isInitialized) {
      if (data) {
        setCurrentAge(data.currentAge);
        setRetirementAge(data.retirementAge);
        setLifeExpectancy(data.lifeExpectancy);
        setMonthlySavings(data.monthlySavings);
        setExpectedReturnRate(data.expectedReturnRate);
        setInflationAdjusted(data.inflationAdjusted);
        setMonthlyExpenses(data.monthlyExpenses || 80000); // Load monthlyExpenses from IndexedDB
        setStocks(data.stocks);
        setFunds(data.funds);
        setCash(data.cash);
      }
      setIsInitialized(true);
    }
  }, [data, loading, isInitialized]);

  // Auto-save with debounce (only after initialization)
  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      save({
        currentAge,
        retirementAge,
        lifeExpectancy,
        monthlySavings,
        expectedReturnRate,
        inflationAdjusted,
        monthlyExpenses, // Now part of the plan object
        stocks,
        funds,
        cash,
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [
    currentAge,
    retirementAge,
    lifeExpectancy,
    monthlySavings,
    expectedReturnRate,
    inflationAdjusted,
    stocks,
    funds,
    cash,
    monthlyExpenses,
    isInitialized,
    save,
  ]);

  // Validate ages (T093)
  const isRetirementAgeValid = retirementAge > currentAge;
  const isLifeExpectancyValid = lifeExpectancy > retirementAge;
  const isAgesValid = isRetirementAgeValid && isLifeExpectancyValid;

  // Calculate 4% rule recommendation
  const recommendedTargetWealth = useMemo(() => {
    return monthlyExpenses * 12 * 25; // 4% rule
  }, [monthlyExpenses]);

  // Use custom target if set, otherwise use 4% rule
  const effectiveTargetWealth = useCustomTarget && customTargetWealth ? customTargetWealth : recommendedTargetWealth;

  // Calculate projection locally in real-time
  const localProjection = useMemo(() => {
    if (!isAgesValid) return null;

    try {
      const plan: RetirementPlan = {
        id: data?.id || 'temp',
        userId: 'default',
        currentAge,
        retirementAge,
        lifeExpectancy,
        monthlySavings,
        expectedReturnRate,
        inflationAdjusted,
        monthlyExpenses,
        stocks,
        funds,
        cash,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const metrics = calculateRetirementMetrics({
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
      });

      // Override target wealth with custom value if set
      const finalMetrics = {
        ...metrics,
        targetWealth: effectiveTargetWealth,
        gap: metrics.projectedWealth - effectiveTargetWealth,
        gapStatus: (metrics.projectedWealth - effectiveTargetWealth >= 0 ? 'surplus' : 'shortfall') as 'surplus' | 'shortfall',
      };

      return {
        ...plan,
        ...finalMetrics,
      };
    } catch (err) {
      console.error('[RetirementPage] Error calculating metrics:', err);
      return null;
    }
  }, [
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
    data,
    isAgesValid,
    effectiveTargetWealth,
  ]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-6">
          <p className="text-red-500">เกิดข้อผิดพลาด: {error}</p>
        </Card>
      </div>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-background">
      <div className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold">
            วางแผนเกษียณ (Retirement Planner)
          </h1>
          <p className="text-muted-foreground mt-2">
            วางแผนการเกษียณและคาดการณ์การสะสมทรัพย์สิน
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">ข้อมูลพื้นฐาน</h2>
              <AgeInputs
                currentAge={currentAge}
                retirementAge={retirementAge}
                lifeExpectancy={lifeExpectancy}
                onCurrentAgeChange={setCurrentAge}
                onRetirementAgeChange={setRetirementAge}
                onLifeExpectancyChange={setLifeExpectancy}
              />
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">การออมและผลตอบแทน</h2>
              <SavingsInputs
                monthlySavings={monthlySavings}
                expectedReturnRate={expectedReturnRate}
                inflationAdjusted={inflationAdjusted}
                onMonthlySavingsChange={setMonthlySavings}
                onExpectedReturnRateChange={setExpectedReturnRate}
                onInflationAdjustedChange={setInflationAdjusted}
              />
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">ค่าใช้จ่ายหลังเกษียณ</h2>
              <div className="space-y-2">
                <Label htmlFor="monthly-expenses">ค่าใช้จ่ายต่อเดือน</Label>
                <div className="relative">
                  <Input
                    id="monthly-expenses"
                    type="number"
                    value={monthlyExpenses}
                    onChange={(e) => setMonthlyExpenses(parseFloat(e.target.value) || 0)}
                    min="0"
                    step="1000"
                    className="text-lg pr-12"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">฿</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-2 space-y-6">
            {!isAgesValid && (
              <Card className="p-6 bg-yellow-50 border-yellow-200">
                <p className="text-yellow-800">
                  โปรดกรอกข้อมูลอายุให้ถูกต้อง: อายุเกษียณ &gt; อายุปัจจุบัน และ อายุขัย &gt; อายุเกษียณ
                </p>
              </Card>
            )}

            {isAgesValid && localProjection && (
              <>
                <GapAnalysis
                  projectedWealth={localProjection.projectedWealth}
                  targetWealth={localProjection.targetWealth}
                  gap={localProjection.gap}
                  gapStatus={localProjection.gapStatus}
                  yearsToRetirement={localProjection.yearsToRetirement}
                />

                <WealthChart
                  wealthTimeline={localProjection.wealthTimeline}
                  retirementAge={retirementAge}
                />

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">สรุปการวางแผน</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">ปีจนถึงเกษียณ</p>
                      <p className="text-xl font-bold">{localProjection.yearsToRetirement}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">ปีหลังเกษียณ</p>
                      <p className="text-xl font-bold">{localProjection.retirementYears}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">เงินออมทั้งหมด</p>
                      <p className="text-xl font-bold">
                        {(localProjection.totalInvested / 1000000).toFixed(1)}M
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">ผลตอบแทนสะสม</p>
                      <p className="text-xl font-bold">
                        {((localProjection.projectedWealth - localProjection.totalInvested) / 1000000).toFixed(1)}M
                      </p>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
