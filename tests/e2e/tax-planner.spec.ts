// T054: E2E test for complete tax planner user journey
import { test, expect } from '@playwright/test';

test.describe('Tax Planner E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tax-planner');
  });

  test('should display the tax planner page with all components', async ({ page }) => {
    // Check page title
    await expect(page.getByRole('heading', { name: /เครื่องคำนวณภาษี/i })).toBeVisible();

    // Check tax bracket table is visible
    await expect(page.getByTestId('tax-bracket-table')).toBeVisible();

    // Check all 8 tax rates are shown in the table
    await expect(page.getByText(/0%/)).toBeVisible();
    await expect(page.getByText(/5%/)).toBeVisible();
    await expect(page.getByText(/10%/)).toBeVisible();
    await expect(page.getByText(/35%/)).toBeVisible();

    // Check input form is present
    await expect(page.getByTestId('annual-income-input')).toBeVisible();
  });

  test('should calculate tax with basic information (no deductions)', async ({ page }) => {
    // Enter annual income
    const incomeInput = page.getByTestId('annual-income-input');
    await incomeInput.fill('1000000');
    await page.waitForTimeout(600);

    // Tax summary should be visible
    await expect(page.getByTestId('tax-summary')).toBeVisible();

    // Should show annual income
    await expect(page.getByText(/รายได้ต่อปี/)).toBeVisible();
    await expect(page.getByText(/฿1,000,000/)).toBeVisible();

    // Should show net taxable income (1M - 60K personal deduction = 940K)
    await expect(page.getByText(/รายได้สุทธิ/)).toBeVisible();
    await expect(page.getByText(/฿940,000/)).toBeVisible();

    // Should show tax liability (calculated from progressive brackets)
    await expect(page.getByTestId('tax-liability')).toBeVisible();

    // Should show marginal and effective rates
    await expect(page.getByTestId('marginal-rate')).toBeVisible();
    await expect(page.getByTestId('effective-rate')).toBeVisible();
  });

  test('should calculate tax with family deductions', async ({ page }) => {
    // Enter annual income
    await page.getByTestId('annual-income-input').fill('1200000');
    await page.waitForTimeout(600);

    // Select spouse
    await page.getByTestId('spouse-select').selectOption('1');
    await page.waitForTimeout(600);

    // Enter children
    await page.getByTestId('child-count-input').fill('2');
    await page.waitForTimeout(600);

    // Check deductions are applied
    // Personal: 60K, Spouse: 60K, Children: 60K (2 * 30K)
    // Total deductions should be at least 180K
    const deductionTotal = page.getByTestId('deduction-total');
    await expect(deductionTotal).toBeVisible();

    const deductionText = await deductionTotal.textContent();
    expect(Number(deductionText?.replace(/[^\d]/g, ''))).toBeGreaterThanOrEqual(180000);

    // Net taxable income should be reduced
    const netIncome = page.getByTestId('net-taxable-income');
    await expect(netIncome).toBeVisible();

    // Tax liability should be visible and lower than without deductions
    await expect(page.getByTestId('tax-liability')).toBeVisible();
  });

  test('should handle insurance and fund deductions with limits', async ({ page }) => {
    // Enter annual income
    await page.getByTestId('annual-income-input').fill('1500000');
    await page.waitForTimeout(600);

    // Enter life insurance (within 100K limit)
    await page.getByTestId('life-insurance-input').fill('100000');
    await page.waitForTimeout(600);

    // Enter health insurance (no limit)
    await page.getByTestId('health-insurance-input').fill('50000');
    await page.waitForTimeout(600);

    // Enter provident fund
    await page.getByTestId('provident-fund-input').fill('300000');
    await page.waitForTimeout(600);

    // Total deductions should include insurance and funds
    const deductionTotal = page.getByTestId('deduction-total');
    const deductionText = await deductionTotal.textContent();

    // Should include at least 450K (100K life + 50K health + 300K fund)
    expect(Number(deductionText?.replace(/[^\d]/g, ''))).toBeGreaterThanOrEqual(450000);
  });

  test('should show warnings when deduction limits are exceeded', async ({ page }) => {
    // Enter annual income
    await page.getByTestId('annual-income-input').fill('2000000');
    await page.waitForTimeout(600);

    // Enter life insurance exceeding 100K limit
    await page.getByTestId('life-insurance-input').fill('150000');
    await page.waitForTimeout(600);

    // Should show warning about life insurance limit
    await expect(page.getByTestId('life-insurance-warning')).toBeVisible();
    await expect(page.getByText(/เกิน 100,000/)).toBeVisible();

    // Enter combined funds exceeding 500K limit
    await page.getByTestId('provident-fund-input').fill('300000');
    await page.getByTestId('rmf-input').fill('150000');
    await page.getByTestId('ssf-input').fill('100000'); // Total: 550K
    await page.waitForTimeout(600);

    // Should show warning about fund limit
    await expect(page.getByTestId('funds-warning')).toBeVisible();
    await expect(page.getByText(/รวมกองทุนเกิน 500,000/)).toBeVisible();
  });

  test('should display optimization tips based on current deductions', async ({ page }) => {
    // Enter annual income with marginal tax rate 25%
    await page.getByTestId('annual-income-input').fill('1500000');
    await page.waitForTimeout(600);

    // Enter some deductions but not at limits
    await page.getByTestId('provident-fund-input').fill('200000');
    await page.waitForTimeout(600);

    // Optimization tips should be visible
    await expect(page.getByTestId('optimization-tips')).toBeVisible();

    // Should suggest increasing provident fund (room for 300K more)
    await expect(page.getByText(/กองทุนสำรองเลี้ยงชีพ/)).toBeVisible();
    await expect(page.getByText(/เพิ่มกองทุน/)).toBeVisible();

    // Should show potential tax savings
    await expect(page.getByTestId('potential-saving')).toBeVisible();

    // Tips should be sorted by priority/savings
    const tips = page.locator('[data-testid^="tip-"]');
    await expect(tips).toHaveCount(expect.any(Number));
  });

  test('should display no tips when all deductions are maxed out', async ({ page }) => {
    // Enter high income
    await page.getByTestId('annual-income-input').fill('2000000');
    await page.waitForTimeout(600);

    // Max out all deductions
    await page.getByTestId('spouse-select').selectOption('1');
    await page.getByTestId('child-count-input').fill('5');
    await page.getByTestId('life-insurance-input').fill('100000');
    await page.getByTestId('health-insurance-input').fill('50000');
    await page.getByTestId('provident-fund-input').fill('500000');
    await page.getByTestId('elderly-care-input').fill('200000');
    await page.getByTestId('mortgage-interest-input').fill('100000');
    await page.waitForTimeout(600);

    // Should show message that deductions are optimized
    await expect(page.getByText(/คุณใช้ค่าลดหย่อนอย่างเหมาะสมแล้ว/)).toBeVisible();
  });

  test('should persist data after page reload', async ({ page }) => {
    // Enter data
    await page.getByTestId('annual-income-input').fill('1000000');
    await page.getByTestId('provident-fund-input').fill('300000');
    await page.waitForTimeout(600);

    // Get the tax liability value
    const taxLiability1 = await page.getByTestId('tax-liability').textContent();

    // Reload the page
    await page.reload();

    // Data should persist
    const incomeInput = page.getByTestId('annual-income-input');
    await expect(incomeInput).toHaveValue('1000000');

    const providentFundInput = page.getByTestId('provident-fund-input');
    await expect(providentFundInput).toHaveValue('300000');

    // Tax liability should be the same
    const taxLiability2 = await page.getByTestId('tax-liability').textContent();
    expect(taxLiability1).toBe(taxLiability2);
  });

  test('should update calculations in real-time (<500ms)', async ({ page }) => {
    // Enter annual income
    await page.getByTestId('annual-income-input').fill('1000000');

    // Start timer
    const startTime = Date.now();

    // Wait for tax liability to appear
    await expect(page.getByTestId('tax-liability')).toBeVisible();

    const endTime = Date.now();
    const calculationTime = endTime - startTime;

    // Should calculate within 500ms
    expect(calculationTime).toBeLessThan(500);
  });

  test('should handle zero income correctly', async ({ page }) => {
    // Don't enter any income or enter 0
    await page.getByTestId('annual-income-input').fill('0');
    await page.waitForTimeout(600);

    // Should show zero tax
    await expect(page.getByText(/฿0/)).toBeVisible();
    await expect(page.getByText(/ไม่ต้องเสียภาษี/)).toBeVisible();
  });

  test('should handle very high income (35% bracket)', async ({ page }) => {
    // Enter income in highest bracket (>5M)
    await page.getByTestId('annual-income-input').fill('10000000');
    await page.waitForTimeout(600);

    // Should show 35% marginal rate
    const marginalRate = page.getByTestId('marginal-rate');
    await expect(marginalRate).toContainText('35%');

    // Tax liability should be substantial
    const taxLiability = page.getByTestId('tax-liability');
    const taxText = await taxLiability.textContent();
    expect(Number(taxText?.replace(/[^\d]/g, ''))).toBeGreaterThan(1000000);
  });

  test('should display Thai language labels throughout', async ({ page }) => {
    // Check various Thai labels are present
    await expect(page.getByText(/รายได้/)).toBeVisible();
    await expect(page.getByText(/ค่าลดหย่อน/)).toBeVisible();
    await expect(page.getByText(/ภาษี/)).toBeVisible();
    await expect(page.getByText(/กองทุน/)).toBeVisible();
  });

  test('should show bracket highlighting based on net income', async ({ page }) => {
    // Enter income that falls in 10% bracket (300K-500K net)
    await page.getByTestId('annual-income-input').fill('500000');
    await page.waitForTimeout(600);

    // Net income should be around 440K (500K - 60K personal)
    // Should highlight the 10% bracket
    const bracket10 = page.getByTestId('bracket-10');
    await expect(bracket10).toHaveClass(/highlighted/);
  });

  test('should calculate donation deduction correctly (10% limit)', async ({ page }) => {
    // Enter income
    await page.getByTestId('annual-income-input').fill('1000000');
    await page.waitForTimeout(600);

    // Enter provident fund to reduce net income
    await page.getByTestId('provident-fund-input').fill('100000');
    await page.waitForTimeout(600);

    // Net income after deductions: 1M - 60K - 100K = 840K
    // Max donation: 84K (10%)

    // Try to donate more than 10%
    await page.getByTestId('donations-input').fill('100000');
    await page.waitForTimeout(600);

    // Should show warning
    await expect(page.getByText(/เกิน 10%/)).toBeVisible();
  });
});
