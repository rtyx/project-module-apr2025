import pino from 'pino';

/**
 * Defines the possible environment types for the application.
 */
type NodeEnv = 'development' | 'production' | 'test';

/**
 * Defines the available logging levels.
 */
type LogLevel =
  | 'fatal'
  | 'error'
  | 'warn'
  | 'info'
  | 'debug'
  | 'trace'
  | 'silent';

const NODE_ENV = (process.env.NODE_ENV as NodeEnv) || 'development';
const isDevelopment = NODE_ENV !== 'production';
const isTest = NODE_ENV === 'test';
const isRagDebug = process.env.RAG_DEBUG === '1';
const isBrowser = typeof window !== 'undefined';

/**
 * Interface for configuring the Pino logger.
 */
interface LoggerConfig {
  /** The minimum level for logs to be recorded. */
  level: LogLevel;
  /** Optional transport configuration for pretty printing in development. */
  transport?: {
    target: string;
    options: {
      colorize: boolean;
      translateTime: string;
      ignore: string;
      singleLine: boolean;
    };
  };
}

/**
 * Configuration for the Pino logger.
 * - In `test` environment, logging is `silent`.
 * - In `development` or when `RAG_DEBUG` is enabled, logging is `debug`.
 * - Otherwise, logging is `info`.
 * - Uses `pino-pretty` for transport in development environments (non-browser).
 */
const loggerConfig: LoggerConfig = {
  level: isTest ? 'silent' : isDevelopment || isRagDebug ? 'debug' : 'info',
  transport:
    !isBrowser && isDevelopment && !isTest
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
            singleLine: true,
          },
        }
      : undefined,
};

/**
 * The main application logger instance, configured with Pino.
 */
export const logger = pino(loggerConfig);

/**
 * Creates a type-safe child logger for a specific module.
 * @param module The name of the module to create a logger for.
 * @returns A Pino logger instance scoped to the given module.
 */
export const createModuleLogger = (module: string): pino.Logger => {
  return logger.child({ module });
};

/**
 * Defines the recognized module names for creating typed loggers.
 */
type ModuleName =
  | 'ARTWORK_BUILDER'
  | 'PERSON_BUILDER'
  | 'RAG'
  | 'API'
  | 'SCRIPT'
  | 'ELASTICSEARCH'
  | 'FAVORITES'
  | 'UI';

/**
 * Creates a child logger with a predefined, type-safe module name.
 * @param module The predefined module name.
 * @returns A Pino logger instance scoped to the given module.
 */
function createTypedModuleLogger(module: ModuleName): pino.Logger {
  return logger.child({ module });
}

export const artworkLogger = createTypedModuleLogger('ARTWORK_BUILDER');
export const personLogger = createTypedModuleLogger('PERSON_BUILDER');
export const ragLogger = createTypedModuleLogger('RAG');
export const apiLogger = createTypedModuleLogger('API');
export const scriptLogger = createTypedModuleLogger('SCRIPT');
export const esLogger = createTypedModuleLogger('ELASTICSEARCH');
export const favoritesLogger = createTypedModuleLogger('FAVORITES');
export const uiLogger = createTypedModuleLogger('UI');

/**
 * Common logging patterns and examples:
 *
 * ```typescript
 * import { apiLogger, ragLogger, artworkLogger } from '@/app/lib/logger';
 *
 * // API request logging
 * apiLogger.info({
 *   method: 'GET',
 *   path: '/api/artworks',
 *   duration: 123,
 *   status: 200
 * }, 'API request completed');
 *
 * // Error logging with context
 * apiLogger.error({
 *   error: err.message,
 *   stack: err.stack,
 *   userId: req.user?.id,
 *   endpoint: req.path
 * }, 'Request failed');
 *
 * // RAG operation logging
 * ragLogger.debug({
 *   query: 'impressionist paintings',
 *   model: 'gpt-4',
 *   tokensUsed: 1250,
 *   responseTime: 2300
 * }, 'RAG query processed');
 * ```
 */

// Export types for external use
export type { LogLevel, ModuleName };
