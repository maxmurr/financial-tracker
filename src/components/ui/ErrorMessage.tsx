// T016: Error Message component

'use client';

import { AlertCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { interpolateValues, type ValidationError } from '@/src/lib/validation/errorMessages';

interface ErrorMessageProps {
  error: ValidationError;
  values?: Record<string, string | number>;
  className?: string;
}

/**
 * Error Message component with actionable guidance
 * Displays validation errors with suggestions for fixing
 * WCAG 3.3.1 Error Identification & 3.3.3 Error Suggestion - Level A & AA
 */
export function ErrorMessage({ error, values, className }: ErrorMessageProps) {
  const interpolatedAction = interpolateValues(error.action, values);
  const interpolatedSuggestion = error.suggestion
    ? interpolateValues(error.suggestion, values)
    : null;

  return (
    <div
      className={cn('rounded-md bg-destructive/10 p-3 mt-2', className)}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" aria-hidden="true" />
        <div className="flex-1">
          <p className="text-sm font-medium text-destructive">{error.text}</p>
          <p className="text-sm text-destructive/80 mt-1">{interpolatedAction}</p>
          {interpolatedSuggestion && (
            <p className="text-sm text-muted-foreground mt-1">
              💡 {interpolatedSuggestion}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
