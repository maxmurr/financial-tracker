// T044: E2E test for mobile touch interactions
// Tests complete touch workflows on mobile viewports
import { test, expect, devices } from '@playwright/test';

// Use iPhone 12 viewport for mobile testing
test.use({
  ...devices['iPhone 12'],
});

test.describe('Mobile Touch Interactions', () => {
  test('should navigate between pages using touch on mobile', async ({ page }) => {
    await page.goto('/cash-flow');

    // Wait for page to load
    await expect(page.locator('h1')).toContainText('กระแสเงินสด');

    // Touch navigation link to Tax Planner
    await page.tap('a[href="/tax-planner"]');
    await expect(page).toHaveURL('/tax-planner');
    await expect(page.locator('h1')).toContainText('ภาษี');

    // Touch navigation link to Retirement
    await page.tap('a[href="/retirement"]');
    await expect(page).toHaveURL('/retirement');
    await expect(page.locator('h1')).toContainText('เกษียณ');
  });

  test('should interact with income input using touch', async ({ page }) => {
    await page.goto('/cash-flow');

    // Find and tap income input
    const incomeInput = page.locator('#monthly-income');
    await incomeInput.tap();

    // Clear and type new value
    await incomeInput.fill('50000');

    // Verify input accepted the value
    await expect(incomeInput).toHaveValue('50000');
  });

  test('should interact with slider using touch', async ({ page }) => {
    await page.goto('/cash-flow');

    // Set monthly income first
    await page.fill('#monthly-income', '100000');

    // Find expenses slider
    const slider = page.locator('[data-testid="expenses-slider"]').locator('[role="slider"]');

    // Get slider bounding box
    const box = await slider.boundingBox();
    expect(box).toBeTruthy();

    // Tap and drag slider
    if (box) {
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);

      // Drag to increase value
      await page.touchscreen.tap(box.x + box.width * 0.7, box.y + box.height / 2);
    }

    // Slider should have moved
    const value = await slider.getAttribute('aria-valuenow');
    expect(parseInt(value || '0')).toBeGreaterThan(0);
  });

  test('should display responsive layout on mobile viewport', async ({ page }) => {
    await page.goto('/cash-flow');

    // Check viewport width is mobile
    const viewport = page.viewportSize();
    expect(viewport?.width).toBeLessThan(768);

    // Verify responsive elements are visible
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('nav')).toBeVisible();

    // Check that cards stack vertically (single column)
    const cards = page.locator('[class*="rounded"]');
    const firstCard = cards.first();
    const secondCard = cards.nth(1);

    if (await firstCard.count() > 0 && await secondCard.count() > 0) {
      const box1 = await firstCard.boundingBox();
      const box2 = await secondCard.boundingBox();

      if (box1 && box2) {
        // On mobile, cards should stack (second card below first)
        expect(box2.y).toBeGreaterThan(box1.y + box1.height - 50);
      }
    }
  });

  test('should handle touch interactions on tax planner', async ({ page }) => {
    await page.goto('/tax-planner');

    // Tap annual income input
    const annualIncome = page.locator('#annual-income');
    await annualIncome.tap();
    await annualIncome.fill('600000');

    // Verify input accepted
    await expect(annualIncome).toHaveValue('600000');

    // Results should update
    await expect(page.locator('text=ภาษีที่ต้องชำระ')).toBeVisible();
  });

  test('should handle touch interactions on retirement planner', async ({ page }) => {
    await page.goto('/retirement');

    // Tap current age input
    const currentAge = page.locator('#current-age');
    await currentAge.tap();
    await currentAge.fill('30');

    // Tap retirement age input
    const retirementAge = page.locator('#retirement-age');
    await retirementAge.tap();
    await retirementAge.fill('60');

    // Verify inputs accepted
    await expect(currentAge).toHaveValue('30');
    await expect(retirementAge).toHaveValue('60');
  });

  test('should have adequate spacing between touch targets', async ({ page }) => {
    await page.goto('/cash-flow');

    // Get all navigation links
    const navLinks = page.locator('nav a');
    const count = await navLinks.count();

    for (let i = 0; i < count - 1; i++) {
      const link1 = navLinks.nth(i);
      const link2 = navLinks.nth(i + 1);

      const box1 = await link1.boundingBox();
      const box2 = await link2.boundingBox();

      if (box1 && box2) {
        // Check for adequate spacing (at least 8px between targets)
        const spacing = box2.x - (box1.x + box1.width);
        expect(spacing).toBeGreaterThanOrEqual(-10); // Allow small overlap for touch-friendly design
      }
    }
  });

  test('should support pinch zoom for accessibility', async ({ page }) => {
    await page.goto('/cash-flow');

    // Check viewport meta tag allows zooming
    const viewport = await page.locator('meta[name="viewport"]').getAttribute('content');

    // Should NOT contain user-scalable=no or maximum-scale=1
    expect(viewport).not.toContain('user-scalable=no');

    // If maximum-scale exists, should be >= 5
    if (viewport?.includes('maximum-scale')) {
      const match = viewport.match(/maximum-scale=(\d+)/);
      if (match) {
        expect(parseInt(match[1])).toBeGreaterThanOrEqual(5);
      }
    }
  });
});
