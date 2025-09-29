import { test, expect } from '@playwright/test';
import artwork4161 from './fixtures/api-en-artworks-4161.json' with { type: 'json' };
import artwork4161ids from './fixtures/api-en-artworks-ids-4161.json' with { type: 'json' };

test.describe('Favorites Page', () => {
  test('should allow adding and removing favorites', async ({ page }) => {
    // Mock the API response for the artwork page
    await page.route('**/api/en/artworks/4161', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(artwork4161),
      });
    });

    // Navigate to an artwork page
    await page.goto('/en/artworks/4161');

    // Click the favorite button
    await page.getByTestId('favorite-button').click();

    // Mock the API response for the favorites page with one item
    await page.route('**/api/en/artworks?ids=4161', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(artwork4161ids),
      });
    });

    // Navigate to the favorites page
    await page.goto('/en/favorites');

    // Check if the artwork masonry is visible
    await expect(page.getByTestId('artwork-masonry')).toBeVisible();

    // Check if the favorited artwork is present
    await expect(page.getByRole('link', { name: 'Tête qui regarde' })).toBeVisible();

    // Go back to the artwork page and unfavorite it
    await page.goto('/en/artworks/4161');
    await page.getByTestId('favorite-button').click();

    // Mock the API response for the favorites page with no items
    await page.route('**/api/en/artworks?ids=', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { artworks: [] } }),
      });
    });

    // Go back to the favorites page and check that it is empty
    await page.goto('/en/favorites');
    await expect(page.getByText('No favorites found')).toBeVisible();
  });
});
