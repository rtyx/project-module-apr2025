import { test, expect } from '@playwright/test';

test.describe('Favorites Page', () => {
  test('should display the favorites page', async ({ page }) => {
    await page.goto('/en/favorites');
    await expect(page.getByTestId('favorites-page')).toBeVisible();
  });
});
