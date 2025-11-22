import { z } from 'zod';

// T011: Define TypeScript interfaces for Cash Flow
export interface CashFlowProfile {
  id: string;
  userId: string;
  monthlyIncome: number;
  expenses: number;
  debt: number;
  investments: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CashFlowMetrics extends CashFlowProfile {
  remainingCash: number;
  financialHealthScore: number;
  debtToEquityRatio: number;
  savingRatio: number;
  healthCategory: 'Excellent' | 'Good' | 'Fair' | 'Poor';
}

// T014: Create Zod validation schema for Cash Flow
export const cashFlowSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().default('default'),
  monthlyIncome: z.number().positive().max(10000000),
  expenses: z.number().nonnegative(),
  debt: z.number().nonnegative(),
  investments: z.number().nonnegative(),
  createdAt: z.date(),
  updatedAt: z.date()
}).refine(
  (data) => data.expenses + data.debt + data.investments <= data.monthlyIncome,
  { message: 'รวมค่าใช้จ่ายเกินรายได้ (Total allocations exceed income)', path: ['expenses'] }
);

export type CashFlowInput = z.infer<typeof cashFlowSchema>;
