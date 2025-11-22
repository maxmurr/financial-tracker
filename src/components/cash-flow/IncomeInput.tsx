// T040: Create IncomeInput component
// T038: Enhanced with proper label association and ARIA attributes
// T064: Added validation messages using errorMessages helper
'use client';

import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { formatCurrency } from '@/src/lib/utils';
import { errorMessages } from '@/src/lib/validation/errorMessages';
import { Alert, AlertDescription } from '../ui/alert';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface IncomeInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  showValidation?: boolean;
}

const MAX_INCOME = 10000000;
const MIN_RECOMMENDED_INCOME = 1000;

export function IncomeInput({ value, onChange, disabled, showValidation = true }: IncomeInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value) || 0;
    onChange(Math.max(0, newValue));
  };

  const formattedValueId = 'monthly-income-formatted';
  const errorId = 'monthly-income-error';

  // T064: Validation logic
  const isExceedingMax = value > MAX_INCOME;
  const isBelowRecommended = value > 0 && value < MIN_RECOMMENDED_INCOME;
  const hasError = isExceedingMax;
  const hasWarning = isBelowRecommended;
  const isValid = value >= MIN_RECOMMENDED_INCOME && value <= MAX_INCOME;

  return (
    <div className="space-y-2">
      <Label htmlFor="monthly-income" className="text-base font-semibold">
        รายได้ต่อเดือน (Monthly Income)
      </Label>
      <div className="relative">
        <Input
          id="monthly-income"
          type="number"
          value={value === 0 ? '' : value}
          onChange={handleChange}
          disabled={disabled}
          placeholder="กรอกรายได้ของคุณ"
          min="0"
          max={MAX_INCOME}
          step="1000"
          className={`text-lg pr-12 ${hasError ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
          data-testid="income-input"
          aria-label="Monthly income in Thai Baht"
          aria-describedby={[
            value > 0 ? formattedValueId : undefined,
            hasError || hasWarning ? errorId : undefined
          ].filter(Boolean).join(' ')}
          aria-required="true"
          aria-invalid={hasError}
        />
        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        >
          ฿
        </span>
      </div>

      {/* T064: Formatted value with live region */}
      {value > 0 && !hasError && !hasWarning && (
        <p
          id={formattedValueId}
          className="text-sm text-muted-foreground flex items-center gap-1"
          aria-live="polite"
        >
          {isValid && <CheckCircle2 className="h-3 w-3 text-green-600" aria-hidden="true" />}
          {formatCurrency(value)}
        </p>
      )}

      {/* T064: Validation messages */}
      {showValidation && hasError && (
        <Alert variant="destructive" id={errorId} role="alert">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {errorMessages.max('monthly income', MAX_INCOME)}. กรุณากรอกค่าที่ต่ำกว่า {formatCurrency(MAX_INCOME)}
          </AlertDescription>
        </Alert>
      )}

      {showValidation && hasWarning && (
        <div
          id={errorId}
          className="flex items-start gap-2 text-sm text-yellow-700 dark:text-yellow-500"
          role="alert"
          aria-live="polite"
        >
          <AlertCircle className="h-4 w-4 mt-0.5" />
          <span>
            รายได้น้อยกว่าค่าแนะนำ ({formatCurrency(MIN_RECOMMENDED_INCOME)}). กรอกข้อมูลเพื่อความแม่นยำ
          </span>
        </div>
      )}
    </div>
  );
}
