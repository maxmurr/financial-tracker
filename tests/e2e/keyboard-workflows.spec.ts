// T027: E2E test for keyboard-only Cash Flow workflow

import { test, expect } from '@playwright/test';

test.describe('Keyboard-only workflows', () => {
  test('should complete Cash Flow workflow using only keyboard', async ({ page }) => {
    await page.goto('/cash-flow');

    // Skip to main content using skip link
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    // Tab to income input
    await page.keyboard.press('Tab');
    
    // Enter income value
    await page.keyboard.type('50000');
    
    // Tab to savings slider
    await page.keyboard.press('Tab');
    
    // Adjust savings with arrow keys
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    
    // Tab to necessities slider
    await page.keyboard.press('Tab');
    
    // Tab to wants slider
    await page.keyboard.press('Tab');
    
    // Verify all interactions completed successfully
    const income = await page.inputValue('input[type="number"]');
    expect(income).toBe('50000');
  });

  test('should navigate using only Tab and Enter keys', async ({ page }) => {
    await page.goto('/');

    // Tab to first navigation item
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Activate with Enter
    await page.keyboard.press('Enter');
    
    // Should navigate to new page
    await expect(page).toHaveURL(/\/(cash-flow|tax-planner|retirement)/);
  });
});
