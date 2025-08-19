import { ZetcomConfig, ZetcomSearchResponse, ZetcomModuleDefinition } from './types';

/**
 * Minimal Zetcom API Client
 * Based on: https://docs.zetcom.com/framework-public/ws/ws-api-module.html
 */

export class ZetcomClient {
  private config: ZetcomConfig;
  private baseUrl: string;

  constructor() {
    // Get configuration from environment variables
    this.config = {
      host: process.env.ZETCOM_HOST || '',
      username: process.env.ZETCOM_USERNAME || '',
      password: process.env.ZETCOM_PASSWORD || '',
      application: process.env.ZETCOM_APPLICATION || '',
    };

    // Remove the /v/ prefix from the application path for the API
    const appPath = this.config.application === 'v' ? '' : `/${this.config.application}`;
    this.baseUrl = `${this.config.host}${appPath}/ria-ws/application`;
  }

  /**
   * Search for module items
   */
  async searchModule(moduleName: string, searchQuery: string): Promise<string> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;
    
    const response = await fetch(`${this.baseUrl}/module/${moduleName}/search`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/xml',
      },
      body: searchQuery,
    });

    if (!response.ok) {
      throw new Error(`Search failed: ${response.status} ${response.statusText}`);
    }

    return response.text();
  }

  /**
   * Get artwork by ID
   */
  async getArtworkById(id: string): Promise<string> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;
    
    const response = await fetch(`${this.baseUrl}/module/Object/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Accept': 'application/xml',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get artwork ${id}: ${response.status} ${response.statusText}`);
    }

    return response.text();
  }

  /**
   * Get the base URL for debugging
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Validate configuration
   */
  validateConfig(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.config.host) errors.push('ZETCOM_HOST is required');
    if (!this.config.username) errors.push('ZETCOM_USERNAME is required');
    if (!this.config.password) errors.push('ZETCOM_PASSWORD is required');
    if (!this.config.application) errors.push('ZETCOM_APPLICATION is required');

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

// Export a singleton instance
export const zetcomClient = new ZetcomClient();
