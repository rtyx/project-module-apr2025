/**
 * Minimal Zetcom API Client
 * Based on: https://docs.zetcom.com/framework-public/ws/ws-api-module.html
 */

interface ZetcomConfig {
  host: string;
  username: string;
  password: string;
  application: string;
}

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

    this.baseUrl = `${this.config.host}/${this.config.application}/ria-ws/application`;
  }

  /**
   * Test basic connection by getting module definitions
   */
  async testConnection(): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      console.log('🔌 Testing Zetcom connection...');
      console.log('📍 Base URL:', this.baseUrl);
      
      // Test 1: Try to get Object module definition
      console.log('\n📋 Testing Object module definition...');
      const objectDefinition = await this.getModuleDefinition('Object');
      
      return {
        success: true,
        message: 'Connection successful! Retrieved Object module definition.',
        data: {
          objectDefinitionLength: objectDefinition.length,
          baseUrl: this.baseUrl
        }
      };

    } catch (error) {
      console.error('❌ Connection failed:', error);
      return {
        success: false,
        message: `Connection failed: ${error}`,
      };
    }
  }

  /**
   * Get module definition
   */
  async getModuleDefinition(moduleName: string): Promise<string> {
    const authHeader = `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`;
    
    const response = await fetch(`${this.baseUrl}/module/${moduleName}/definition`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/xml',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get module definition: ${response.status} ${response.statusText}`);
    }

    return response.text();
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
