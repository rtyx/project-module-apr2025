import type { Artwork } from '../types';
import { parseZetcomXML } from './parser';
import type { ZetcomConfig, } from './types';

/**
 * Minimal Zetcom API Client
 * Based on: https://docs.zetcom.com/framework-public/ws/ws-api-module.html
 */

export class ZetcomClient {
  // Default export IDs provided by Kunsthaus Zürich
  private static readonly DEFAULT_OBJECT_EXPORT_ID = '100344066';
  private static readonly DEFAULT_PERSON_EXPORT_ID = '100344067';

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
    exportId: string
  ): Promise<ArrayBuffer> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;
    const url = `${this.baseUrl}/module/${moduleName}/${id}/export/${exportId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: authHeader,
        Accept: 'application/octet-stream',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to export ${moduleName} ${id}: ${response.status} ${response.statusText}`
      );
    }

    // Export methods only return binary data as application/octet-stream
    return response.arrayBuffer();
  }

  /**
   * Get an Object using the export endpoint
   * This bypasses XML parsing and gets the data in the requested format
   * Default exportId is provided by Kunsthaus Zürich
   */
  async getObjectExport(
    id: string,
    exportId: string = ZetcomClient.DEFAULT_OBJECT_EXPORT_ID
  ): Promise<ArrayBuffer> {
    return this.exportModuleItem('Object', id, exportId);
  }

  /**
   * Get a Person using the export endpoint
   * This bypasses XML parsing and gets the data in the requested format
   * Default exportId is provided by Kunsthaus Zürich
   */
  async getPersonExport(
    id: string,
    exportId: string = ZetcomClient.DEFAULT_PERSON_EXPORT_ID
  ): Promise<ArrayBuffer> {
    return this.exportModuleItem('Person', id, exportId);
  }

  /**
   * Export multiple module items using the bulk export endpoint
   * This is the proper way to get large volumes of data according to Zetcom docs
   * Uses POST http://.../ria-ws/application/module/{module}/export/{exportId}
   */
  async exportMultipleModuleItems(
    moduleName: string,
    exportId: string,
    searchQuery: string
  ): Promise<ArrayBuffer> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;
    const url = `${this.baseUrl}/module/${moduleName}/export/${exportId}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/xml',
        Accept: 'application/octet-stream',
      },
      body: searchQuery,
    });

    if (!response.ok) {
      throw new Error(
        `Failed to export ${moduleName} items: ${response.status} ${response.statusText}`
      );
    }

    // Export methods only return binary data as application/octet-stream
    return response.arrayBuffer();
  }

  /**
   * Export multiple objects using the bulk export endpoint
   * Convenience method for Object module exports
   * Default exportId is provided by Kunsthaus Zürich
   */
  async exportMultipleObjects(
    exportId: string = ZetcomClient.DEFAULT_OBJECT_EXPORT_ID,
    searchQuery: string
  ): Promise<ArrayBuffer> {
    return this.exportMultipleModuleItems('Object', exportId, searchQuery);
  }

  /**
   * Export multiple persons using the bulk export endpoint
   * Convenience method for Person module exports
   * Default exportId is provided by Kunsthaus Zürich
   */
  async exportMultiplePersons(
    exportId: string = ZetcomClient.DEFAULT_PERSON_EXPORT_ID,
    searchQuery: string
  ): Promise<ArrayBuffer> {
    return this.exportMultipleModuleItems('Person', exportId, searchQuery);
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
