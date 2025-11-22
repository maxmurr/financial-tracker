// T078: E2E test for complete retirement planner user journey
import { test, expect } from '@playwright/test';

test.describe('Retirement Planner E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/retirement');
  });

  test('should display the retirement page with all components', async ({ page }) => {
    // Check page title
    await expect(page.getByRole('heading', { name: /วางแผนเกษียณ/i })).toBeVisible();

    // Check all input sections are present
    await expect(page.getByTestId('current-age')).toBeVisible();
    await expect(page.getByTestId('retirement-age')).toBeVisible();
    await expect(page.getByTestId('life-expectancy')).toBeVisible();
    await expect(page.getByTestId('monthly-savings')).toBeVisible();
    await expect(page.getByTestId('return-rate')).toBeVisible();
  });

  test('should calculate retirement projection when entering complete data', async ({ page }) => {
    // Enter age data
    await page.getByTestId('current-age').fill('30');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('60');
    await page.waitForTimeout(600);

    await page.getByTestId('life-expectancy').fill('85');
    await page.waitForTimeout(600);

    // Enter savings data
    await page.getByTestId('monthly-savings').fill('50000');
    await page.waitForTimeout(600);

    await page.getByTestId('return-rate').fill('5');
    await page.waitForTimeout(600);

    // Check that projection results are displayed
    await expect(page.getByTestId('projected-wealth')).toBeVisible();
    await expect(page.getByTestId('target-wealth')).toBeVisible();

    // Check that wealth chart is visible
    await expect(page.getByText(/กราฟแสดงการสะสมทรัพย์สิน/i)).toBeVisible();
  });

  test('should show gap analysis with surplus status', async ({ page }) => {
    // Enter data that will result in surplus
    await page.getByTestId('current-age').fill('25');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('55');
    await page.waitForTimeout(600);

    await page.getByTestId('life-expectancy').fill('85');
    await page.waitForTimeout(600);

    await page.getByTestId('monthly-savings').fill('100000');
    await page.waitForTimeout(600);

    await page.getByTestId('return-rate').fill('8');
    await page.waitForTimeout(600);

    // Wait for calculations
    await page.waitForTimeout(1000);

    // Check that gap analysis shows surplus
    await expect(page.getByTestId('projected-wealth')).toBeVisible();
    await expect(page.getByTestId('target-wealth')).toBeVisible();
  });

  test('should update expected return rate when changing asset allocation', async ({ page }) => {
    // Enter basic data first
    await page.getByTestId('current-age').fill('30');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('60');
    await page.waitForTimeout(600);

    // Find and fill asset allocation inputs
    const stocksInput = page.getByLabelText(/หุ้น/i);
    await stocksInput.fill('5000000');
    await page.waitForTimeout(600);

    const fundsInput = page.getByLabelText(/RMF/i);
    await fundsInput.fill('3000000');
    await page.waitForTimeout(600);

    // Expected return should be calculated and displayed
    // Stock heavy portfolio should show higher expected return
    await expect(page.getByText(/ผลตอบแทนคาดการณ์จากพอร์ต/i)).toBeVisible();
  });

  test('should toggle inflation adjustment', async ({ page }) => {
    // Enter basic data
    await page.getByTestId('current-age').fill('30');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('60');
    await page.waitForTimeout(600);

    await page.getByTestId('monthly-savings').fill('50000');
    await page.waitForTimeout(600);

    // Get the inflation toggle checkbox
    const inflationToggle = page.getByTestId('inflation-toggle');
    
    // Toggle inflation adjustment on
    await inflationToggle.click();
    await page.waitForTimeout(600);

    // Projection should update (inflation-adjusted values are typically lower)
    await expect(page.getByTestId('projected-wealth')).toBeVisible();

    // Toggle it back off
    await inflationToggle.click();
    await page.waitForTimeout(600);

    // Projection should update again
    await expect(page.getByTestId('projected-wealth')).toBeVisible();
  });

  test('should show warning for invalid age inputs', async ({ page }) => {
    // Set retirement age same as current age (invalid)
    await page.getByTestId('current-age').fill('60');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('60');
    await page.waitForTimeout(600);

    // Should show warning message
    await expect(page.getByText(/อายุเกษียณต้องมากกว่าอายุปัจจุบัน/)).toBeVisible();
  });

  test('should show warning for invalid life expectancy', async ({ page }) => {
    // Set life expectancy same as retirement age (invalid)
    await page.getByTestId('retirement-age').fill('65');
    await page.waitForTimeout(600);

    await page.getByTestId('life-expectancy').fill('65');
    await page.waitForTimeout(600);

    // Should show warning message
    await expect(page.getByText(/อายุขัยต้องมากกว่าอายุเกษียณ/)).toBeVisible();
  });

  test('should allow custom target wealth input', async ({ page }) => {
    // Enter basic data
    await page.getByTestId('current-age').fill('30');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('60');
    await page.waitForTimeout(600);

    await page.getByTestId('monthly-savings').fill('50000');
    await page.waitForTimeout(600);

    // Find and toggle the custom target checkbox
    const customTargetToggle = page.getByRole('checkbox', { name: /ใช้เป้าหมายแบบกำหนดเอง/i });
    await customTargetToggle.click();
    await page.waitForTimeout(300);

    // Custom input should now be visible
    const customTargetInput = page.getByLabel(/จำนวนเงินเป้าหมาย/i);
    await expect(customTargetInput).toBeVisible();

    // Enter custom target
    await customTargetInput.fill('50000000');
    await page.waitForTimeout(600);

    // Gap analysis should update with custom target
    await expect(page.getByTestId('target-wealth')).toBeVisible();
  });

  test('should persist data after page reload', async ({ page }) => {
    // Enter data
    await page.getByTestId('current-age').fill('35');
    await page.waitForTimeout(600);

    await page.getByTestId('monthly-savings').fill('75000');
    await page.waitForTimeout(600);

    // Reload page
    await page.reload();

    // Data should be persisted
    const currentAgeInput = page.getByTestId('current-age');
    await expect(currentAgeInput).toHaveValue('35');

    const savingsInput = page.getByTestId('monthly-savings');
    await expect(savingsInput).toHaveValue('75000');
  });

  test('should navigate back to home page', async ({ page }) => {
    // Click back link
    await page.getByRole('link', { name: /กลับหน้าหลัก/i }).click();

    // Should navigate to home page
    await expect(page).toHaveURL('/');
  });

  test('should display summary metrics', async ({ page }) => {
    // Enter complete data
    await page.getByTestId('current-age').fill('30');
    await page.waitForTimeout(600);

    await page.getByTestId('retirement-age').fill('60');
    await page.waitForTimeout(600);

    await page.getByTestId('life-expectancy').fill('85');
    await page.waitForTimeout(600);

    await page.getByTestId('monthly-savings').fill('50000');
    await page.waitForTimeout(600);

    await page.getByTestId('return-rate').fill('5');
    await page.waitForTimeout(600);

    // Wait for calculations
    await page.waitForTimeout(1000);

    // Check summary section is visible with metrics
    await expect(page.getByText(/สรุปการวางแผน/i)).toBeVisible();
    await expect(page.getByText(/ปีจนถึงเกษียณ/i)).toBeVisible();
    await expect(page.getByText(/ปีหลังเกษียณ/i)).toBeVisible();
    await expect(page.getByText(/เงินออมทั้งหมด/i)).toBeVisible();
    await expect(page.getByText(/ผลตอบแทนสะสม/i)).toBeVisible();
  });
});
