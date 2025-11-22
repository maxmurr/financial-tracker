// T064: Create TaxSummary component displaying liability and rates
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { formatCurrency } from '@/src/lib/utils';
import type { TaxResult } from '@/src/lib/types/tax';

interface TaxSummaryProps {
  taxResult: TaxResult;
  showBreakdown?: boolean;
  showSavings?: boolean;
  showProgress?: boolean;
}

export function TaxSummary({ taxResult, showBreakdown, showSavings, showProgress }: TaxSummaryProps) {
  const isZeroTax = taxResult.taxLiability === 0;

  return (
    <div className="space-y-4" data-testid="tax-summary">
      {/* Main Tax Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>สรุปภาษี (Tax Summary)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Annual Income */}
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">รายได้ต่อปี:</span>
            <span className="font-semibold">{formatCurrency(taxResult.annualIncome)}</span>
          </div>

          {/* Total Deductions */}
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">รวมค่าลดหย่อน:</span>
            <span className="font-semibold text-green-600">
              - {formatCurrency(taxResult.totalDeductions)}
            </span>
          </div>

          <div className="border-t pt-4">
            {/* Net Taxable Income */}
            <div className="flex justify-between items-center mb-4">
              <span className="text-muted-foreground">รายได้สุทธิ:</span>
              <span className="font-semibold">{formatCurrency(taxResult.netTaxableIncome)}</span>
            </div>

            {/* Tax Liability */}
            <div className="flex justify-between items-center p-4 bg-primary/5 rounded-lg">
              <span className="text-lg font-semibold">ภาษีที่ต้องชำระ:</span>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary" data-testid="tax-liability">
                  {formatCurrency(taxResult.taxLiability)}
                </div>
                {isZeroTax && (
                  <span className="text-sm text-green-600">ไม่ต้องเสียภาษี</span>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {showProgress && taxResult.taxLiability > 0 && (
              <div className="mt-4">
                <Progress
                  value={(taxResult.taxLiability / taxResult.annualIncome) * 100}
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {((taxResult.taxLiability / taxResult.annualIncome) * 100).toFixed(1)}% ของรายได้
                </p>
              </div>
            )}
          </div>

          {/* Tax Rates */}
          {!isZeroTax && (
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <p className="text-sm text-muted-foreground">อัตราภาษีส่วนเพิ่ม</p>
                <p className="text-lg font-semibold" data-testid="marginal-rate">
                  {taxResult.marginalRate}%
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">อัตราภาษีเฉลี่ย</p>
                <p className="text-lg font-semibold" data-testid="effective-rate">
                  {taxResult.effectiveRate.toFixed(2)}%
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Deduction Breakdown */}
      {showBreakdown && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">รายละเอียดค่าลดหย่อน</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">ส่วนบุคคล:</span>
              <span>{formatCurrency(taxResult.personalDeduction)}</span>
            </div>
            {taxResult.spouseDeduction > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">คู่สมรส:</span>
                <span>{formatCurrency(taxResult.spouseDeduction)}</span>
              </div>
            )}
            {taxResult.childDeduction > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">บุตร:</span>
                <span>{formatCurrency(taxResult.childDeduction)}</span>
              </div>
            )}
            {taxResult.totalInsuranceDeduction > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">ประกัน:</span>
                <span>{formatCurrency(taxResult.totalInsuranceDeduction)}</span>
              </div>
            )}
            {taxResult.totalFundDeduction > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">กองทุน:</span>
                <span>{formatCurrency(taxResult.totalFundDeduction)}</span>
              </div>
            )}
            {taxResult.socialSecurity > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">ประกันสังคม:</span>
                <span>{formatCurrency(taxResult.socialSecurity)}</span>
              </div>
            )}
            {taxResult.elderlyCare > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">ดูแลผู้สูงอายุ:</span>
                <span>{formatCurrency(Math.min(taxResult.elderlyCare, 200000))}</span>
              </div>
            )}
            {taxResult.mortgageInterest > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">ดอกเบี้ยที่อยู่อาศัย:</span>
                <span>{formatCurrency(Math.min(taxResult.mortgageInterest, 100000))}</span>
              </div>
            )}
            {taxResult.donationDeduction > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">เงินบริจาค:</span>
                <span>{formatCurrency(taxResult.donationDeduction)}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tax Savings */}
      {showSavings && taxResult.totalDeductions > 60000 && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg" data-testid="tax-savings">
          <p className="text-sm font-semibold text-green-900 mb-1">ประหยัดภาษีได้</p>
          <p className="text-xs text-green-700">
            จากค่าลดหย่อน {formatCurrency(taxResult.totalDeductions - 60000)} (นอกเหนือจากส่วนบุคคล)
          </p>
        </div>
      )}
    </div>
  );
}
