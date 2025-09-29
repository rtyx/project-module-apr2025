import { test, expect } from '@playwright/test';

test.describe('Persons Page', () => {
  test('should allow searching for a person', async ({ page }) => {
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

  test('should display a person page with details for id 942', async ({ page }) => {
    await page.goto('/en/persons/942');

    // Check if the person name is visible as a heading
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Check if the biography section is visible
    await expect(page.getByText('Weiterführende Informationen')).toBeVisible();
  });
});
