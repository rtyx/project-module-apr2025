/**
 * k6 Performance Testing Suite for Museum API Endpoints
 *
 * This script tests various museum API endpoints under load to ensure performance
 * meets production requirements. It covers the complete API surface including
 * artwork browsing, person queries, movement listings, and RAG endpoints.
 *
 * Tested Endpoints:
 * - GET /api/{lang}/artworks - Artwork listing with pagination
 * - GET /api/{lang}/artworks/{id} - Individual artwork details
 * - GET /api/{lang}/persons - Person/artist listing with pagination
 * - GET /api/{lang}/movements - Art movement metadata
 * - POST /api/{lang}/rag/answer - RAG query endpoint
 *
 * Features:
 * - Multiple test scenarios with different load patterns
 * - RAG endpoint testing included by default
 * - Response validation and performance thresholds
 * - Real data probing for realistic testing
 * - Comprehensive API coverage
 *
 * Usage:
 * ```bash
 * # Run all API tests including RAG
 * k6 run evaluation/k6/k6-api-test.ts
 *
 * # Custom load parameters
 * k6 run --vus 10 --duration 30s evaluation/k6/k6-api-test.ts
 * ```
 *
 * Performance Thresholds:
 * - Artwork browsing: p95 < 1000ms
 * - Person browsing: p95 < 1000ms
 * - Artwork detail: p95 < 500ms
 * - Movements listing: p95 < 2000ms
 * - RAG endpoints: p95 < 2000ms
 * - Error rate: < 1%
 * - Check success rate: > 99%
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Response } from 'k6/http';

// Type definitions for k6 and our API responses
interface Artwork {
  id: number;
  [key: string]: unknown;
}

interface ArtworkResponse {
  artworks: Artwork[];
  total: number;
  [key: string]: unknown;
}

interface Person {
  id: number;
  [key: string]: unknown;
}

interface PersonResponse {
  data: Person[];
  pagination: {
    total: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface Movement {
  id: number;
  [key: string]: unknown;
}

interface MovementResponse {
  data: Movement[];
  [key: string]: unknown;
}

interface RAGQuery {
  query: string;
  [key: string]: unknown;
}

interface RAGResponse {
  answer: string;
  [key: string]: unknown;
}

interface SetupData {
  artworkIds: number[];
}

interface K6Scenario {
  executor: string;
  vus?: number;
  iterations?: number;
  startVUs?: number;
  stages?: Array<{ duration: string; target: number }>;
  exec: string;
  startTime: string;
}

interface K6Options {
  scenarios: Record<string, K6Scenario>;
  thresholds: Record<string, string[]>;
}

/**
 * Load sample queries from a shared array for more realistic RAG tests
 *
 * Uses k6's SharedArray to load queries once and share across all virtual users.
 * This improves performance and provides consistent test data.
 */
const ragQueries = new SharedArray('RAG Queries', function (): RAGQuery[] {
  return JSON.parse(open('../../evaluation/rag-queries.json')) as RAGQuery[];
});

/**
 * Setup function that runs once before all virtual users start
 *
 * This function:
 * 1. Checks if the server is running and accessible
 * 2. Probes the artwork API to get candidate IDs
 * 3. Validates IDs by checking individual artwork endpoints
 * 4. Returns a list of valid artwork IDs for detail testing
 *
 * This ensures our performance tests use real, existing data rather than
 * generating 404 errors which would skew performance metrics.
 *
 * @returns Object containing validated artwork IDs for use in tests
 */
export function setup(): SetupData {
  // First, check if the server is running
  console.log('Checking if server is running on http://localhost:3000...');
  const healthCheck = http.get(
    'http://localhost:3000/api/en/artworks?pageSize=1'
  );

  if (healthCheck.status === 0) {
    console.error(
      '❌ Server is not running! Please start the development server with: pnpm dev'
    );
    console.error('   Then ensure MongoDB is running with: pnpm mongodb:start');
    throw new Error(
      'Server is not accessible. Please start the development server first.'
    );
  }

  if (healthCheck.status >= 400) {
    console.error(`❌ Server returned error status: ${healthCheck.status}`);
    console.error(
      '   Please check if the server is properly configured and running.'
    );
    throw new Error(`Server returned error status: ${healthCheck.status}`);
  }

  console.log('✅ Server is running and accessible');

  const res = http.get('http://localhost:3000/api/en/artworks?pageSize=50');
  let candidateIds: number[] = [];

  try {
    const fullResponse = res.json() as ArtworkResponse;
    if (fullResponse?.artworks?.length > 0) {
      candidateIds = fullResponse.artworks
        .map((a: Artwork) => Number(a.id))
        .filter(Number.isFinite);
    }
  } catch {
    // ignore JSON parse errors; will fallback to dummy IDs
  }

  // Probe detail endpoint to keep only IDs that exist in MongoDB
  const validatedIds: number[] = candidateIds
    .slice(0, 12)
    .filter((id: number) => {
      const r = http.get(`http://localhost:3000/api/en/artworks/${id}`);
      return r.status === 200;
    });

  console.log(`✅ Found ${validatedIds.length} valid artwork IDs for testing`);
  return {
    artworkIds: validatedIds.length
      ? validatedIds
      : [3591, 3882, 3801, 6912, 979],
  };
}

