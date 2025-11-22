// T063: Create loading spinner component with accessibility
'use client';

import { cn } from '@/src/lib/utils';
import { useReducedMotion } from '@/src/lib/hooks/useReducedMotion';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  'aria-label'?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-3',
};

export function Spinner({
  size = 'md',
  className,
  'aria-label': ariaLabel = 'Loading',
}: SpinnerProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-label={ariaLabel}
      aria-live="polite"
      className={cn('inline-block', className)}
    >
      <div
        className={cn(
          'rounded-full border-primary border-t-transparent',
          sizeClasses[size],
          // Disable animation if user prefers reduced motion
          !prefersReducedMotion && 'animate-spin'
        )}
      />
      <span className="sr-only">{ariaLabel}</span>
    </div>
  );
}
