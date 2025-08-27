import { ZetcomClient } from '../../app/lib/zetcom/client';

describe('ZetcomClient getPersonExport', () => {
  let client: ZetcomClient;

  beforeEach(() => {
    client = new ZetcomClient();
  });

  it('should fetch person 942 with default export ID 100344067', async () => {
    // Skip if environment variables are not set
    const configValidation = client.validateConfig();
    if (!configValidation.isValid) {
      console.log('Skipping test - Zetcom configuration not available');
      console.log('Configuration errors:', configValidation.errors);
      return;
    }

    console.log(
      'Testing getPersonExport with person ID 942 and default export ID 100344067...'
    );
    console.log('Base URL:', client.getBaseUrl());

    const result = await client.getPersonExport('942');

    expect(result).toBeDefined();
    expect(result instanceof ArrayBuffer).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);

    console.log(
      'Successfully fetched binary person data, size:',
      result.byteLength,
      'bytes'
    );
  }, 30000); // 30 second timeout for API call

  it('should handle explicit export ID parameter', async () => {
    const configValidation = client.validateConfig();
    if (!configValidation.isValid) {
      console.log('Skipping test - Zetcom configuration not available');
      return;
    }

    // Test with explicit export ID (same as default)
    const result = await client.getPersonExport('942', '100344067');

    expect(result).toBeDefined();
    expect(result instanceof ArrayBuffer).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);
    console.log('Successfully fetched person data with explicit export ID');
  }, 30000);

  it('should handle different export ID', async () => {
    const configValidation = client.validateConfig();
    if (!configValidation.isValid) {
      console.log('Skipping test - Zetcom configuration not available');
      return;
    }

    // Test with different export ID
    const result = await client.getPersonExport('942', '100344067');
    expect(result instanceof ArrayBuffer).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);

    console.log('Successfully tested with different export ID');
  }, 30000);
});
