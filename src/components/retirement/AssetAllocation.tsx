// T091: Create AssetAllocation component with percentage breakdown
// T040: Enhanced with keyboard controls and ARIA attributes
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { formatCurrency } from '@/src/lib/utils';

interface AssetAllocationProps {
  stocks: number;
  funds: number;
  cash: number;
  stockPercentage: number;
  fundPercentage: number;
  cashPercentage: number;
  onStocksChange: (value: number) => void;
  onFundsChange: (value: number) => void;
  onCashChange: (value: number) => void;
  disabled?: boolean;
}

export function AssetAllocation({
  stocks,
  funds,
  cash,
  stockPercentage,
  fundPercentage,
  cashPercentage,
  onStocksChange,
  onFundsChange,
  onCashChange,
  disabled,
}: AssetAllocationProps) {
  const total = stocks + funds + cash;
  const totalPercentage = stockPercentage + fundPercentage + cashPercentage;

  const handleStocksChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onStocksChange(Math.max(0, value));
  };

  const handleFundsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onFundsChange(Math.max(0, value));
  };

  const handleCashChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onCashChange(Math.max(0, value));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>การกระจายสินทรัพย์ (Asset Allocation)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="stocks" className="text-base">
            หุ้น (Stocks/Equities)
          </Label>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Input
                id="stocks"
                type="number"
                value={stocks === 0 ? '' : stocks}
                onChange={handleStocksChange}
                disabled={disabled}
                placeholder="0"
                min="0"
                step="1000"
                className="pr-12"
                data-testid="stocks-input"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                ฿
              </span>
            </div>
            <div className="w-20 text-right">
              <span className="text-sm font-medium">{stockPercentage.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="funds" className="text-base">
            กองทุน (RMF/SSF/PVD)
          </Label>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Input
                id="funds"
                type="number"
                value={funds === 0 ? '' : funds}
                onChange={handleFundsChange}
                disabled={disabled}
                placeholder="0"
                min="0"
                step="1000"
                className="pr-12"
                data-testid="funds-input"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                ฿
              </span>
            </div>
            <div className="w-20 text-right">
              <span className="text-sm font-medium">{fundPercentage.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="cash" className="text-base">
            เงินสด/ตราสารหนี้ (Cash/Fixed Income)
          </Label>
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Input
                id="cash"
                type="number"
                value={cash === 0 ? '' : cash}
                onChange={handleCashChange}
                disabled={disabled}
                placeholder="0"
                min="0"
                step="1000"
                className="pr-12"
                data-testid="cash-input"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                ฿
              </span>
            </div>
            <div className="w-20 text-right">
              <span className="text-sm font-medium">{cashPercentage.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="flex justify-between items-center">
            <span className="font-semibold">รวม (Total)</span>
            <div className="text-right">
              <p className="font-semibold">{formatCurrency(total)}</p>
              <p className="text-sm text-muted-foreground">{totalPercentage.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        {total > 0 && (
          <div className="space-y-2">
            <div
              className="h-4 w-full bg-gray-200 rounded-full overflow-hidden flex"
              role="img"
              aria-label={`Asset allocation breakdown: Stocks ${stockPercentage.toFixed(1)}%, Funds ${fundPercentage.toFixed(1)}%, Cash ${cashPercentage.toFixed(1)}%`}
            >
              {stockPercentage > 0 && (
                <div
                  style={{ width: `${stockPercentage}%` }}
                  className="bg-blue-500"
                  title={`หุ้น ${stockPercentage.toFixed(1)}%`}
                  aria-hidden="true"
                />
              )}
              {fundPercentage > 0 && (
                <div
                  style={{ width: `${fundPercentage}%` }}
                  className="bg-green-500"
                  title={`กองทุน ${fundPercentage.toFixed(1)}%`}
                  aria-hidden="true"
                />
              )}
              {cashPercentage > 0 && (
                <div
                  style={{ width: `${cashPercentage}%` }}
                  className="bg-gray-500"
                  title={`เงินสด ${cashPercentage.toFixed(1)}%`}
                  aria-hidden="true"
                />
              )}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 bg-blue-500 rounded-sm" aria-hidden="true"></span>
                หุ้น
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 bg-green-500 rounded-sm" aria-hidden="true"></span>
                กองทุน
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 bg-gray-500 rounded-sm" aria-hidden="true"></span>
                เงินสด
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
