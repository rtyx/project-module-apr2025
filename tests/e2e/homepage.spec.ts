import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should display the homepage', async ({ page }) => {
    await page.goto('/en');
    await expect(page.getByTestId('home-page')).toBeVisible();
  });
});