/**
 * Test scenarios define different load patterns and execution strategies
 *
 * Each scenario targets specific aspects of the system with realistic load:
 * - warmup: Prime caches with 5 users
 * - artworkBrowse: Ramp up to 50 users for main listing performance
 * - movementsList: 10 users for metadata endpoint performance
 * - personBrowse: Ramp up to 30 users for person search
 * - artworkDetail: Ramp up to 40 users for individual record retrieval
 * - ragLoad: Ramp up to 20 users for RAG endpoint (lower due to AI processing)
 */
const scenarios: Record<string, K6Scenario> = {
  warmup: {
    executor: 'per-vu-iterations',
    vus: 5,
    iterations: 3,
    exec: 'artworkTest',
    startTime: '0s',
  },
  artworkBrowse: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '10s', target: 10 },
      { duration: '20s', target: 50 },
      { duration: '10s', target: 0 },
    ],
    exec: 'artworkTest',
    startTime: '5s',
  },
  movementsList: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '5s', target: 5 },
      { duration: '10s', target: 10 },
      { duration: '5s', target: 0 },
    ],
    exec: 'movementsTest',
    startTime: '10s',
  },
  personBrowse: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '5s', target: 10 },
      { duration: '10s', target: 30 },
      { duration: '5s', target: 0 },
    ],
    exec: 'personTest',
    startTime: '15s',
  },
  artworkDetail: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '5s', target: 15 },
      { duration: '10s', target: 40 },
      { duration: '5s', target: 0 },
    ],
    exec: 'artworkDetailTest',
    startTime: '20s',
  },
  ragLoad: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '5s', target: 5 },
      { duration: '10s', target: 20 },
      { duration: '5s', target: 0 },
    ],
    exec: 'ragTest',
    startTime: '25s',
  },
};

/**
 * Performance thresholds define acceptable performance criteria
 *
 * These thresholds are based on production requirements and user experience expectations:
 * - Response times: 95th percentile thresholds ensure most users have good experience
 * - Error rates: Less than 1% errors to maintain service reliability
 * - Check rates: Greater than 99% to ensure response validation success
 */
const thresholds: Record<string, string[]> = {
  'http_req_duration{scenario:artworkBrowse}': ['p(95)<1000'],
  'http_req_duration{scenario:movementsList}': ['p(95)<2000'],
  'http_req_duration{scenario:personBrowse}': ['p(95)<1000'],
  'http_req_duration{scenario:artworkDetail}': ['p(95)<500'],
  'http_req_duration{scenario:ragLoad}': ['p(95)<2000'],
  http_req_failed: ['rate<0.01'],
  checks: ['rate>0.99'],
};

/**
 * k6 test configuration object
 *
 * Combines scenarios and thresholds into the main configuration.
 * This object defines the complete test execution plan.
 */
export const options: K6Options = {
  scenarios,
  thresholds,
};

/**
 * Test function for RAG endpoint performance
 *
 * This function tests the computationally intensive RAG (Retrieval-Augmented Generation)
 * endpoint which combines search and language model generation. It uses real queries
 * from the evaluation set and validates both response structure and content.
 *
 * Performance Characteristics:
 * - Higher latency expected due to LLM processing
 * - Variable response times based on query complexity
 * - Memory and CPU intensive operations
 *
 * Validation:
 * - HTTP 200 status code
 * - Response contains 'answer' field
 * - JSON response structure is valid
 */
export function ragTest(): void {
  const randomQuery: RAGQuery = ragQueries[
    Math.floor(Math.random() * ragQueries.length)
  ] as RAGQuery;
  const url: string = 'http://localhost:3000/api/en/rag/answer';
  const payload: string = JSON.stringify({
    q: randomQuery,
    lang: 'en',
    k: 8,
    maxContextTokens: 4000,
    filters: { type: 'artwork' },
  });

  const res = http.post(url, payload, {
    headers: { 'Content-Type': 'application/json' },
  });

  check(res, {
    'RAG: is status 200': (r: Response) => r.status === 200,
    'RAG: has answer': (r: Response) =>
      Object.prototype.hasOwnProperty.call(r.json() as RAGResponse, 'answer'),
  });

  sleep(Math.random() * 3 + 1);
}

