// T089: Create GapAnalysis component displaying surplus/shortfall
// T069: Enhanced with ARIA live regions and actionable recommendations
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { formatCurrency, formatLargeNumber } from '@/src/lib/utils';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

interface GapAnalysisProps {
  projectedWealth: number;
  targetWealth: number;
  gap: number;
  gapStatus: 'surplus' | 'shortfall';
  yearsToRetirement: number;
}

export function GapAnalysis({
  projectedWealth,
  targetWealth,
  gap,
  gapStatus,
  yearsToRetirement,
}: GapAnalysisProps) {
  const gapPercentage = targetWealth > 0 ? (gap / targetWealth) * 100 : 0;

  // T069: Calculate actionable recommendations
  const monthlyShortfall = gap < 0 && yearsToRetirement > 0
    ? Math.abs(gap) / (yearsToRetirement * 12)
    : 0;

  const requiredRateIncrease = gap < 0 && projectedWealth > 0
    ? (Math.abs(gap) / projectedWealth) * 100
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>การวิเคราะห์ช่องว่าง (Gap Analysis)</span>
          <Badge
            variant={gapStatus === 'surplus' ? 'default' : 'destructive'}
            aria-live="polite"
          >
            {gapStatus === 'surplus' ? 'เกิน' : 'ขาด'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">เงินออมคาดการณ์</p>
            <p className="text-2xl font-bold" data-testid="projected-wealth">
              {formatLargeNumber(projectedWealth)}
            </p>
            <p className="text-xs text-muted-foreground">
              ในอีก {yearsToRetirement} ปี
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">เงินออมเป้าหมาย</p>
            <p className="text-2xl font-bold" data-testid="target-wealth">
              {formatLargeNumber(targetWealth)}
            </p>
            <p className="text-xs text-muted-foreground">
              ตาม 4% Rule
            </p>
          </div>
        </div>

        {/* T069: Gap display with ARIA live region */}
        <div className="pt-4 border-t">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">ช่องว่าง (Gap)</p>
            <p
              className={`text-3xl font-bold ${
                gapStatus === 'surplus' ? 'text-green-600' : 'text-red-600'
              }`}
              data-testid="gap-amount"
              aria-live="polite"
              aria-atomic="true"
            >
              {gapStatus === 'surplus' ? '+' : ''}
              {formatLargeNumber(gap)}
            </p>
            <p className="text-sm text-muted-foreground">
              {gapStatus === 'surplus' ? 'เกิน' : 'ขาด'} {Math.abs(gapPercentage).toFixed(1)}%
            </p>
          </div>
        </div>

        {/* T069: Enhanced recommendations with actionable advice */}
        {gapStatus === 'shortfall' && gap < 0 && (
          <div
            className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded"
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="space-y-2 flex-1">
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  แนวทางปิดช่องว่าง
                </p>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                  <li className="flex items-start gap-2">
                    <TrendingUp className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                    <span>
                      <strong>เพิ่มการออม:</strong> ออมเพิ่ม {formatCurrency(monthlyShortfall)}/เดือน
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <TrendingUp className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                    <span>
                      <strong>เพิ่มผลตอบแทน:</strong> เพิ่มอัตราผลตอบแทน {requiredRateIncrease.toFixed(1)}%
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <TrendingUp className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                    <span>
                      <strong>ทำงานนานขึ้น:</strong> เลื่อนการเกษียณเพื่อสะสมเงินได้นานขึ้น
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {gapStatus === 'surplus' && gap > 0 && (
          <div
            className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 p-4 rounded"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-green-800 dark:text-green-200">
                  ยอดเยี่ยม! คุณพร้อมสำหรับการเกษียณ
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  คุณมีเงินออมเพียงพอและยังเหลือเผื่อ {formatLargeNumber(gap)} สามารถใช้สำหรับค่าใช้จ่ายพิเศษหรือมรดก
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
