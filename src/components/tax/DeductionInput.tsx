// T063: Create DeductionInput component group
'use client';

import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { AlertCircle } from 'lucide-react';
import { TAX_LIMITS } from '@/src/lib/constants/thaiTax';
import { formatCurrency } from '@/src/lib/utils';

interface DeductionValues {
  spouseCount?: 0 | 1;
  childCount?: number;
  lifeInsurance?: number;
  healthInsurance?: number;
  providentFund?: number;
  rmf?: number;
  ssf?: number;
  socialSecurity?: number;
  elderlyCare?: number;
  mortgageInterest?: number;
  donations?: number;
}

interface DeductionInputProps {
  values: DeductionValues;
  onChange: (values: DeductionValues) => void;
  showSummary?: boolean;
}

export function DeductionInput({ values, onChange, showSummary }: DeductionInputProps) {
  const handleChange = (field: keyof DeductionValues, value: number | string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
    onChange({ ...values, [field]: Math.max(0, numValue) });
  };

  // Calculate warnings
  const warnings = [];

  if ((values.lifeInsurance || 0) > TAX_LIMITS.lifeInsurance) {
    warnings.push({
      field: 'lifeInsurance',
      message: `ประกันชีวิตเกิน ${formatCurrency(TAX_LIMITS.lifeInsurance)}`,
    });
  }

  const totalFunds = (values.providentFund || 0) + (values.rmf || 0) + (values.ssf || 0);
  if (totalFunds > TAX_LIMITS.providentFund) {
    warnings.push({
      field: 'funds',
      message: `รวมกองทุนเกิน ${formatCurrency(TAX_LIMITS.providentFund)}`,
    });
  }

  if ((values.elderlyCare || 0) > TAX_LIMITS.elderCare) {
    warnings.push({
      field: 'elderlyCare',
      message: `ค่าดูแลผู้สูงอายุเกิน ${formatCurrency(TAX_LIMITS.elderCare)}`,
    });
  }

  if ((values.mortgageInterest || 0) > TAX_LIMITS.mortgageInterest) {
    warnings.push({
      field: 'mortgageInterest',
      message: `ดอกเบี้ยที่อยู่อาศัยเกิน ${formatCurrency(TAX_LIMITS.mortgageInterest)}`,
    });
  }

  // Calculate total deductions for summary
  const totalDeductions = 60000 + // Personal
    (values.spouseCount || 0) * 60000 +
    (values.childCount || 0) * 30000 +
    Math.min(values.lifeInsurance || 0, TAX_LIMITS.lifeInsurance) +
    (values.healthInsurance || 0) +
    Math.min(totalFunds, TAX_LIMITS.providentFund) +
    (values.socialSecurity || 0) +
    Math.min(values.elderlyCare || 0, TAX_LIMITS.elderCare) +
    Math.min(values.mortgageInterest || 0, TAX_LIMITS.mortgageInterest) +
    (values.donations || 0);

  return (
    <div className="space-y-6">
      {/* Family Deductions */}
      <div className="space-y-4" data-testid="family-deductions-group">
        <h3 className="text-lg font-semibold">ค่าลดหย่อนครอบครัว</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="spouse-count">คู่สมรส (Spouse)</Label>
            <Select
              value={String(values.spouseCount || 0)}
              onValueChange={(v) => handleChange('spouseCount', parseInt(v) as 0 | 1)}
            >
              <SelectTrigger data-testid="spouse-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">0</SelectItem>
                <SelectItem value="1">1</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">60,000฿ ต่อคน</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="child-count">จำนวนบุตร (Children)</Label>
            <Input
              id="child-count"
              type="number"
              value={values.childCount || 0}
              onChange={(e) => handleChange('childCount', e.target.value)}
              min="0"
              max="20"
              data-testid="child-count-input"
            />
            <p className="text-xs text-muted-foreground">30,000฿ ต่อคน (สูงสุด 500,000฿)</p>
          </div>
        </div>
      </div>

      {/* Insurance Deductions */}
      <div className="space-y-4" data-testid="insurance-deductions-group">
        <h3 className="text-lg font-semibold">ค่าลดหย่อนประกัน</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="life-insurance">ประกันชีวิต (Life Insurance)</Label>
            <Input
              id="life-insurance"
              type="number"
              value={values.lifeInsurance || 0}
              onChange={(e) => handleChange('lifeInsurance', e.target.value)}
              min="0"
              data-testid="life-insurance-input"
            />
            <p className="text-xs text-muted-foreground">สูงสุด 100,000฿</p>
            {(values.lifeInsurance || 0) > TAX_LIMITS.lifeInsurance && (
              <Alert variant="destructive" data-testid="life-insurance-warning">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>เกิน 100,000฿</AlertDescription>
              </Alert>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="health-insurance">ประกันสุขภาพ (Health Insurance)</Label>
            <Input
              id="health-insurance"
              type="number"
              value={values.healthInsurance || 0}
              onChange={(e) => handleChange('healthInsurance', e.target.value)}
              min="0"
              data-testid="health-insurance-input"
            />
            <p className="text-xs text-muted-foreground">ไม่จำกัด</p>
          </div>
        </div>
      </div>

      {/* Fund Deductions */}
      <div className="space-y-4" data-testid="fund-deductions-group">
        <h3 className="text-lg font-semibold">ค่าลดหย่อนกองทุน</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="provident-fund">กองทุนสำรองเลี้ยงชีพ (Provident Fund)</Label>
            <Input
              id="provident-fund"
              type="number"
              value={values.providentFund || 0}
              onChange={(e) => handleChange('providentFund', e.target.value)}
              min="0"
              data-testid="provident-fund-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rmf">RMF</Label>
            <Input
              id="rmf"
              type="number"
              value={values.rmf || 0}
              onChange={(e) => handleChange('rmf', e.target.value)}
              min="0"
              data-testid="rmf-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ssf">SSF</Label>
            <Input
              id="ssf"
              type="number"
              value={values.ssf || 0}
              onChange={(e) => handleChange('ssf', e.target.value)}
              min="0"
              data-testid="ssf-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="social-security">ประกันสังคม (Social Security)</Label>
            <Input
              id="social-security"
              type="number"
              value={values.socialSecurity || 0}
              onChange={(e) => handleChange('socialSecurity', e.target.value)}
              min="0"
              data-testid="social-security-input"
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          รวม Provident Fund + RMF + SSF สูงสุด 500,000฿
        </p>
        {totalFunds > TAX_LIMITS.providentFund && (
          <Alert variant="destructive" data-testid="funds-warning">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>รวมกองทุนเกิน 500,000฿</AlertDescription>
          </Alert>
        )}
      </div>

      {/* Other Deductions */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">ค่าลดหย่อนอื่นๆ</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="elderly-care">ดูแลผู้สูงอายุ (Elderly Care)</Label>
            <Input
              id="elderly-care"
              type="number"
              value={values.elderlyCare || 0}
              onChange={(e) => handleChange('elderlyCare', e.target.value)}
              min="0"
              data-testid="elderly-care-input"
            />
            <p className="text-xs text-muted-foreground">สูงสุด 200,000฿</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mortgage-interest">ดอกเบี้ยที่อยู่อาศัย (Mortgage Interest)</Label>
            <Input
              id="mortgage-interest"
              type="number"
              value={values.mortgageInterest || 0}
              onChange={(e) => handleChange('mortgageInterest', e.target.value)}
              min="0"
              data-testid="mortgage-interest-input"
            />
            <p className="text-xs text-muted-foreground">สูงสุด 100,000฿</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="donations">เงินบริจาค (Donations)</Label>
            <Input
              id="donations"
              type="number"
              value={values.donations || 0}
              onChange={(e) => handleChange('donations', e.target.value)}
              min="0"
              data-testid="donations-input"
            />
            <p className="text-xs text-muted-foreground">สูงสุด 10% ของรายได้สุทธิ</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      {showSummary && (
        <div className="p-4 bg-muted rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-semibold">รวมค่าลดหย่อน:</span>
            <span className="text-lg font-bold" data-testid="deduction-total">
              {formatCurrency(totalDeductions)}
            </span>
          </div>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((warning, i) => (
            <Alert key={i} variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{warning.message}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}
    </div>
  );
}
