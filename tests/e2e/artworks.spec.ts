import { expect, test } from '@playwright/test';
import artworksByPicasso from './fixtures/api-de-artworks-person-1492.json' with { type: 'json' };
import picassoSearch from './fixtures/api-de-persons-search-q-Pablo-Picasso-limit-100.json' with { type: 'json' };
import artwork4161 from './fixtures/api-en-artworks-4161.json' with { type: 'json' };

test.describe('Artworks Page', () => {
  test('should allow searching for an artist', async ({ page }) => {
    // Mock the API responses
    await page.route('**/api/de/persons/search?q=Pablo+Picasso&limit=100', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(picassoSearch),
      });
    });
    await page.route(
      '**/api/de/artworks?pageSize=24&viewType=grid&person=1492&page=1&withImages=true',
      route => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(artworksByPicasso),
        });
      }
    );

    await page.goto('/en/artworks');

    // Click the filter button to open the modal
    await page.getByTestId('filter-button').click();

    // Fill the person filter input
    const personInput = page.getByTestId('person-filter-input');
    await personInput.fill('Pablo Picasso');

    // Click the first option in the autocomplete
    await page.getByRole('option').first().click();

    // Click the apply button
    await page.getByRole('button', { name: 'Filter anwenden' }).click();

    // Check if the artwork list is visible
    await expect(page.getByTestId('artwork-infinite-list')).toBeVisible();
  });

  test('should display an artwork page with details for id 4161', async ({ page }) => {
    // Mock the API response
    await page.route('**/api/en/artworks/4161', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(artwork4161),
      });
    });

    // Mock the image API endpoint
    await page.route('**/api/images/**', route => {
      // Return a placeholder image for testing
      route.fulfill({
        status: 200,
        contentType: 'image/jpeg',
        body: Buffer.from('fake-image-data'),
      });
    });

    await page.goto('/en/artworks/4161');

    // Check if the artwork title is visible
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Check if the artwork image is visible
    await expect(page.getByRole('img', { name: 'Tête qui regarde' })).toBeVisible();

    // Check if the metadata section is visible
    await expect(page.getByText('Inventory Number')).toBeVisible();
  });
});
