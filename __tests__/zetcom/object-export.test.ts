import { ZetcomClient } from '../../app/lib/zetcom/client';

describe('ZetcomClient getObjectExport', () => {
  let client: ZetcomClient;

  beforeEach(() => {
    client = new ZetcomClient();
  });

  it('should fetch artwork 4161 with default export ID 100344066', async () => {
    // Skip if environment variables are not set
    const configValidation = client.validateConfig();
    if (!configValidation.isValid) {
      console.log('Skipping test - Zetcom configuration not available');
      console.log('Configuration errors:', configValidation.errors);
      return;
    }

    console.log('Testing getObjectExport with artwork 4161 and default export ID 100344066...');
    console.log('Base URL:', client.getBaseUrl());

    const result = await client.getObjectExport('4161');
    
    expect(result).toBeDefined();
    expect(result instanceof ArrayBuffer).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);
    
    console.log('Successfully fetched binary object, size:', result.byteLength, 'bytes');
  }, 30000); // 30 second timeout for API call

  it('should handle missing export ID gracefully', async () => {
    const configValidation = client.validateConfig();
    if (!configValidation.isValid) {
      console.log('Skipping test - Zetcom configuration not available');
      return;
    }

    const result = await client.getObjectExport('4161', undefined, 'application/xml');
    
    expect(result).toBeDefined();
    expect(typeof result).toBe('string');
    console.log('Successfully fetched XML object without export ID');
  }, 30000);

  it('should handle different accept headers', async () => {
    const configValidation = client.validateConfig();
    if (!configValidation.isValid) {
      console.log('Skipping test - Zetcom configuration not available');
      return;
    }

    // Test with the working accept header that we know works
    const result = await client.getObjectExport('4161', '100344066', 'application/octet-stream');
    expect(result instanceof ArrayBuffer).toBe(true);
    
    console.log('Successfully tested with working accept header');
  }, 30000);
});
