// T062: Create TaxBracketTable component displaying Thai brackets
// T039: Enhanced with keyboard navigation and ARIA attributes
'use client';

import { TAX_BRACKETS } from '@/src/lib/constants/thaiTax';
import { formatCurrency } from '@/src/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { cn } from '@/src/lib/utils';

interface TaxBracketTableProps {
  netIncome?: number;
  showExamples?: boolean;
}

export function TaxBracketTable({ netIncome, showExamples }: TaxBracketTableProps) {
  // Determine which bracket the net income falls into
  const getCurrentBracket = (income: number) => {
    for (let i = 0; i < TAX_BRACKETS.length; i++) {
      if (income >= TAX_BRACKETS[i].min && income <= TAX_BRACKETS[i].max) {
        return i;
      }
    }
    return -1;
  };

  const currentBracket = netIncome ? getCurrentBracket(netIncome) : -1;

  return (
    <div className="space-y-4" data-testid="tax-bracket-table">
      <h3
        id="tax-brackets-heading"
        className="text-lg font-semibold"
      >
        อัตราภาษีเงินได้บุคคลธรรมดา (Thai Tax Brackets 2025)
      </h3>

      {/* T054: Responsive table with horizontal scroll on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <Table aria-labelledby="tax-brackets-heading">
        <TableHeader>
          <TableRow>
            <TableHead>รายได้สุทธิ (Net Income)</TableHead>
            <TableHead className="text-right">อัตราภาษี (Tax Rate)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TAX_BRACKETS.map((bracket, index) => {
            const isCurrentBracket = currentBracket === index && netIncome && netIncome > 0;

            return (
              <TableRow
                key={index}
                data-testid={`bracket-${bracket.rate * 100}`}
                className={cn(
                  isCurrentBracket && 'bg-primary/10 font-semibold highlighted'
                )}
                aria-current={isCurrentBracket ? 'true' : undefined}
                aria-label={
                  isCurrentBracket
                    ? `Current tax bracket: ${bracket.rate * 100}% for income ${formatCurrency(bracket.min)} to ${bracket.max === Infinity ? 'and above' : formatCurrency(bracket.max)}`
                    : undefined
                }
              >
                <TableCell>
                  {bracket.max === Infinity
                    ? `${formatCurrency(bracket.min)} ขึ้นไป`
                    : `${formatCurrency(bracket.min)} - ${formatCurrency(bracket.max)}`}
                </TableCell>
                <TableCell className="text-right">
                  {bracket.rate * 100}%
                  {isCurrentBracket && (
                    <span className="sr-only"> (อัตราภาษีปัจจุบันของคุณ)</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>

      {showExamples && (
        <div className="mt-4 p-4 bg-muted rounded-lg" data-testid="tax-example">
          <h4 className="font-semibold mb-2">ตัวอย่างการคำนวณ</h4>
          <p className="text-sm text-muted-foreground">
            รายได้สุทธิ 500,000฿ จะเสียภาษี:
          </p>
          <ul className="text-sm space-y-1 mt-2">
            <li>• 0-150,000฿ × 0% = 0฿</li>
            <li>• 150,001-300,000฿ × 5% = 7,500฿</li>
            <li>• 300,001-500,000฿ × 10% = 20,000฿</li>
            <li className="font-semibold mt-2">รวมภาษี = 27,500฿</li>
          </ul>
        </div>
      )}
    </div>
  );
}
