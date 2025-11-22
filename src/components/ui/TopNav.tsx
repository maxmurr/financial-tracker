'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/src/lib/utils';

export function TopNav() {
  const pathname = usePathname();

  const navItems = [
    {
      href: '/cash-flow',
      label: 'กระแสเงินสด',
      labelEn: 'Cash Flow',
      icon: '💰',
    },
    {
      href: '/tax-planner',
      label: 'วางแผนภาษี',
      labelEn: 'Tax Planner',
      icon: '📊',
    },
    {
      href: '/retirement',
      label: 'วางแผนเกษียณ',
      labelEn: 'Retirement',
      icon: '🏖️',
    },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-14 md:h-16 items-center justify-between">
          {/* Logo/Title - Responsive */}
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base md:text-lg font-bold">
              <span className="hidden sm:inline">แผนการเงินและภาษี</span>
              <span className="sm:hidden">การเงิน</span>
            </h1>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors',
                    'hover:bg-accent hover:text-accent-foreground',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="text-base sm:text-lg" aria-hidden="true">{item.icon}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.labelEn}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
