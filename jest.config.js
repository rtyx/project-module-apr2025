/**
 * @fileoverview Jest configuration for the museum application.
 *
 * This configuration sets up Jest testing framework with Next.js integration,
 * MongoDB testing support, and TypeScript compatibility. It includes path
 * mapping, coverage collection, and optimized settings for CI/CD environments.
 *
 * Key features:
 * - Next.js preset with app directory support
 * - Node.js test environment for server-side testing
 * - Path aliases matching Next.js configuration
 * - MongoDB connection handling in tests
 * - Coverage collection from app directory
 * - Single worker for database test stability
 *
 * @example
 * ```bash
 * # Run all tests
 * npm test
 *
 * # Run tests with coverage
 * npm run test:coverage
 *
 * # Run tests in watch mode
 * npm run test:watch
 * ```
 */
import nextJest from 'next/jest.js';

/** Create Jest configuration with Next.js preset */
const createJestConfig = nextJest({
  dir: './',
});

/** Custom Jest configuration for the museum application */
const customJestConfig = {
  /** Setup files to run after Jest environment is set up */
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],

  /** Use Node.js environment for server-side testing */
  testEnvironment: 'node',

  /** Ignore patterns for test file discovery */
  testPathIgnorePatterns: [
    '<rootDir>/.next/', // Next.js build output
    '<rootDir>/node_modules/', // Dependencies
    '<rootDir>/test/fixtures/', // Test data files
    '<rootDir>/tests/e2e/', // Playwright e2e tests
  ],

  /** Module path mapping to match Next.js aliases */
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1', // Support @/ imports
  },

  /** Coverage collection configuration */
  collectCoverageFrom: [
    'app/**/*.{js,jsx,ts,tsx}', // Include all app source files
    '!app/**/*.d.ts', // Exclude TypeScript declaration files
    '!app/**/*.stories.{js,jsx,ts,tsx}', // Exclude Storybook files
  ],

  /** Test environment options for Node.js */
  testEnvironmentOptions: {
    customExportConditions: [''], // Support modern module resolution
  },

  /** Module resolution directories */
  moduleDirectories: ['node_modules', '<rootDir>/'],

  /** Test timeout for async operations (MongoDB, API calls) */
  testTimeout: 10000,

  /** Force exit to handle lingering connections */
  forceExit: true,

  /** Detect and warn about open handles */
  detectOpenHandles: true,

  /** Use single worker for database test stability */
  maxWorkers: 1,
};

export default createJestConfig(customJestConfig);
