import { expect, test } from '@playwright/test';
import picassoSearch from './fixtures/api-de-persons-q-Pablo-Picasso.json' with { type: 'json' };

test.describe('Persons Page', () => {
  test('should allow searching for a person', async ({ page }) => {
    // Mock the API response
    await page.route(
      '**/api/de/persons?pageSize=20&q=Pablo+Picasso&sort=last_modified_sml+desc&page=1&limit=20',
      route => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(picassoSearch),
        });
      }
    );

    await page.goto('/en/persons');

    // Click the search button to open the modal
    await page.getByTestId('search-button-expanded').click();

    // Fill the search input
    const searchInput = page.getByTestId('search-input');
    await searchInput.fill('Pablo Picasso');

    // Press Enter to search
    await searchInput.press('Enter');

    // Check if the persons list is visible
    await expect(page.getByTestId('persons-infinite-list')).toBeVisible();

    // Check if the search result is present
    await expect(page.getByRole('link', { name: 'Pablo Picasso' })).toBeVisible();
  });
});
