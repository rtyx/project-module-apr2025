import { validateMongoConfig } from '@/ingest/mongodb/config';

describe('MongoDB Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    // Clear environment variables
    process.env = { NODE_ENV: 'test' } as any;
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe('validateMongoConfig', () => {
    it('should return true when all required variables are present', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      process.env.MONGODB_DB_NAME = 'gazing_head';

      expect(validateMongoConfig()).toBe(true);
    });

    it('should throw error when MONGODB_URI is missing', () => {
      process.env.MONGODB_DB_NAME = 'gazing_head';

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI'
      );
    });

    it('should throw error when MONGODB_DB_NAME is missing', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_DB_NAME'
      );
    });

    it('should throw error when both variables are missing', () => {
      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI, MONGODB_DB_NAME'
      );
    });

    it('should throw error when variables are empty strings', () => {
      process.env.MONGODB_URI = '';
      process.env.MONGODB_DB_NAME = '';

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI, MONGODB_DB_NAME'
      );
    });

    it('should accept valid MongoDB URI formats', () => {
      const validUris = [
        'mongodb://localhost:27017/test',
        'mongodb://user:password@localhost:27017/test',
        'mongodb+srv://user:password@cluster.mongodb.net/test',
      ];

      validUris.forEach(uri => {
        process.env.MONGODB_URI = uri;
        process.env.MONGODB_DB_NAME = 'test_db';

        expect(() => validateMongoConfig()).not.toThrow();
      });
    });

    it('should work in different environments', () => {
      // Development
      process.env.MONGODB_URI = 'mongodb://localhost:27017/gazing_head_dev';
      process.env.MONGODB_DB_NAME = 'gazing_head_dev';
      expect(() => validateMongoConfig()).not.toThrow();

      // Production
      process.env.MONGODB_URI = 'mongodb+srv://user:password@cluster.mongodb.net/gazing_head';
      process.env.MONGODB_DB_NAME = 'gazing_head';
      expect(() => validateMongoConfig()).not.toThrow();

      // Docker
      process.env.MONGODB_URI = 'mongodb://mongo:27017/gazing_head';
      process.env.MONGODB_DB_NAME = 'gazing_head';
      expect(() => validateMongoConfig()).not.toThrow();
    });
  });
});
