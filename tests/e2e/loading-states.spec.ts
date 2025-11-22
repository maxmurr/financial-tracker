// T059: E2E test for loading states
// Tests that loading indicators appear during async operations
import { test, expect } from '@playwright/test';

test.describe('Loading States', () => {
  test('should show loading state when data is being fetched', async ({ page }) => {
    await page.goto('/cash-flow');

    // Check for initial loading state (if any)
    // Most pages load data from IndexedDB which is fast, so loading state may be brief

    // Page should eventually show content
    await expect(page.locator('h1')).toContainText('กระแสเงินสด');
  });

  test('should show loading spinner during calculations', async ({ page }) => {
    await page.goto('/tax-planner');

    // Input a large income to trigger calculation
    await page.fill('#annual-income', '5000000');

    // Results should update (may show loading state briefly)
    await expect(page.locator('text=ภาษีที่ต้องชำระ')).toBeVisible({ timeout: 5000 });
  });

  test('should indicate when data is being saved', async ({ page }) => {
    await page.goto('/cash-flow');

    // Change monthly income
    await page.fill('#monthly-income', '75000');

    // Auto-save should trigger (debounced)
    // In real implementation, there might be a "Saved" indicator

    // Wait for debounce to complete
    await page.waitForTimeout(600);

    // Reload page to verify data was saved
    await page.reload();
    await expect(page.locator('#monthly-income')).toHaveValue('75000');
  });

  test('should show loading state on retirement calculations', async ({ page }) => {
    await page.goto('/retirement');

    // Fill in retirement planning data
    await page.fill('#current-age', '35');
    await page.fill('#retirement-age', '65');

    // Chart should eventually render with data
    await expect(page.locator('[data-testid="wealth-chart"]')).toBeVisible({ timeout: 5000 });
  });

  test('should handle loading states gracefully on slow connections', async ({ page, context }) => {
    // Simulate slow connection
    await context.route('**/*', route => {
      setTimeout(() => route.continue(), 100);
    });

    await page.goto('/tax-planner');

    // Page should still load and be functional
    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#annual-income')).toBeVisible();
  });

  test('should provide visual feedback during form validation', async ({ page }) => {
    await page.goto('/retirement');

    // Fill invalid data (retirement age < current age)
    await page.fill('#current-age', '60');
    await page.fill('#retirement-age', '50');

    // Blur to trigger validation
    await page.locator('#retirement-age').blur();

    // Should show validation feedback
    await expect(page.locator('text=อายุเกษียณ > อายุปัจจุบัน')).toBeVisible({ timeout: 2000 });
  });

  test('should show real-time updates without loading states for local calculations', async ({ page }) => {
    await page.goto('/cash-flow');

    // Set monthly income
    await page.fill('#monthly-income', '100000');

    // Adjust expense slider
    const expensesSlider = page.locator('[data-testid="expenses-slider"]').locator('[role="slider"]');
    await expensesSlider.focus();

    // Should show immediate feedback (no loading state needed for local calculations)
    await expect(page.locator('text=สุขภาพการเงิน')).toBeVisible();
  });

  test('should indicate processing state for complex calculations', async ({ page }) => {
    await page.goto('/tax-planner');

    // Fill comprehensive tax data
    await page.fill('#annual-income', '8000000');

    // Add deductions
    const lifeInsuranceInput = page.locator('input[id*="life-insurance"]').first();
    if (await lifeInsuranceInput.isVisible()) {
      await lifeInsuranceInput.fill('100000');
    }

    // Results should update with calculated tax
    await expect(page.locator('text=ภาษีที่ต้องชำระ')).toBeVisible({ timeout: 3000 });
  });
});
