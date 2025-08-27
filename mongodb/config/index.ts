// MongoDB Configuration Index
// This file exports all MongoDB-related functionality

export { default as clientPromise, getCollection, getDb } from './client';

// MongoDB connection string validation
export function validateMongoConfig() {
  const required = ['MONGODB_URI', 'MONGODB_DB_NAME'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required MongoDB environment variables: ${missing.join(', ')}`
    );
  }

  return true;
}
