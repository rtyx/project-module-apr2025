import {
  apiLogger,
  artworkLogger,
  createModuleLogger,
  logger,
  ragLogger,
} from './logger';

describe('Logger', () => {
  describe('basic logger functionality', () => {
    it('should create a basic logger', () => {
      expect(logger).toBeDefined();
      expect(typeof logger.info).toBe('function');
      expect(typeof logger.error).toBe('function');
      expect(typeof logger.warn).toBe('function');
      expect(typeof logger.debug).toBe('function');
    });

    it('should create module loggers', () => {
      const testLogger = createModuleLogger('TEST');
      expect(testLogger).toBeDefined();
      expect(typeof testLogger.info).toBe('function');
    });

    it('should have pre-configured module loggers', () => {
      expect(artworkLogger).toBeDefined();
      expect(ragLogger).toBeDefined();
      expect(apiLogger).toBeDefined();
    });
  });

  describe('logging levels in test environment', () => {
    it('should respect test environment configuration', () => {
      expect(process.env.NODE_ENV).toBe('test');
    });

    it('should not throw when logging in test environment', () => {
      expect(() => {
        logger.info('Test info message');
        logger.warn('Test warning message');
        logger.error('Test error message');
      }).not.toThrow();
    });
  });

  describe('module-specific loggers', () => {
    it('should create artwork logger', () => {
      expect(artworkLogger).toBeDefined();
      expect(() => artworkLogger.info('artwork test')).not.toThrow();
    });

    it('should create RAG logger', () => {
      expect(ragLogger).toBeDefined();
      expect(() => ragLogger.info('rag test')).not.toThrow();
    });

    it('should create API logger', () => {
      expect(apiLogger).toBeDefined();
      expect(() => apiLogger.info('api test')).not.toThrow();
    });
  });

  describe('custom module logger creation', () => {
    it('should create custom module logger', () => {
      const customLogger = createModuleLogger('CUSTOM_MODULE');
      expect(customLogger).toBeDefined();
      expect(() => customLogger.info('custom test')).not.toThrow();
    });

    it('should handle module logger with context', () => {
      const contextLogger = createModuleLogger('CONTEXT_TEST');
      expect(() => {
        contextLogger.info({ userId: 123, action: 'test' }, 'context test');
      }).not.toThrow();
    });
  });
});
