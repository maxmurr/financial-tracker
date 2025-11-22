// T065: Create OptimizationTips component
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ChevronDown, ChevronUp, TrendingUp, Wallet, Heart, Home, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/src/lib/utils';
import type { TaxTip } from '@/src/lib/types/tax';
import { useState } from 'react';
import { cn } from '@/src/lib/utils';

interface OptimizationTipsProps {
  tips: TaxTip[];
  showTotal?: boolean;
  collapsible?: boolean;
  sortByPriority?: boolean;
  showROI?: boolean;
  showIcons?: boolean;
}

export function OptimizationTips({
  tips,
  showTotal,
  collapsible,
  sortByPriority,
  showROI,
  showIcons
}: OptimizationTipsProps) {
  const [isExpanded, setIsExpanded] = useState(!collapsible);

  // Sort tips if requested
  const sortedTips = sortByPriority
    ? [...tips].sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      })
    : tips;

  // Calculate total potential savings
  const totalSavings = tips.reduce((sum, tip) => sum + tip.potentialSaving, 0);

  // Get icon for category
  const getIcon = (category: string) => {
    if (category.includes('กองทุน') || category.includes('fund')) return Wallet;
    if (category.includes('ประกัน') || category.includes('insurance')) return Heart;
    if (category.includes('ที่อยู่อาศัย') || category.includes('mortgage')) return Home;
    if (category.includes('บริจาค') || category.includes('donation')) return DollarSign;
    return TrendingUp;
  };

  const getPriorityColor = (priority: TaxTip['priority']) => {
    switch (priority) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
        return 'secondary';
    }
  };

  if (tips.length === 0) {
    return (
      <Card data-testid="optimization-tips">
        <CardHeader>
          <CardTitle>คำแนะนำการประหยัดภาษี</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p className="font-semibold">ไม่มีคำแนะนำ</p>
            <p className="text-sm mt-2">คุณใช้ค่าลดหย่อนอย่างเหมาะสมแล้ว</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="optimization-tips">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>คำแนะนำการประหยัดภาษี ({tips.length})</CardTitle>
          {collapsible && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <>
                  ซ่อน <ChevronUp className="ml-1 h-4 w-4" />
                </>
              ) : (
                <>
                  ดูรายละเอียด <ChevronDown className="ml-1 h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
        {showTotal && (
          <p className="text-sm text-muted-foreground mt-2">
            รวมการประหยัดภาษี: <span className="font-semibold text-primary">{formatCurrency(totalSavings)}</span>
          </p>
        )}
      </CardHeader>

      {isExpanded && (
        <CardContent>
          <ul className="space-y-4" role="list">
            {sortedTips.map((tip, index) => {
              const Icon = showIcons ? getIcon(tip.category) : null;
              const roi = showROI ? (tip.potentialSaving / tip.requiredContribution) * 100 : null;

              return (
                <li
                  key={index}
                  data-testid={`tip-${index}`}
                  className={cn(
                    'p-4 rounded-lg border-2 transition-colors',
                    `priority-${tip.priority}`,
                    tip.priority === 'high' && 'border-destructive/50 bg-destructive/10',
                    tip.priority === 'medium' && 'border-yellow-500/50 bg-yellow-500/10 dark:border-yellow-600/50 dark:bg-yellow-600/10',
                    tip.priority === 'low' && 'border-border bg-muted/50'
                  )}
                  role="listitem"
                >
                  <div className="flex items-start gap-3">
                    {showIcons && Icon && (
                      <div
                        data-testid={`icon-${tip.category.includes('กองทุน') ? 'fund' : tip.category.includes('ประกัน') ? 'insurance' : 'donation'}`}
                        className="mt-1"
                      >
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                    )}

                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold">{tip.category}</h4>
                        <Badge
                          variant={getPriorityColor(tip.priority)}
                          data-testid={`priority-${tip.priority}`}
                        >
                          {tip.priority === 'high' && 'สูง'}
                          {tip.priority === 'medium' && 'ปานกลาง'}
                          {tip.priority === 'low' && 'ต่ำ'}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground">{tip.suggestion}</p>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">เงินที่ต้องลงทุนเพิ่ม:</p>
                          <p className="font-semibold">{formatCurrency(tip.requiredContribution)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">ประหยัดภาษี:</p>
                          <p
                            className="font-semibold text-green-600 dark:text-green-400"
                            data-testid="potential-saving"
                          >
                            {formatCurrency(tip.potentialSaving)}
                          </p>
                        </div>
                      </div>

                      {showROI && roi !== null && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground">
                            ผลตอบแทนด้านภาษี: <span className="font-semibold">{roi.toFixed(1)}%</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      )}
    </Card>
  );
}
