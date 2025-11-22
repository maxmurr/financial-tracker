// T087: Create AgeInputs component with validation
// T068: Enhanced with better validation messages and ARIA live regions
'use client';

import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Alert, AlertDescription } from '../ui/alert';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AgeInputsProps {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  onCurrentAgeChange: (value: number) => void;
  onRetirementAgeChange: (value: number) => void;
  onLifeExpectancyChange: (value: number) => void;
  disabled?: boolean;
}

export function AgeInputs({
  currentAge,
  retirementAge,
  lifeExpectancy,
  onCurrentAgeChange,
  onRetirementAgeChange,
  onLifeExpectancyChange,
  disabled,
}: AgeInputsProps) {
  const handleCurrentAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      onCurrentAgeChange(value);
    } else if (e.target.value === '') {
      onCurrentAgeChange(18); // Default when empty
    }
  };

  const handleCurrentAgeBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 18;
    onCurrentAgeChange(Math.max(18, Math.min(100, value)));
  };

  const handleRetirementAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      onRetirementAgeChange(value);
    } else if (e.target.value === '') {
      onRetirementAgeChange(currentAge + 1);
    }
  };

  const handleRetirementAgeBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || currentAge + 1;
    onRetirementAgeChange(Math.max(currentAge + 1, Math.min(100, value)));
  };

  const handleLifeExpectancyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      onLifeExpectancyChange(value);
    } else if (e.target.value === '') {
      onLifeExpectancyChange(retirementAge + 1);
    }
  };

  const handleLifeExpectancyBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || retirementAge + 1;
    onLifeExpectancyChange(Math.max(retirementAge + 1, Math.min(120, value)));
  };

  const isRetirementAgeValid = retirementAge > currentAge;
  const isLifeExpectancyValid = lifeExpectancy > retirementAge;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="current-age" className="text-base font-semibold">
          อายุปัจจุบัน (Current Age)
        </Label>
        <Input
          id="current-age"
          type="number"
          value={currentAge}
          onChange={handleCurrentAgeChange}
          onBlur={handleCurrentAgeBlur}
          disabled={disabled}
          min="18"
          max="100"
          step="1"
          className="text-lg"
          data-testid="current-age"
        />
        <p className="text-sm text-muted-foreground">อายุ 18-100 ปี</p>
      </div>

      {/* T068: Retirement Age with enhanced validation */}
      <div className="space-y-2">
        <Label htmlFor="retirement-age" className="text-base font-semibold">
          อายุเกษียณ (Retirement Age)
        </Label>
        <Input
          id="retirement-age"
          type="number"
          value={retirementAge}
          onChange={handleRetirementAgeChange}
          onBlur={handleRetirementAgeBlur}
          disabled={disabled}
          min={currentAge + 1}
          max="100"
          step="1"
          className={`text-lg ${!isRetirementAgeValid ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
          data-testid="retirement-age"
          aria-invalid={!isRetirementAgeValid}
          aria-describedby={!isRetirementAgeValid ? 'retirement-age-error' : undefined}
        />
        {!isRetirementAgeValid && (
          <Alert variant="destructive" id="retirement-age-error" role="alert">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              อายุเกษียณต้องมากกว่าอายุปัจจุบัน ({currentAge} ปี). กรุณากรอกอายุที่มากกว่า {currentAge} ปี
            </AlertDescription>
          </Alert>
        )}
        {isRetirementAgeValid && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 text-green-600" aria-hidden="true" />
            <span>เกษียณในอีก {retirementAge - currentAge} ปี</span>
          </div>
        )}
      </div>

      {/* T068: Life Expectancy with enhanced validation */}
      <div className="space-y-2">
        <Label htmlFor="life-expectancy" className="text-base font-semibold">
          อายุขัย (Life Expectancy)
        </Label>
        <Input
          id="life-expectancy"
          type="number"
          value={lifeExpectancy}
          onChange={handleLifeExpectancyChange}
          onBlur={handleLifeExpectancyBlur}
          disabled={disabled}
          min={retirementAge + 1}
          max="120"
          step="1"
          className={`text-lg ${!isLifeExpectancyValid ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
          data-testid="life-expectancy"
          aria-invalid={!isLifeExpectancyValid}
          aria-describedby={!isLifeExpectancyValid ? 'life-expectancy-error' : 'life-expectancy-help'}
        />
        {!isLifeExpectancyValid && (
          <Alert variant="destructive" id="life-expectancy-error" role="alert">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              อายุขัยต้องมากกว่าอายุเกษียณ ({retirementAge} ปี). กรุณากรอกอายุที่มากกว่า {retirementAge} ปี
            </AlertDescription>
          </Alert>
        )}
        {isLifeExpectancyValid && (
          <div id="life-expectancy-help" className="flex items-center gap-1 text-sm text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 text-green-600" aria-hidden="true" />
            <span>ระยะเวลาเกษียณ: {lifeExpectancy - retirementAge} ปี</span>
          </div>
        )}
      </div>
    </div>
  );
}
