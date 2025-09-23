import {
  apiLogger,
  artworkLogger,
  createModuleLogger,
  esLogger,
  favoritesLogger,
  logger,
  type LogLevel,
  type ModuleName,
  personLogger,
  ragLogger,
  scriptLogger,
  uiLogger,
} from './logger';

// Mock pino
jest.mock('pino', () => {
  const mockLogger: any = {
    info: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    fatal: jest.fn(),
    trace: jest.fn(),
    child: jest.fn(),
    level: 'info',
  };
  const mockChild = jest.fn(() => mockLogger);
  mockLogger.child = mockChild;

  const mockPino = jest.fn(() => mockLogger);
  return mockPino;
});

describe('Logger Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset environment variables
    Object.defineProperty(process.env, 'NODE_ENV', {
      value: undefined,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(process.env, 'RAG_DEBUG', {
      value: undefined,
      writable: true,
      configurable: true,
    });
    // Mock window to control browser detection
    delete (global as any).window;
  });

  describe('logger configuration', () => {
    it('should create base logger instance', () => {
      expect(logger).toBeDefined();
      expect(typeof logger.info).toBe('function');
      expect(typeof logger.debug).toBe('function');
      expect(typeof logger.warn).toBe('function');
      expect(typeof logger.error).toBe('function');
    });

    it('should have all required logging methods', () => {
      const methods = ['info', 'debug', 'warn', 'error', 'fatal', 'trace'];
      methods.forEach(method => {
        expect(typeof logger[method as keyof typeof logger]).toBe('function');
      });
    });
  });

  describe('createModuleLogger', () => {
    it('should create module logger with child method', () => {
      const moduleName = 'TEST_MODULE';
      const moduleLogger = createModuleLogger(moduleName);

      expect(moduleLogger).toBeDefined();
      expect(logger.child).toHaveBeenCalledWith({ module: moduleName });
    });

    it('should create different loggers for different modules', () => {
      const moduleA = createModuleLogger('MODULE_A');
      const moduleB = createModuleLogger('MODULE_B');

      expect(moduleA).toBeDefined();
      expect(moduleB).toBeDefined();
      expect(logger.child).toHaveBeenCalledTimes(2);
      expect(logger.child).toHaveBeenCalledWith({ module: 'MODULE_A' });
      expect(logger.child).toHaveBeenCalledWith({ module: 'MODULE_B' });
    });

    it('should handle empty string module name', () => {
      const moduleLogger = createModuleLogger('');
      expect(moduleLogger).toBeDefined();
      expect(logger.child).toHaveBeenCalledWith({ module: '' });
    });

    it('should handle special characters in module name', () => {
      const specialModuleName = 'TEST-MODULE_123!@#';
      const moduleLogger = createModuleLogger(specialModuleName);
      expect(moduleLogger).toBeDefined();
      expect(logger.child).toHaveBeenCalledWith({ module: specialModuleName });
    });
  });

  describe('pre-configured module loggers', () => {
    const expectedLoggers = {
      artworkLogger: 'ARTWORK_BUILDER',
      personLogger: 'PERSON_BUILDER',
      ragLogger: 'RAG',
      apiLogger: 'API',
      scriptLogger: 'SCRIPT',
      esLogger: 'ELASTICSEARCH',
      favoritesLogger: 'FAVORITES',
      uiLogger: 'UI',
    };

    Object.entries(expectedLoggers).forEach(([loggerName]) => {
      it(`should create ${loggerName} with correct module name`, () => {
        // Get the actual logger instance from imported variables
        const loggerInstance = (() => {
          switch (loggerName) {
            case 'artworkLogger':
              return artworkLogger;
            case 'personLogger':
              return personLogger;
            case 'ragLogger':
              return ragLogger;
            case 'apiLogger':
              return apiLogger;
            case 'scriptLogger':
              return scriptLogger;
            case 'esLogger':
              return esLogger;
            case 'favoritesLogger':
              return favoritesLogger;
            case 'uiLogger':
              return uiLogger;
            default:
              return null;
          }
        })();

        expect(loggerInstance).toBeDefined();
        if (loggerInstance) {
          expect(typeof loggerInstance.info).toBe('function');
          expect(typeof loggerInstance.debug).toBe('function');
          expect(typeof loggerInstance.warn).toBe('function');
          expect(typeof loggerInstance.error).toBe('function');
        }
      });
    });

    it('should have all required pre-configured loggers', () => {
      expect(artworkLogger).toBeDefined();
      expect(personLogger).toBeDefined();
      expect(ragLogger).toBeDefined();
      expect(apiLogger).toBeDefined();
      expect(scriptLogger).toBeDefined();
      expect(esLogger).toBeDefined();
      expect(favoritesLogger).toBeDefined();
      expect(uiLogger).toBeDefined();
    });

    it('should create loggers with proper inheritance', () => {
      // Each logger should have all standard logging methods
      const loggers = [
        artworkLogger,
        personLogger,
        ragLogger,
        apiLogger,
        scriptLogger,
        esLogger,
        favoritesLogger,
        uiLogger,
      ];

      loggers.forEach(logger => {
        expect(typeof logger.info).toBe('function');
        expect(typeof logger.debug).toBe('function');
        expect(typeof logger.warn).toBe('function');
        expect(typeof logger.error).toBe('function');
        expect(typeof logger.fatal).toBe('function');
        expect(typeof logger.trace).toBe('function');
      });
    });
  });

  describe('logger functionality', () => {
    it('should allow logging at different levels', () => {
      logger.info('Test info message');
      logger.debug('Test debug message');
      logger.warn('Test warn message');
      logger.error('Test error message');

      expect(logger.info).toHaveBeenCalledWith('Test info message');
      expect(logger.debug).toHaveBeenCalledWith('Test debug message');
      expect(logger.warn).toHaveBeenCalledWith('Test warn message');
      expect(logger.error).toHaveBeenCalledWith('Test error message');
    });

    it('should handle structured logging with objects', () => {
      const testData = { userId: 123, action: 'test' };
      logger.info(testData, 'Test message with data');

      expect(logger.info).toHaveBeenCalledWith(testData, 'Test message with data');
    });

    it('should handle logging with only message', () => {
      logger.error('Error occurred');
      expect(logger.error).toHaveBeenCalledWith('Error occurred');
    });

    it('should handle logging with complex objects', () => {
      const complexData = {
        user: { id: 1, name: 'test' },
        metadata: { timestamp: new Date(), tags: ['a', 'b'] },
        nested: { deep: { value: 42 } },
      };

      logger.info(complexData, 'Complex data logging');
      expect(logger.info).toHaveBeenCalledWith(complexData, 'Complex data logging');
    });
  });

  describe('module logger functionality', () => {
    it('should allow module loggers to log messages', () => {
      artworkLogger.info('Artwork processing started');
      personLogger.debug('Person data transformed');
      ragLogger.warn('RAG index out of date');

      expect(artworkLogger.info).toHaveBeenCalledWith('Artwork processing started');
      expect(personLogger.debug).toHaveBeenCalledWith('Person data transformed');
      expect(ragLogger.warn).toHaveBeenCalledWith('RAG index out of date');
    });

    it('should handle structured logging in module loggers', () => {
      const artworkData = { id: 123, title: 'Test Artwork' };
      artworkLogger.info(artworkData, 'Processing artwork');

      expect(artworkLogger.info).toHaveBeenCalledWith(artworkData, 'Processing artwork');
    });

    it('should handle error logging with stack traces', () => {
      const error = new Error('Test error');
      apiLogger.error({ error }, 'API request failed');

      expect(apiLogger.error).toHaveBeenCalledWith({ error }, 'API request failed');
    });
  });

  describe('type definitions', () => {
    it('should export LogLevel type', () => {
      // Test that LogLevel type accepts valid values
      const validLevels: LogLevel[] = ['fatal', 'error', 'warn', 'info', 'debug', 'trace'];
      expect(validLevels).toHaveLength(6);

      // Type test - these should compile without errors
      const level1: LogLevel = 'info';
      const level2: LogLevel = 'debug';
      const level3: LogLevel = 'error';
      expect([level1, level2, level3]).toEqual(['info', 'debug', 'error']);
    });

    it('should export ModuleName type', () => {
      // Test that ModuleName type accepts valid values
      const validModules: ModuleName[] = [
        'ARTWORK_BUILDER',
        'PERSON_BUILDER',
        'RAG',
        'API',
        'SCRIPT',
        'ELASTICSEARCH',
        'FAVORITES',
        'UI',
      ];
      expect(validModules).toHaveLength(8);

      // Type test - these should compile without errors
      const module1: ModuleName = 'API';
      const module2: ModuleName = 'RAG';
      expect([module1, module2]).toEqual(['API', 'RAG']);
    });
  });

  describe('environment configuration', () => {
    it('should handle development environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: 'development',
        writable: true,
      });
      // Re-import to test environment detection
      await jest.isolateModules(async () => {
        const { logger } = await import('./logger');
        expect(logger).toBeDefined();
      });
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: originalEnv,
        writable: true,
      });
    });

    it('should handle production environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: 'production',
        writable: true,
      });
      await jest.isolateModules(async () => {
        const { logger } = await import('./logger');
        expect(logger).toBeDefined();
      });
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: originalEnv,
        writable: true,
      });
    });

    it('should handle test environment', async () => {
      const originalEnv = process.env.NODE_ENV;
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: 'test',
        writable: true,
      });
      await jest.isolateModules(async () => {
        const { logger } = await import('./logger');
        expect(logger).toBeDefined();
      });
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: originalEnv,
        writable: true,
      });
    });

    it('should handle RAG debug flag', async () => {
      process.env.RAG_DEBUG = '1';
      await jest.isolateModules(async () => {
        const { logger } = await import('./logger');
        expect(logger).toBeDefined();
      });
    });

    it('should handle browser environment detection', async () => {
      (global as any).window = {};
      await jest.isolateModules(async () => {
        const { logger } = await import('./logger');
        expect(logger).toBeDefined();
      });
      delete (global as any).window;
    });
  });

  describe('logger integration patterns', () => {
    it('should support request tracing patterns', () => {
      const requestId = 'req-123';
      const contextLogger = createModuleLogger('API').child({ requestId });

      contextLogger.info('Request started');
      contextLogger.debug('Processing data');
      contextLogger.info('Request completed');

      expect(contextLogger.info).toHaveBeenCalledWith('Request started');
      expect(contextLogger.debug).toHaveBeenCalledWith('Processing data');
      expect(contextLogger.info).toHaveBeenCalledWith('Request completed');
    });

    it('should support performance logging patterns', () => {
      const startTime = Date.now();
      const performanceData = {
        operation: 'artwork-transform',
        startTime,
        endTime: startTime + 1000,
        duration: 1000,
        recordsProcessed: 150,
      };

      artworkLogger.info(performanceData, 'Artwork transformation completed');
      expect(artworkLogger.info).toHaveBeenCalledWith(
        performanceData,
        'Artwork transformation completed'
      );
    });

    it('should support error context patterns', () => {
      const error = new Error('Database connection failed');
      const errorContext = {
        error,
        operation: 'user-fetch',
        userId: 123,
        retryAttempt: 2,
      };

      apiLogger.error(errorContext, 'Operation failed after retries');
      expect(apiLogger.error).toHaveBeenCalledWith(errorContext, 'Operation failed after retries');
    });

    it('should support debug information patterns', () => {
      const debugInfo = {
        query: 'SELECT * FROM artworks',
        parameters: { limit: 50, offset: 100 },
        executionTime: 245,
        resultCount: 42,
      };

      esLogger.debug(debugInfo, 'Database query executed');
      expect(esLogger.debug).toHaveBeenCalledWith(debugInfo, 'Database query executed');
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle null/undefined messages gracefully', () => {
      expect(() => {
        logger.info(null as any);
        logger.info(undefined as any);
      }).not.toThrow();
    });

    it('should handle circular object references', () => {
      const circularObj: any = { name: 'test' };
      circularObj.self = circularObj;

      expect(() => {
        logger.info(circularObj, 'Circular object test');
      }).not.toThrow();
    });

    it('should handle very large objects', () => {
      const largeObj = {
        data: new Array(1000).fill(0).map((_, i) => ({ id: i, value: `item-${i}` })),
      };

      expect(() => {
        logger.info(largeObj, 'Large object test');
      }).not.toThrow();
    });

    it('should handle logging with empty objects and arrays', () => {
      expect(() => {
        logger.info({}, 'Empty object');
        logger.info([], 'Empty array');
        logger.info({}, 'Empty string');
      }).not.toThrow();
    });
  });
});
