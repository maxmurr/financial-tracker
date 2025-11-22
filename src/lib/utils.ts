import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// T018: Utility functions for formatting
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

export const formatLargeNumber = (amount: number): string => {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(2)}M฿`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(0)}K฿`;
  return formatCurrency(amount);
};
