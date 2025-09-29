import { test, expect } from '@playwright/test';

test.describe('Artworks Page', () => {
  test('should allow searching for an artist', async ({ page }) => {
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
    await page.goto('/en/artworks/4161');

    // Check if the artwork title is visible
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Check if the artwork image is visible
    await expect(page.getByRole('img', { name: 'Tête qui regarde' })).toBeVisible();

    // Check if the metadata section is visible
    await expect(page.getByText('Inventory Number')).toBeVisible();
  });
});
