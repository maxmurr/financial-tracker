// T041: Create AllocationSlider component
// T037: Enhanced with keyboard navigation and ARIA attributes
// T065: Enhanced with real-time feedback and validation
'use client';

import { Slider } from '../ui/slider';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { formatCurrency } from '@/src/lib/utils';
import { AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { useState, useEffect } from 'react';

interface AllocationSliderProps {
  label: string;
  labelThai: string;
  value: number;
  maxValue: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  color?: string;
  testId?: string;
}

export function AllocationSlider({
  label,
  labelThai,
  value,
  maxValue,
  onChange,
  disabled,
  color = 'bg-primary',
  testId
}: AllocationSliderProps) {
  // T065: Track previous value for change indicator
  const [prevValue, setPrevValue] = useState(value);
  const [showChangeIndicator, setShowChangeIndicator] = useState(false);

  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
  const isExceeding = value > maxValue;

  // T065: Show change indicator when value changes
  useEffect(() => {
    if (value !== prevValue) {
      setShowChangeIndicator(true);
      setPrevValue(value);

      const timer = setTimeout(() => {
        setShowChangeIndicator(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [value, prevValue]);

  const handleSliderChange = (values: number[]) => {
    onChange(values[0]);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value) || 0;
    onChange(Math.max(0, Math.min(newValue, maxValue)));
  };

  const inputId = `allocation-${testId || label.toLowerCase().replace(/\s+/g, '-')}`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;

  return (
    <div
      className="space-y-3"
      role="group"
      aria-labelledby={`${inputId}-label`}
      aria-describedby={[descriptionId, isExceeding ? errorId : undefined].filter(Boolean).join(' ')}
    >
      <div className="flex items-center justify-between">
        <Label
          id={`${inputId}-label`}
          htmlFor={inputId}
          className="text-base font-medium"
        >
          {labelThai} ({label})
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id={inputId}
            type="number"
            value={value || ''}
            onChange={handleInputChange}
            disabled={disabled}
            min="0"
            max={maxValue}
            step="1000"
            className={`w-32 text-right ${isExceeding ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
            data-testid={testId}
            aria-label={`${labelThai} amount`}
            aria-describedby={[descriptionId, isExceeding ? errorId : undefined].filter(Boolean).join(' ')}
            aria-invalid={isExceeding}
          />
          <span className="text-sm text-muted-foreground w-6" aria-hidden="true">฿</span>
        </div>
      </div>

      <Slider
        value={[value]}
        onValueChange={handleSliderChange}
        max={maxValue}
        step={1000}
        disabled={disabled}
        className="w-full"
        data-testid={`${testId}-slider`}
        aria-label={`${labelThai} slider`}
      />

      {/* T065: Real-time feedback with change indicators */}
      <div
        id={descriptionId}
        className="flex items-center justify-between text-sm"
        aria-live="polite"
      >
        <span className={`flex items-center gap-1 ${isExceeding ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>
          {formatCurrency(value)}
          {/* T065: Show trend indicator when value changes */}
          {showChangeIndicator && value > prevValue && (
            <TrendingUp className="h-3 w-3 text-green-600 animate-pulse" aria-hidden="true" />
          )}
          {showChangeIndicator && value < prevValue && (
            <TrendingDown className="h-3 w-3 text-red-600 animate-pulse" aria-hidden="true" />
          )}
        </span>
        <span className={isExceeding ? 'text-red-600 font-semibold' : 'text-muted-foreground'}>
          {percentage.toFixed(1)}% ของรายได้
        </span>
      </div>

      {/* T065: Validation message for exceeding max */}
      {isExceeding && (
        <div
          id={errorId}
          className="flex items-start gap-2 text-sm text-red-600"
          role="alert"
          aria-live="assertive"
        >
          <AlertCircle className="h-4 w-4 mt-0.5" />
          <span>
            เกินรายได้ {formatCurrency(value - maxValue)}! กรุณาปรับให้ไม่เกิน {formatCurrency(maxValue)}
          </span>
        </div>
      )}
    </div>
  );
}
