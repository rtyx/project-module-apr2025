import type { Artwork } from '../types';
import { parseZetcomXML } from './parser';
import type { ZetcomConfig, } from './types';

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

    // Build the base URL - use the correct API endpoint structure
    this.baseUrl = `${this.config.host}/ria-ws/application`;
  }

  /**
   * Search for module items
   */
  async searchModule(moduleName: string, searchQuery: string): Promise<string> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;

    const response = await fetch(
      `${this.baseUrl}/module/${moduleName}/search`,
      {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/xml',
        },
        body: searchQuery,
      }
    );

    if (!response.ok) {
      throw new Error(
        `Search failed: ${response.status} ${response.statusText}`
      );
    }

    return response.text();
  }

  /**
   * Get artwork by ID (returns raw XML)
   */
  async getArtworkById(id: string): Promise<string> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;

    const response = await fetch(`${this.baseUrl}/module/Object/${id}`, {
      method: 'GET',
      headers: {
        Authorization: authHeader,
        Accept: 'application/xml',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to get artwork ${id}: ${response.status} ${response.statusText}`
      );
    }

    return response.text();
  }

  /**
   * Get artwork by ID and return parsed JSON
   */
  async getArtworkByIdAsJSON(
    id: string,
    language: string = 'en'
  ): Promise<Artwork> {
    const xmlData = await this.getArtworkById(id);
    return parseZetcomXML(xmlData, language);
  }

  /**
   * Private helper method to export any module item
   */
  private async exportModuleItem(
    moduleName: string,
    id: string,
    exportId: string,
    acceptHeader: string
  ): Promise<any> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;
    const url = `${this.baseUrl}/module/${moduleName}/${id}/export/${exportId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: authHeader,
        Accept: acceptHeader,
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to export ${moduleName} ${id}: ${response.status} ${response.statusText}`
      );
    }

    // Return based on the accept header
    if (acceptHeader.includes('application/json')) {
      return response.json();
    } else if (acceptHeader.includes('application/xml')) {
      return response.text();
    } else if (acceptHeader.includes('application/octet-stream')) {
      // For binary data, return as array buffer
      return response.arrayBuffer();
    } else {
      return response.text();
    }
  }

  /**
   * Get an Object using the export endpoint
   * This bypasses XML parsing and gets the data in the requested format
   * Default exportId '100344066' is provided by Kunsthaus Zürich
   */
  async getObjectExport(
    id: string,
    exportId: string = '100344066',
    acceptHeader: string = 'application/octet-stream'
  ): Promise<any> {
    return this.exportModuleItem('Object', id, exportId, acceptHeader);
  }

  /**
   * Get a Person using the export endpoint
   * This bypasses XML parsing and gets the data in the requested format
   * Default exportId '100344067' is provided by Kunsthaus Zürich
   */
  async getPersonExport(
    id: string,
    exportId: string = '100344067',
    acceptHeader: string = 'application/octet-stream'
  ): Promise<any> {
    return this.exportModuleItem('Person', id, exportId, acceptHeader);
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
      errors,
    };
  }
}

// Export a singleton instance
export const zetcomClient = new ZetcomClient();
