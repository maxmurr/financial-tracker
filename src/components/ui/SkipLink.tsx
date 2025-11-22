// T013: Skip Link component for accessibility

'use client';

import Link from 'next/link';
import { cn } from '@/src/lib/utils';

interface SkipLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Skip Link component for keyboard navigation
 * Allows users to skip to main content, bypassing navigation
 * WCAG 2.4.1 Bypass Blocks - Level A
 */
export function SkipLink({ href, children, className }: SkipLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'skip-link',
        'bg-primary text-primary-foreground',
        'px-4 py-2 rounded-md font-medium',
        'focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50',
        className
      )}
    >
      {children}
    </Link>
  );
}
