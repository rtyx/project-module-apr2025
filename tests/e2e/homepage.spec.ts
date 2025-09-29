import { expect, test } from '@playwright/test';

test.describe('Homepage', () => {
  test('should display all the sections', async ({ page }) => {
    await page.goto('/en');
    await expect(page.getByTestId('hero-section')).toBeVisible();
    await expect(page.getByTestId('themes-grid')).toBeVisible();
    await expect(page.getByTestId('footer')).toBeVisible();
  });
});
