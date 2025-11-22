// T017: Success Message component

'use client';

import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SuccessMessageProps {
  message: string;
  className?: string;
}

/**
 * Success Message component
 * Displays success feedback to users
 * WCAG 4.1.3 Status Messages - Level AA
 */
export function SuccessMessage({ message, className }: SuccessMessageProps) {
  return (
    <div
      className={cn('rounded-md bg-green-50 dark:bg-green-900/20 p-3 mt-2', className)}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-2">
        <CheckCircle2
          className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-green-800 dark:text-green-200">{message}</p>
      </div>
    </div>
  );
}
