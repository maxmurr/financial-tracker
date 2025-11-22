// T042: Create FinancialHealthScore component
// T066: Added animations with reduced-motion support
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import type { CashFlowMetrics } from '@/src/lib/types/cashFlow';
import { formatPercentage, formatCurrency } from '@/src/lib/utils';
import { useReducedMotion } from '@/src/lib/hooks/useReducedMotion';
import { useState, useEffect } from 'react';

interface FinancialHealthScoreProps {
  metrics: CashFlowMetrics | null;
}

export function FinancialHealthScore({ metrics }: FinancialHealthScoreProps) {
  const prefersReducedMotion = useReducedMotion();

  // T066: Animated score counter
  const [displayedScore, setDisplayedScore] = useState(0);
  const [displayedSavingRatio, setDisplayedSavingRatio] = useState(0);
  const [displayedDebtRatio, setDisplayedDebtRatio] = useState(0);

  // T066: Animate score changes
  useEffect(() => {
    if (!metrics) return;

    const targetScore = metrics.financialHealthScore;
    const targetSavingRatio = metrics.savingRatio;
    const targetDebtRatio = metrics.debtToEquityRatio;

    // Skip animation if user prefers reduced motion
    if (prefersReducedMotion) {
      setDisplayedScore(targetScore);
      setDisplayedSavingRatio(targetSavingRatio);
      setDisplayedDebtRatio(targetDebtRatio);
      return;
    }

    // Animate score counting up
    const duration = 800; // ms
    const steps = 30;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      // Ease-out animation
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      setDisplayedScore(Math.round(targetScore * easeProgress));
      setDisplayedSavingRatio(targetSavingRatio * easeProgress);
      setDisplayedDebtRatio(targetDebtRatio * easeProgress);

      if (currentStep >= steps) {
        clearInterval(interval);
        setDisplayedScore(targetScore);
        setDisplayedSavingRatio(targetSavingRatio);
        setDisplayedDebtRatio(targetDebtRatio);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [metrics, prefersReducedMotion]);

  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>คะแนนสุขภาพการเงิน (Financial Health)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            กรอกข้อมูลรายได้เพื่อดูคะแนน
          </p>
        </CardContent>
      </Card>
    );
  }

  const {
    financialHealthScore,
    healthCategory,
    debtToEquityRatio,
    savingRatio,
    remainingCash
  } = metrics;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Excellent':
        return 'bg-green-500 hover:bg-green-500';
      case 'Good':
        return 'bg-blue-500 hover:bg-blue-500';
      case 'Fair':
        return 'bg-yellow-500 hover:bg-yellow-500';
      case 'Poor':
        return 'bg-red-500 hover:bg-red-500';
      default:
        return 'bg-gray-500 hover:bg-gray-500';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'Excellent':
        return 'ดีเยี่ยม';
      case 'Good':
        return 'ดี';
      case 'Fair':
        return 'พอใช้';
      case 'Poor':
        return 'ต้องปรับปรุง';
      default:
        return category;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>คะแนนสุขภาพการเงิน (Financial Health)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Score - T066: Animated counter */}
        <div className="text-center space-y-3">
          <div className="space-y-1">
            <div
              className={`text-6xl font-bold ${prefersReducedMotion ? '' : 'transition-all duration-300'}`}
              data-testid="health-score"
              aria-live="polite"
              aria-atomic="true"
            >
              {Math.round(displayedScore)}
            </div>
            <div className="text-sm text-muted-foreground">คะแนน (0-100)</div>
          </div>
          <Badge
            className={`${getCategoryColor(healthCategory)} text-white px-4 py-1 ${
              prefersReducedMotion ? '' : 'transition-all duration-300'
            }`}
            data-testid="health-category"
          >
            {getCategoryLabel(healthCategory)}
          </Badge>
        </div>

        {/* Progress Bar - T066: Animated progress */}
        <Progress value={displayedScore} className="h-3" />

        {/* Key Metrics - T066: Animated values */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">อัตราการออม</p>
            <p
              className={`text-2xl font-semibold ${prefersReducedMotion ? '' : 'transition-all duration-300'}`}
              data-testid="saving-ratio"
              aria-live="polite"
            >
              {formatPercentage(displayedSavingRatio)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">อัตราหนี้ต่อส่วนทุน</p>
            <p
              className={`text-2xl font-semibold ${prefersReducedMotion ? '' : 'transition-all duration-300'}`}
              data-testid="debt-ratio"
              aria-live="polite"
            >
              {formatPercentage(displayedDebtRatio)}
            </p>
          </div>
        </div>

        {/* Remaining Cash */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              เงินคงเหลือ (Remaining Cash)
            </span>
            <span
              className={`text-lg font-semibold ${
                remainingCash >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
              data-testid="remaining-cash"
            >
              {formatCurrency(remainingCash)}
            </span>
          </div>
        </div>

        {/* Recommendations */}
        {healthCategory === 'Poor' || healthCategory === 'Fair' ? (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
            <p className="text-sm font-medium mb-2">💡 คำแนะนำ (Tips)</p>
            <ul className="text-sm space-y-1 text-muted-foreground list-disc list-inside">
              {savingRatio < 20 && (
                <li>พยายามเพิ่มการออมให้ได้อย่างน้อย 20% ของรายได้</li>
              )}
              {debtToEquityRatio > 30 && (
                <li>ลดภาระหนี้สินให้ต่ำกว่า 30% ของรายได้</li>
              )}
              {remainingCash < 0 && (
                <li className="text-red-600 font-medium">
                  ค่าใช้จ่ายเกินรายได้! ต้องปรับลดค่าใช้จ่าย
                </li>
              )}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
