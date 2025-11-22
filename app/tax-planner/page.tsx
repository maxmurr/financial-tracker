// T066-T068: Build Tax Planner page with all components
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { TaxBracketTable } from '@/src/components/tax/TaxBracketTable';
import { DeductionInput } from '@/src/components/tax/DeductionInput';
import { TaxSummary } from '@/src/components/tax/TaxSummary';
import { OptimizationTips } from '@/src/components/tax/OptimizationTips';
import { useTaxData } from '@/src/hooks/useTaxData';
import type { TaxCalculation } from '@/src/lib/types/tax';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function TaxPlannerPage() {
  const currentYear = new Date().getFullYear();
  const { data, result, loading, error, save } = useTaxData(currentYear);

  // Local state for real-time updates
  const [annualIncome, setAnnualIncome] = useState(0);
  const [deductions, setDeductions] = useState({
    spouseCount: 0 as 0 | 1,
    childCount: 0,
    lifeInsurance: 0,
    healthInsurance: 0,
    providentFund: 0,
    rmf: 0,
    ssf: 0,
    socialSecurity: 0,
    elderlyCare: 0,
    mortgageInterest: 0,
    donations: 0,
  });
  const [isInitialized, setIsInitialized] = useState(false);

  // Sync with loaded data only once on mount
  useEffect(() => {
    if (!loading && !isInitialized) {
      if (data) {
        setAnnualIncome(data.annualIncome);
        setDeductions({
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
        });
      }
      setIsInitialized(true);
    }
  }, [data, loading, isInitialized]);

  // Auto-save annual income with debounce
  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      save({ annualIncome });
    }, 500);

    return () => clearTimeout(timer);
  }, [annualIncome, isInitialized, save]);

  // Auto-save deductions with debounce
  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      save(deductions);
    }, 500);

    return () => clearTimeout(timer);
  }, [deductions, isInitialized, save]);

  // Calculate donation limit warning (10% of net income after other deductions)
  const donationLimit = useMemo(() => {
    if (!result) return 0;
    return result.netTaxableIncome * 0.1;
  }, [result]);

  const isDonationExceeded = deductions.donations > donationLimit;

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
          เครื่องคำนวณภาษีเงินได้บุคคลธรรมดา
          <span className="hidden sm:inline"> (Thai Tax Calculator)</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground">
          คำนวณภาษีเงินได้ พร้อมคำแนะนำการประหยัดภาษีตามกฎหมายไทย 2568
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
          {/* Annual Income Input */}
          <Card>
            <CardHeader>
              <CardTitle>ข้อมูลรายได้</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="annual-income">
                  รายได้ต่อปี (Annual Income)
                </Label>
                <Input
                  id="annual-income"
                  type="number"
                  value={annualIncome || ''}
                  onChange={(e) => setAnnualIncome(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="1000"
                  data-testid="annual-income-input"
                  placeholder="กรอกรายได้ต่อปี"
                />
                <p className="text-xs text-muted-foreground">
                  รายได้รวมทั้งปี (ก่อนหักค่าลดหย่อน)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Deduction Inputs */}
          <Card>
            <CardHeader>
              <CardTitle>ค่าลดหย่อน (Deductions)</CardTitle>
              <p className="text-sm text-muted-foreground">
                กรอกข้อมูลค่าลดหย่อนทั้งหมดที่คุณมีสิทธิ์
              </p>
            </CardHeader>
            <CardContent>
              <DeductionInput
                values={deductions}
                onChange={setDeductions}
                showSummary={true}
              />

              {/* T067: Donation limit validation */}
              {isDonationExceeded && result && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    เงินบริจาคเกิน 10% ของรายได้สุทธิ (สูงสุด {donationLimit.toLocaleString('th-TH')} ฿)
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Tax Bracket Reference */}
          <TaxBracketTable
            netIncome={result?.netTaxableIncome}
            showExamples={true}
          />
        </div>

        {/* Right Column: Results */}
        <div className="space-y-6">
          {/* Tax Summary */}
          {result && (
            <TaxSummary
              taxResult={result}
              showBreakdown={true}
              showSavings={true}
              showProgress={true}
            />
          )}

          {/* Optimization Tips */}
          {result && result.optimizationTips && (
            <OptimizationTips
              tips={result.optimizationTips}
              showTotal={true}
              collapsible={false}
              sortByPriority={true}
              showROI={true}
              showIcons={true}
            />
          )}

          {/* Hidden test elements */}
          {result && (
            <div style={{ display: 'none' }}>
              <div data-testid="net-taxable-income">
                {result.netTaxableIncome.toLocaleString('th-TH')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Information Footer */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">ข้อมูลสำคัญ</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="font-semibold mb-2">ค่าลดหย่อนพื้นฐาน</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• ส่วนบุคคล: 60,000 ฿</li>
              <li>• คู่สมรส: 60,000 ฿</li>
              <li>• บุตร: 30,000 ฿/คน (สูงสุด 500,000 ฿)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">วงเงินค่าลดหย่อนสูงสุด</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• ประกันชีวิต: 100,000 ฿</li>
              <li>• กองทุนรวม (PVD+RMF+SSF): 500,000 ฿</li>
              <li>• ดูแลผู้สูงอายุ: 200,000 ฿</li>
              <li>• ดอกเบี้ยที่อยู่อาศัย: 100,000 ฿</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
