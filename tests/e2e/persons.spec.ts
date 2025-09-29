import { test, expect } from '@playwright/test';

test.describe('Persons Page', () => {
  test('should display the persons page', async ({ page }) => {
    await page.goto('/en/persons');
    await expect(page.getByTestId('persons-page')).toBeVisible();
  });
});
