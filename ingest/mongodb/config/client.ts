/**
 * @fileoverview MongoDB client configuration and connection management.
 *
 * This module provides a singleton MongoDB client instance with proper connection pooling
 * and environment-specific optimizations. It handles connection reuse in development
 * and proper initialization in production environments.
 *
 * Key features:
 * - Singleton pattern for connection reuse
 * - Development-specific global connection caching
 * - Environment variable validation
 * - Lazy initialization with thenable interface
 *
 * @example
 * ```typescript
 * import clientPromise, { getDb, getCollection } from './client';
 *
 * // Get database instance
 * const db = await getDb();
 *
 * // Get a specific collection
 * const usersCollection = await getCollection<User>('users');
 *
 * // Use the client directly
 * const client = await clientPromise;
 * ```
 */
import { Db, Document, MongoClient } from 'mongodb';

/** MongoDB connection options */
const options = {} as any;

/** Singleton MongoClient instance */
let client: MongoClient | undefined;

/** Promise for the MongoClient connection */
let clientPromise: Promise<MongoClient> | undefined;

/**
 * Validates that required MongoDB environment variables are present.
 *
 * @throws {Error} When MONGODB_URI is not defined in environment variables
 */
function ensureEnv() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Please add your Mongo URI to .env or .env.local');
  }
}

/**
 * Initializes a new MongoDB client connection.
 *
 * In development, uses global caching to prevent multiple connections during
 * hot reloads. In production, creates a fresh connection for each initialization.
 *
 * @returns Promise that resolves to a connected MongoClient instance
 * @throws {Error} When MONGODB_URI environment variable is missing
 */
function initClient(): Promise<MongoClient> {
  ensureEnv();
  const uri = process.env.MONGODB_URI as string;

  if (process.env.NODE_ENV === 'development') {
    // In development, use global caching to prevent multiple connections
    // during Next.js hot reloads
    const globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>;
    };
    if (!globalWithMongo._mongoClientPromise) {
      const c = new (MongoClient as any)(uri, options) as MongoClient;
      globalWithMongo._mongoClientPromise =
        typeof (c as any).connect === 'function'
          ? (c as any).connect()
          : Promise.resolve(c);
      client = c;
    }
    return globalWithMongo._mongoClientPromise!;
  }

  // In production, create a fresh connection
  const c = new (MongoClient as any)(uri, options) as MongoClient;
  client = c;
  return typeof (c as any).connect === 'function'
    ? (c as any).connect()
    : Promise.resolve(c);
}

/**
 * Internal function to get or create the client promise.
 * Implements lazy initialization to defer connection until actually needed.
 *
 * @returns Promise that resolves to a connected MongoClient instance
 */
function getClientPromiseInternal(): Promise<MongoClient> {
  if (!clientPromise) {
    clientPromise = initClient();
  }
  return clientPromise;
}

/**
 * Thenable object that provides lazy initialization of the MongoDB client.
 * This allows the module to be imported without immediately establishing a connection.
 *
 * @example
 * ```typescript
 * import clientPromise from './client';
 * const client = await clientPromise;
 * ```
 */
const thenable: Promise<MongoClient> = {
  then: (resolve: any, reject: any) =>
    getClientPromiseInternal().then(resolve, reject),
} as any;

export default thenable;

/**
 * Gets the MongoDB database instance.
 *
 * Uses the database name from MONGODB_DB_NAME environment variable,
 * falling back to 'gazing_head' as the default database name.
 *
 * @returns Promise that resolves to the database instance
 * @throws {Error} When MongoDB connection fails
 *
 * @example
 * ```typescript
 * const db = await getDb();
 * const collection = db.collection('users');
 * ```
 */
export async function getDb(): Promise<Db> {
  const c = await getClientPromiseInternal();
  return c.db(process.env.MONGODB_DB_NAME || 'gazing_head');
}

/**
 * Gets a typed MongoDB collection instance.
 *
 * @template T - The document type for the collection
 * @param collectionName - Name of the collection to retrieve
 * @returns Promise that resolves to a typed MongoDB collection
 * @throws {Error} When MongoDB connection or database access fails
 *
 * @example
 * ```typescript
 * interface User extends Document {
 *   name: string;
 *   email: string;
 * }
 *
 * const usersCollection = await getCollection<User>('users');
 * const user = await usersCollection.findOne({ email: 'user@example.com' });
 * ```
 */
export async function getCollection<T extends Document>(
  collectionName: string
) {
  const db = await getDb();
  return db.collection<T>(collectionName);
}
