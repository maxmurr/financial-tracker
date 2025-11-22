// T088: Create SavingsInputs component
'use client';

import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { formatCurrency } from '@/src/lib/utils';

interface SavingsInputsProps {
  monthlySavings: number;
  expectedReturnRate: number;
  inflationAdjusted: boolean;
  onMonthlySavingsChange: (value: number) => void;
  onExpectedReturnRateChange: (value: number) => void;
  onInflationAdjustedChange: (value: boolean) => void;
  disabled?: boolean;
}

export function SavingsInputs({
  monthlySavings,
  expectedReturnRate,
  inflationAdjusted,
  onMonthlySavingsChange,
  onExpectedReturnRateChange,
  onInflationAdjustedChange,
  disabled,
}: SavingsInputsProps) {
  const handleMonthlySavingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onMonthlySavingsChange(Math.max(0, Math.min(1000000, value)));
  };

  const handleReturnRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onExpectedReturnRateChange(Math.max(-10, Math.min(20, value)));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="monthly-savings" className="text-base font-semibold">
          ออมต่อเดือน (Monthly Savings)
        </Label>
        <div className="relative">
          <Input
            id="monthly-savings"
            type="number"
            value={monthlySavings === 0 ? '' : monthlySavings}
            onChange={handleMonthlySavingsChange}
            disabled={disabled}
            placeholder="กรอกจำนวนเงินออมต่อเดือน"
            min="0"
            max="1000000"
            step="1000"
            className="text-lg pr-12"
            data-testid="monthly-savings"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            ฿
          </span>
        </div>
        {monthlySavings > 0 && (
          <p className="text-sm text-muted-foreground">
            {formatCurrency(monthlySavings)} / เดือน
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="return-rate" className="text-base font-semibold">
          อัตราผลตอบแทน (Expected Return Rate)
        </Label>
        <div className="relative">
          <Input
            id="return-rate"
            type="number"
            value={expectedReturnRate}
            onChange={handleReturnRateChange}
            disabled={disabled}
            min="-10"
            max="20"
            step="0.5"
            className="text-lg pr-12"
            data-testid="return-rate"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            %
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          ผลตอบแทนต่อปี (-10% ถึง 20%)
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <input
          id="inflation-adjusted"
          type="checkbox"
          checked={inflationAdjusted}
          onChange={(e) => onInflationAdjustedChange(e.target.checked)}
          disabled={disabled}
          className="h-4 w-4"
          data-testid="inflation-toggle"
        />
        <Label htmlFor="inflation-adjusted" className="text-base cursor-pointer">
          ปรับด้วยอัตราเงินเฟ้อ (Inflation-Adjusted)
        </Label>
      </div>
      {inflationAdjusted && (
        <p className="text-sm text-muted-foreground ml-6">
          ใช้อัตราเงินเฟ้อ 2.5% ต่อปี
        </p>
      )}
    </div>
  );
}
