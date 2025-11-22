// T090: Migrated to shadcn charts - uses design system colors only
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import type { WealthDataPoint } from '@/src/lib/types/retirement';
import { formatLargeNumber } from '@/src/lib/utils';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/src/components/ui/chart';

interface WealthChartProps {
  wealthTimeline: WealthDataPoint[];
  retirementAge: number;
}

const chartConfig = {
  wealth: {
    label: 'ทรัพย์สินสะสม',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export function WealthChart({ wealthTimeline, retirementAge }: WealthChartProps) {
  if (!wealthTimeline || wealthTimeline.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>กราฟแสดงการสะสมทรัพย์สิน (Wealth Accumulation)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            กรอกข้อมูลเพื่อดูการคาดการณ์
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxWealth = Math.max(...wealthTimeline.map((d) => d.wealth));
  const yAxisMax = Math.ceil(maxWealth * 1.1 / 1000000) * 1000000;

  return (
    <Card data-testid="wealth-chart">
      <CardHeader>
        <CardTitle>กราฟแสดงการสะสมทรัพย์สิน (Wealth Accumulation)</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[350px] sm:min-h-[450px] w-full">
          <LineChart
            data={wealthTimeline}
            margin={{ top: 30, right: 5, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" className="stroke-border opacity-50" />
            <XAxis
              dataKey="age"
              label={{
                value: 'อายุ (ปี)',
                position: 'insideBottom',
                offset: -10,
                style: { fontSize: '14px', fontWeight: 500 }
              }}
              tick={{ fontSize: 12 }}
              className="text-muted-foreground"
            />
            <YAxis
              domain={[0, yAxisMax]}
              tickFormatter={(value) => {
                if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                return value.toString();
              }}
              label={{
                value: 'ทรัพย์สิน (บาท)',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: '12px', fontWeight: 500 }
              }}
              tick={{ fontSize: 11 }}
              width={60}
              className="text-muted-foreground"
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name, item) => {
                    const data = item.payload as WealthDataPoint;
                    return (
                      <div className="flex flex-col gap-2 min-w-[200px]">
                        <div className="font-semibold text-base">อายุ {data.age} ปี</div>
                        <div className="space-y-1">
                          <div className="text-sm text-muted-foreground">ปี พ.ศ. {data.year}</div>
                          <div className="text-lg font-bold text-primary">
                            {formatLargeNumber(data.wealth)}
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                data.phase === 'accumulation' ? 'bg-chart-2' : 'bg-chart-5'
                              }`}
                            />
                            <span className="text-xs font-medium capitalize">
                              {data.phase === 'accumulation' ? 'ช่วงสะสม' : 'ช่วงเบิกใช้'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
              }
            />
            <ReferenceLine
              x={retirementAge}
              stroke="hsl(var(--chart-1))"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{
                value: `เกษียณอายุ ${retirementAge} ปี`,
                position: 'top',
                fill: 'hsl(var(--chart-1))',
                fontSize: 12,
                fontWeight: 600,
              }}
            />
            <Line
              type="monotone"
              dataKey="wealth"
              stroke="var(--color-wealth)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 8, strokeWidth: 2 }}
              name="wealth"
            />
          </LineChart>
        </ChartContainer>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/50">
            <div className="w-8 h-1 rounded-full" style={{ backgroundColor: 'hsl(var(--chart-2))' }}></div>
            <span className="font-medium">ทรัพย์สินสะสม</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/50">
            <div className="w-8 h-1 border-dashed border-2 rounded-full" style={{ borderColor: 'hsl(var(--chart-1))' }}></div>
            <span className="font-medium">อายุเกษียณ</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
