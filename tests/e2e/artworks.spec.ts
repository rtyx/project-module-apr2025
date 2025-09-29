import { test, expect } from '@playwright/test';

test.describe('Artworks Page', () => {
  test('should display the artworks page', async ({ page }) => {
    await page.goto('/en/artworks');
    await expect(page.getByTestId('artworks-page')).toBeVisible();
  });
});
