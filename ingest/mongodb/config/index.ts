/**
 * @fileoverview MongoDB configuration module entry point.
 *
 * This module serves as the main entry point for MongoDB configuration and utilities.
 * It exports client connections, database access functions, and configuration validation.
 *
 * @example
 * ```typescript
 * import { clientPromise, getDb, getCollection, validateMongoConfig } from './config';
 *
 * // Validate configuration on startup
 * validateMongoConfig();
 *
 * // Use database functions
 * const db = await getDb();
 * const collection = await getCollection('users');
 * ```
 */

// Re-export MongoDB client functionality
export { default as clientPromise, getCollection, getDb } from './client';

/**
 * Validates that all required MongoDB environment variables are present and non-empty.
 *
 * Checks for the presence of:
 * - MONGODB_URI: The MongoDB connection string
 * - MONGODB_DB_NAME: The name of the database to use
 *
 * @returns true if all required environment variables are present
 * @throws {Error} When any required environment variables are missing or empty
 *
 * @example
 * ```typescript
 * try {
 *   validateMongoConfig();
 *   console.log('MongoDB configuration is valid');
 * } catch (error) {
 *   console.error('Invalid MongoDB configuration:', error.message);
 *   process.exit(1);
 * }
 * ```
 */
export function validateMongoConfig() {
  const required = ['MONGODB_URI', 'MONGODB_DB_NAME'];
  const missing = required.filter(key => {
    const v = process.env[key];
    return !v || String(v).trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required MongoDB environment variables: ${missing.join(', ')}`
    );
  }

  return true;
}
