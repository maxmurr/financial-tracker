// T015: Accessible Chart wrapper component

'use client';

import { useId } from 'react';
import { cn } from '@/src/lib/utils';

interface ChartDataItem {
  label: string;
  value: number;
  description?: string;
}

interface ChartWrapperProps {
  data: ChartDataItem[];
  title: string;
  children: React.ReactNode;
  formatValue?: (value: number) => string;
  className?: string;
}

/**
 * Accessible Chart Wrapper
 * Provides data table alternative for screen readers
 * WCAG 1.1.1 Non-text Content - Level A
 */
export function ChartWrapper({
  data,
  title,
  children,
  formatValue = (v) => v.toString(),
  className,
}: ChartWrapperProps) {
  const tableId = useId();
  const summaryId = useId();

  return (
    <div className={cn('relative', className)}>
      {/* Visual chart for sighted users */}
      <div aria-hidden="true" aria-labelledby={summaryId}>
        {children}
      </div>

      {/* Screen reader data table alternative */}
      <div className="sr-only">
        <table id={tableId}>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index}>
                <th scope="row">{row.label}</th>
                <td>{formatValue(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary announcement for screen readers */}
      <div id={summaryId} className="sr-only" aria-live="polite" aria-atomic="true">
        {`${title}: ${data.length} categories displayed`}
      </div>
    </div>
  );
}