/**
 * Test function for Artwork browsing endpoint performance
 *
 * This function tests the main artwork listing API which supports pagination
 * and is one of the most frequently accessed endpoints. It validates both
 * response structure and data consistency.
 *
 * API Features Tested:
 * - Pagination functionality
 * - Response structure validation
 * - Data type consistency
 * - Performance under sustained load
 *
 * Validation:
 * - HTTP 200 status code
 * - Response contains 'artworks' array
 * - Response contains 'total' count
 * - Data types are correct
 */
export function artworkTest(): void {
  const page: number = Math.floor(Math.random() * 10) + 1;
  const pageSize: number = 12;
  const url: string = `http://localhost:3000/api/en/artworks?page=${page}&pageSize=${pageSize}`;

  const res = http.get(url);

  check(res, {
    'Artworks: is status 200': (r: Response) => r.status === 200,
    'Artworks: has artworks array': (r: Response) =>
      Array.isArray((r.json() as ArtworkResponse).artworks),
    'Artworks: has total count': (r: Response) =>
      typeof (r.json() as ArtworkResponse).total === 'number',
  });

  sleep(Math.random() * 2 + 0.5);
}

/**
 * Test function for Movements listing endpoint performance
 *
 * This function tests the movements metadata endpoint which provides
 * information about art movements. This is typically a less frequently
 * accessed but important metadata endpoint.
 *
 * API Features Tested:
 * - Metadata retrieval performance
 * - Response structure validation
 * - Cache effectiveness (if implemented)
 *
 * Validation:
 * - HTTP 200 status code
 * - Response contains 'data' array
 * - Response structure is consistent
 */
export function movementsTest(): void {
  const res = http.get('http://localhost:3000/api/en/movements');

  check(res, {
    'Movements: is status 200': (r: Response) => r.status === 200,
    'Movements: has data array': (r: Response) =>
      Array.isArray((r.json() as MovementResponse).data),
  });

  sleep(0.5);
}

/**
 * Test function for Person browsing endpoint performance
 *
 * This function tests the person/artist listing API which supports pagination
 * and provides biographical information. It's an important secondary endpoint
 * for users exploring artist information.
 *
 * API Features Tested:
 * - Person pagination functionality
 * - Response structure validation
 * - Performance under load
 * - Data consistency
 *
 * Validation:
 * - HTTP 200 status code
 * - Response contains 'data' array (persons)
 * - Pagination metadata is present
 * - Data types are correct
 */
export function personTest(): void {
  const page: number = Math.floor(Math.random() * 5) + 1;
  const pageSize: number = 20;
  const url: string = `http://localhost:3000/api/en/persons?page=${page}&pageSize=${pageSize}`;

  const res = http.get(url);

  check(res, {
    'Persons: is status 200': (r: Response) => r.status === 200,
    'Persons: has persons array': (r: Response) =>
      Array.isArray((r.json() as PersonResponse).data),
    'Persons: has total count': (r: Response) =>
      typeof (r.json() as PersonResponse).pagination.total === 'number',
  });

  sleep(Math.random() * 2 + 0.5);
}

/**
 * Test function for Artwork detail endpoint performance
 *
 * This function tests individual artwork record retrieval, which is critical
 * for user experience when viewing specific artworks. Uses validated artwork IDs
 * from the setup function to ensure realistic testing without 404 errors.
 *
 * API Features Tested:
 * - Individual record retrieval performance
 * - Database query optimization
 * - Response structure validation
 * - Data completeness
 *
 * Performance Expectations:
 * - Fastest response time (< 500ms p95)
 * - High cache hit rate potential
 * - Consistent performance across different records
 *
 * @param data - Setup data containing validated artwork IDs
 */
export function artworkDetailTest(data: SetupData): void {
  const artworkIds: number[] = data?.artworkIds || [];
  if (artworkIds.length === 0) {
    console.warn(
      'No artwork IDs available for artworkDetailTest. Skipping request.'
    );
    return;
  }

  const randomArtworkId: number =
    artworkIds[Math.floor(Math.random() * artworkIds.length)];
  const res = http.get(
    `http://localhost:3000/api/en/artworks/${randomArtworkId}`
  );

  check(res, {
    'Artwork Detail: is status 200': (r: Response) => r.status === 200,
    'Artwork Detail: has data object': (r: Response) => {
      const response = r.json() as { data: unknown };
      return typeof response.data === 'object' && response.data !== null;
    },
    'Artwork Detail: has correct ID': (r: Response) => {
      const response = r.json() as { data: { id: number } };
      return response.data.id === randomArtworkId;
    },
  });

  sleep(0.5);
}
