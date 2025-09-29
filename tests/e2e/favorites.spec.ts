import { test, expect } from '@playwright/test';

test.describe('Favorites Page', () => {
  test('should allow adding and removing favorites', async ({ page }) => {
    // Navigate to an artwork page
    await page.goto('/en/artworks/569');

    // Click the favorite button
    await page.getByTestId('favorite-button').click();

    // Navigate to the favorites page
    await page.goto('/en/favorites');

    // Check if the artwork masonry is visible
    await expect(page.getByTestId('artwork-masonry')).toBeVisible();

    // Check if the favorited artwork is present
    await expect(page.getByRole('link', { name: 'Die Dame mit dem Federhut' })).toBeVisible();

    // Go back to the artwork page and unfavorite it
    await page.goto('/en/artworks/569');
    await page.getByTestId('favorite-button').click();

    // Go back to the favorites page and check that it is empty
    await page.goto('/en/favorites');
    await expect(page.getByText('Keine Favoriten gefunden.')).toBeVisible();
  });
});
