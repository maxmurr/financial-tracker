// T031: E2E test for complete cash flow user journey
import { test, expect } from '@playwright/test';

test.describe('Cash Flow Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cash-flow');
  });

  test('should display the cash flow page with all components', async ({ page }) => {
    // Check page title
    await expect(page.getByRole('heading', { name: /การจัดการกระแสเงินสด/i })).toBeVisible();

    // Check form elements are present
    await expect(page.getByTestId('income-input')).toBeVisible();

    // Check that metrics cards show placeholder initially
    await expect(page.getByText(/กรอกข้อมูลรายได้เพื่อดูคะแนน/)).toBeVisible();
  });

  test('should calculate financial health score when entering income and allocations', async ({ page }) => {
    // Enter monthly income
    const incomeInput = page.getByTestId('income-input');
    await incomeInput.fill('100000');

    // Wait for auto-save debounce
    await page.waitForTimeout(600);

    // Sliders should now be enabled
    // Enter expenses
    const expensesSlider = page.getByTestId('expenses-slider');
    await expensesSlider.fill('40000');
    await page.waitForTimeout(600);

    // Enter debt
    const debtSlider = page.getByTestId('debt-slider');
    await debtSlider.fill('20000');
    await page.waitForTimeout(600);

    // Enter savings
    const savingsSlider = page.getByTestId('savings-slider');
    await savingsSlider.fill('30000');
    await page.waitForTimeout(600);

    // Check that health score is displayed
    const healthScore = page.getByTestId('health-score');
    await expect(healthScore).toBeVisible();

    // Score should be greater than 0
    const scoreText = await healthScore.textContent();
    expect(Number(scoreText)).toBeGreaterThan(0);

    // Check category badge is shown
    const categoryBadge = page.getByTestId('health-category');
    await expect(categoryBadge).toBeVisible();

    // Check ratios are displayed
    await expect(page.getByTestId('saving-ratio')).toBeVisible();
    await expect(page.getByTestId('debt-ratio')).toBeVisible();

    // Check remaining cash is shown
    await expect(page.getByTestId('remaining-cash')).toBeVisible();
  });

  test('should show chart with allocation breakdown', async ({ page }) => {
    // Enter income and allocations
    await page.getByTestId('income-input').fill('100000');
    await page.waitForTimeout(600);

    await page.getByTestId('expenses-slider').fill('40000');
    await page.waitForTimeout(600);

    await page.getByTestId('debt-slider').fill('20000');
    await page.waitForTimeout(600);

    await page.getByTestId('savings-slider').fill('30000');
    await page.waitForTimeout(600);

    // Chart should be visible
    await expect(page.getByTestId('cash-flow-chart')).toBeVisible();
  });

  test('should show warning when over-allocated', async ({ page }) => {
    // Enter income
    await page.getByTestId('income-input').fill('100000');
    await page.waitForTimeout(600);

    // Enter allocations that exceed income
    await page.getByTestId('expenses-slider').fill('60000');
    await page.waitForTimeout(600);

    await page.getByTestId('debt-slider').fill('40000');
    await page.waitForTimeout(600);

    await page.getByTestId('savings-slider').fill('20000');
    await page.waitForTimeout(600);

    // Warning should be visible
    await expect(page.getByText(/การจัดสรรรวมเกินรายได้/)).toBeVisible();
  });

  test('should show different category badges based on score', async ({ page }) => {
    // Test Excellent category (high savings, low debt)
    await page.getByTestId('income-input').fill('100000');
    await page.waitForTimeout(600);

    await page.getByTestId('expenses-slider').fill('30000');
    await page.waitForTimeout(600);

    await page.getByTestId('debt-slider').fill('5000');
    await page.waitForTimeout(600);

    await page.getByTestId('savings-slider').fill('50000');
    await page.waitForTimeout(600);

    // Should show excellent/good category
    const categoryBadge = page.getByTestId('health-category');
    const categoryText = await categoryBadge.textContent();
    expect(['ดีเยี่ยม', 'ดี']).toContain(categoryText);
  });

  test('should persist data after page reload', async ({ page }) => {
    // Enter data
    await page.getByTestId('income-input').fill('80000');
    await page.waitForTimeout(600);

    await page.getByTestId('expenses-slider').fill('35000');
    await page.waitForTimeout(600);

    await page.getByTestId('savings-slider').fill('25000');
    await page.waitForTimeout(1000); // Extra wait for IndexedDB save

    // Reload page
    await page.reload();
    await page.waitForTimeout(500);

    // Data should be loaded
    const incomeInput = page.getByTestId('income-input');
    await expect(incomeInput).toHaveValue('80000');

    const expensesSlider = page.getByTestId('expenses-slider');
    await expect(expensesSlider).toHaveValue('35000');

    const savingsSlider = page.getByTestId('savings-slider');
    await expect(savingsSlider).toHaveValue('25000');
  });

  test('should show recommendations for poor financial health', async ({ page }) => {
    // Enter data resulting in poor score
    await page.getByTestId('income-input').fill('100000');
    await page.waitForTimeout(600);

    await page.getByTestId('expenses-slider').fill('70000');
    await page.waitForTimeout(600);

    await page.getByTestId('debt-slider').fill('25000');
    await page.waitForTimeout(600);

    await page.getByTestId('savings-slider').fill('3000');
    await page.waitForTimeout(600);

    // Recommendations should appear
    await expect(page.getByText(/คำแนะนำ/)).toBeVisible();
  });

  test('should navigate back to home page', async ({ page }) => {
    // Click back link
    await page.getByRole('link', { name: /กลับหน้าหลัก/ }).click();

    // Should be on home page
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: /Financial & Tax Planner/i })).toBeVisible();
  });

  test('should display scoring criteria reference', async ({ page }) => {
    // Enter some data to see the criteria section
    await page.getByTestId('income-input').fill('100000');
    await page.waitForTimeout(600);

    await page.getByTestId('savings-slider').fill('20000');
    await page.waitForTimeout(600);

    // Scoring criteria should be visible
    await expect(page.getByText(/เกณฑ์การประเมิน/)).toBeVisible();
    await expect(page.getByText(/ดีเยี่ยม \(80-100\)/)).toBeVisible();
    await expect(page.getByText(/ดี \(60-79\)/)).toBeVisible();
  });
});
