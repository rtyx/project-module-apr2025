import pino from 'pino';

// Environment type definitions for better type safety
type NodeEnv = 'development' | 'production' | 'test';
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

// Logger configuration interface
interface LoggerConfig {
  level: LogLevel;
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

// Backend: Pino with pretty printing for readability
// Frontend: Regular Pino (structured JSON for browser console)
// Test: Simple logger without transport to avoid worker threads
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

export const logger = pino(loggerConfig);

// Type-safe module logger creator
export const createModuleLogger = (module: string): pino.Logger => {
  return logger.child({ module });
};

// Pre-configured module loggers with typed modules
type ModuleName =
  | 'ARTWORK_BUILDER'
  | 'PERSON_BUILDER'
  | 'RAG'
  | 'API'
  | 'SCRIPT'
  | 'ELASTICSEARCH'
  | 'FAVORITES'
  | 'UI';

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
