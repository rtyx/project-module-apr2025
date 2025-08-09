import { SignatureV4 } from '@smithy/signature-v4';
import { Sha256 } from '@aws-crypto/sha256-js';
import { HttpRequest } from '@smithy/protocol-http';

// AWS OpenSearch client with Signature V4 authentication
export class AwsOpenSearchClient {
  private signer: SignatureV4;
  private region: string;
  private endpoint: string;

  constructor() {
    this.region = process.env.AWS_REGION || 'eu-central-1';
    this.endpoint = process.env.ELASTICSEARCH_URL || '';
    
    if (!this.endpoint.includes('amazonaws.com')) {
      throw new Error('ELASTICSEARCH_URL must be an AWS OpenSearch endpoint');
    }

    this.signer = new SignatureV4({
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
      region: this.region,
      service: 'es',
      sha256: Sha256,
    });
  }

  async request(method: string, path: string, body?: any) {
    const url = new URL(path, this.endpoint);
    
    const request = new HttpRequest({
      hostname: url.hostname,
      method,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Host': url.hostname,
      },
      body: body ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    });

    const signedRequest = await this.signer.sign(request);
    
    const response = await fetch(url.toString(), {
      method: signedRequest.method,
      headers: signedRequest.headers,
      body: signedRequest.body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenSearch request failed: ${response.status} ${errorText}`);
    }

    return response.json();
  }

  async info() {
    return this.request('GET', '/');
  }

  async search(index: string, body: any) {
    return this.request('POST', `/${index}/_search`, body);
  }

  async createIndex(index: string, body: any) {
    return this.request('PUT', `/${index}`, body);
  }

  async indexExists(index: string) {
    try {
      await this.request('HEAD', `/${index}`);
      return true;
    } catch (error) {
      return false;
    }
  }

  async bulk(body: any) {
    return this.request('POST', '/_bulk', body);
  }

  async updateIndexSettings(index: string, settings: any) {
    return this.request('PUT', `/${index}/_settings`, settings);
  }

  async getIndexSettings(index: string) {
    return this.request('GET', `/${index}/_settings`);
  }
}

// Create AWS OpenSearch client instance
export const createAwsOpenSearchClient = () => {
  return new AwsOpenSearchClient();
};

// Test the AWS OpenSearch connection
export const testAwsOpenSearchConnection = async () => {
  try {
    const client = createAwsOpenSearchClient();
    const info = await client.info();
    console.log('✅ AWS OpenSearch connection successful');
    console.log(`Version: ${info.version?.number}`);
    console.log(`Cluster: ${info.cluster_name}`);
    return info;
  } catch (error) {
    console.error('❌ AWS OpenSearch connection failed:', error);
    throw error;
  }
};
