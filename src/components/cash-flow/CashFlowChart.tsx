// T043: Migrated to shadcn charts - uses design system colors only
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { PieChart, Pie, Cell } from 'recharts';
import type { CashFlowMetrics } from '@/src/lib/types/cashFlow';
import { formatCurrency } from '@/src/lib/utils';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/src/components/ui/chart';

interface CashFlowChartProps {
  metrics: CashFlowMetrics | null;
}

const chartConfig = {
  expenses: {
    label: 'ค่าใช้จ่าย (Expenses)',
    color: 'hsl(var(--chart-1))',
  },
  debt: {
    label: 'หนี้สิน (Debt)',
    color: 'hsl(var(--chart-4))',
  },
  investments: {
    label: 'การออม/ลงทุน (Savings)',
    color: 'hsl(var(--chart-2))',
  },
  remaining: {
    label: 'เงินคงเหลือ (Remaining)',
    color: 'hsl(var(--chart-5))',
  },
} satisfies ChartConfig;

export function CashFlowChart({ metrics }: CashFlowChartProps) {
  if (!metrics || metrics.monthlyIncome === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>การจัดสรรเงิน (Allocation Breakdown)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            กรอกข้อมูลรายได้เพื่อดูแผนภูมิ
          </p>
        </CardContent>
      </Card>
    );
  }

  const { expenses, debt, investments, remainingCash } = metrics;

  const chartData = [
    {
      category: 'expenses',
      value: expenses,
      fill: 'var(--color-expenses)',
    },
    {
      category: 'debt',
      value: debt,
      fill: 'var(--color-debt)',
    },
    {
      category: 'investments',
      value: investments,
      fill: 'var(--color-investments)',
    },
    {
      category: 'remaining',
      value: Math.max(0, remainingCash),
      fill: 'var(--color-remaining)',
    },
  ].filter(item => item.value > 0);

  return (
    <Card data-testid="cash-flow-chart">
      <CardHeader>
        <CardTitle>การจัดสรรเงิน (Allocation Breakdown)</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[450px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name) => (
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{chartConfig[name as keyof typeof chartConfig]?.label}</span>
                      <span className="text-sm font-semibold">{formatCurrency(value as number)}</span>
                      <span className="text-xs text-muted-foreground">
                        {((value as number / metrics.monthlyIncome) * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="category"
              innerRadius="45%"
              outerRadius="80%"
              paddingAngle={2}
              label={({ percent }) =>
                percent > 0.05 ? `${(percent * 100).toFixed(1)}%` : ''
              }
              labelLine={false}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <ChartLegend
              content={({ payload }) => (
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {payload?.map((entry, index) => {
                    const dataPoint = chartData.find(d => d.category === entry.value);
                    const percentage = dataPoint ? ((dataPoint.value / metrics.monthlyIncome) * 100).toFixed(1) : '0';
                    // Extract just the Thai text before the English part
                    const label = chartConfig[entry.value as keyof typeof chartConfig]?.label?.toString() || '';
                    const thaiLabel = label.split('(')[0].trim();
                    return (
                      <div
                        key={`legend-${index}`}
                        className="flex items-center justify-between gap-2 p-1.5 rounded-md hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-xs font-medium truncate">
                            {thaiLabel}
                          </span>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs font-semibold">{formatCurrency(dataPoint?.value || 0)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            />
          </PieChart>
        </ChartContainer>

        {remainingCash < 0 && (
          <div className="mt-4 bg-destructive/10 p-3 rounded-lg border border-destructive/20">
            <p className="text-sm font-medium text-destructive">
              ⚠️ การจัดสรรเกินรายได้ {formatCurrency(Math.abs(remainingCash))}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
