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
      // MONGODB_URI is missing

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI'
      );
    });

    it('should throw error when MONGODB_DB_NAME is missing', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      // MONGODB_DB_NAME is missing

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_DB_NAME'
      );
    });

    it('should throw error when both variables are missing', () => {
      // Both variables are missing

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

    it('should handle undefined variables', () => {
      process.env.MONGODB_URI = undefined;
      process.env.MONGODB_DB_NAME = undefined;

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI, MONGODB_DB_NAME'
      );
    });

    it('should accept valid MongoDB URI formats', () => {
      const validUris = [
        'mongodb://localhost:27017/test',
        'mongodb://user:password@localhost:27017/test',
        'mongodb://localhost:27017,localhost:27018/test?replicaSet=rs0',
        'mongodb+srv://user:password@cluster.mongodb.net/test',
        'mongodb://127.0.0.1:27017/test',
      ];

      validUris.forEach(uri => {
        process.env.MONGODB_URI = uri;
        process.env.MONGODB_DB_NAME = 'test_db';

        expect(() => validateMongoConfig()).not.toThrow();
      });
    });

    it('should accept valid database names', () => {
      const validDbNames = [
        'gazing_head',
        'test-db',
        'db123',
        'my_database',
        'DB_NAME',
      ];

      validDbNames.forEach(dbName => {
        process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
        process.env.MONGODB_DB_NAME = dbName;

        expect(() => validateMongoConfig()).not.toThrow();
      });
    });

    it('should handle partial configuration correctly', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      // MONGODB_DB_NAME is missing

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_DB_NAME'
      );

      process.env.MONGODB_URI = '';
      process.env.MONGODB_DB_NAME = 'test_db';

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI'
      );
    });
  });

  describe('environment variable validation edge cases', () => {
    it('should handle whitespace-only values', () => {
      process.env.MONGODB_URI = '   ';
      process.env.MONGODB_DB_NAME = '\t\n';

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI, MONGODB_DB_NAME'
      );
    });

    it('should handle null-like string values', () => {
      process.env.MONGODB_URI = 'null';
      process.env.MONGODB_DB_NAME = 'undefined';

      // These are valid string values, even if they look like null/undefined
      expect(() => validateMongoConfig()).not.toThrow();
    });

    it('should preserve exact error message format', () => {
      process.env.MONGODB_URI = '';
      process.env.MONGODB_DB_NAME = '';

      let caught: any;
      try {
        validateMongoConfig();
      } catch (error: any) {
        caught = error;
      }
      expect(caught).toBeInstanceOf(Error);
      expect(caught.message).toBe(
        'Missing required MongoDB environment variables: MONGODB_URI, MONGODB_DB_NAME'
      );
    });

    it('should be case-sensitive for environment variable names', () => {
      process.env.mongodb_uri = 'mongodb://localhost:27017/test'; // lowercase
      process.env.MONGODB_DB_NAME = 'test_db';

      expect(() => validateMongoConfig()).toThrow(
        'Missing required MongoDB environment variables: MONGODB_URI'
      );
    });

    it('should handle very long environment variable values', () => {
      const longUri = 'mongodb://' + 'a'.repeat(1000) + ':27017/test';
      const longDbName = 'db_' + 'b'.repeat(500);

      process.env.MONGODB_URI = longUri;
      process.env.MONGODB_DB_NAME = longDbName;

      expect(() => validateMongoConfig()).not.toThrow();
    });

    it('should handle special characters in values', () => {
      process.env.MONGODB_URI =
        'mongodb://user:p@ssw0rd!@localhost:27017/test?authSource=admin';
      process.env.MONGODB_DB_NAME = 'test-db_name.with.dots';

      expect(() => validateMongoConfig()).not.toThrow();
    });
  });

  describe('function behavior consistency', () => {
    it('should return same result for multiple calls with same environment', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      process.env.MONGODB_DB_NAME = 'gazing_head';

      const result1 = validateMongoConfig();
      const result2 = validateMongoConfig();

      expect(result1).toBe(result2);
      expect(result1).toBe(true);
    });

    it('should immediately reflect environment changes', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      process.env.MONGODB_DB_NAME = 'gazing_head';

      expect(validateMongoConfig()).toBe(true);

      delete process.env.MONGODB_URI;

      expect(() => validateMongoConfig()).toThrow();
    });

    it('should not modify environment variables', () => {
      const originalUri = 'mongodb://localhost:27017/test';
      const originalDbName = 'gazing_head';

      process.env.MONGODB_URI = originalUri;
      process.env.MONGODB_DB_NAME = originalDbName;

      validateMongoConfig();

      expect(process.env.MONGODB_URI).toBe(originalUri);
      expect(process.env.MONGODB_DB_NAME).toBe(originalDbName);
    });

    it('should not have side effects', () => {
      const envBefore = { ...process.env };

      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      process.env.MONGODB_DB_NAME = 'gazing_head';

      validateMongoConfig();

      // Should only have added the two variables we set
      expect(Object.keys(process.env).length).toBe(
        Object.keys(envBefore).length + 2
      );
    });
  });

  describe('error object properties', () => {
    it('should throw Error instances', () => {
      let caught: any;
      try {
        validateMongoConfig();
      } catch (error: any) {
        caught = error;
      }
      expect(caught).toBeInstanceOf(Error);
      expect(caught.name).toBe('Error');
    });

    it('should have proper error message structure', () => {
      let caught: any;
      try {
        validateMongoConfig();
      } catch (error: any) {
        caught = error;
      }
      expect(caught.message).toMatch(
        /^Missing required MongoDB environment variables:/
      );
      expect(caught.message).toContain('MONGODB_URI');
      expect(caught.message).toContain('MONGODB_DB_NAME');
    });

    it('should include all missing variables in error message', () => {
      // Test with only one missing
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';

      let caught: any;
      try {
        validateMongoConfig();
      } catch (error: any) {
        caught = error;
      }
      expect(caught.message).toContain('MONGODB_DB_NAME');
      expect(caught.message).not.toContain('MONGODB_URI');
    });
  });

  describe('integration scenarios', () => {
    it('should work in typical development environment', () => {
      (process.env as any).NODE_ENV = 'development';
      process.env.MONGODB_URI = 'mongodb://localhost:27017/gazing_head_dev';
      process.env.MONGODB_DB_NAME = 'gazing_head_dev';

      expect(() => validateMongoConfig()).not.toThrow();
    });

    it('should work in typical production environment', () => {
      (process.env as any).NODE_ENV = 'production';
      process.env.MONGODB_URI =
        'mongodb+srv://user:password@cluster.mongodb.net/gazing_head?retryWrites=true&w=majority';
      process.env.MONGODB_DB_NAME = 'gazing_head';

      expect(() => validateMongoConfig()).not.toThrow();
    });

    it('should work in test environment', () => {
      (process.env as any).NODE_ENV = 'test';
      process.env.MONGODB_URI = 'mongodb://localhost:27017/gazing_head_test';
      process.env.MONGODB_DB_NAME = 'gazing_head_test';

      expect(() => validateMongoConfig()).not.toThrow();
    });

    it('should work with Docker environment variables', () => {
      process.env.MONGODB_URI = 'mongodb://mongo:27017/gazing_head';
      process.env.MONGODB_DB_NAME = 'gazing_head';

      expect(() => validateMongoConfig()).not.toThrow();
    });

    it('should validate before any database operations', () => {
      // This simulates validation being called before attempting to connect
      delete process.env.MONGODB_URI;
      delete process.env.MONGODB_DB_NAME;

      expect(() => validateMongoConfig()).toThrow();

      // Setting them after should work
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      process.env.MONGODB_DB_NAME = 'test';

      expect(() => validateMongoConfig()).not.toThrow();
    });
  });
});
