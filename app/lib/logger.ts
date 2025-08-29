import pino from 'pino';

const isDevelopment = process.env.NODE_ENV !== 'production';
const isRagDebug = process.env.RAG_DEBUG === '1';

export const logger = pino({
  level: isDevelopment || isRagDebug ? 'debug' : 'info',
  transport: isDevelopment ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'HH:MM:ss',
      ignore: 'pid,hostname',
      singleLine: true,
    },
  } : undefined,
  formatters: {
    level: (label) => ({ level: label }),
  },
});

export const createModuleLogger = (module: string) => {
  return logger.child({ module });
};

export const artworkLogger = createModuleLogger('ARTWORK_BUILDER');
export const personLogger = createModuleLogger('PERSON_BUILDER');
export const ragLogger = createModuleLogger('RAG');
export const apiLogger = createModuleLogger('API');
export const scriptLogger = createModuleLogger('SCRIPT');
export const validationLogger = createModuleLogger('VALIDATION');
export const esLogger = createModuleLogger('ELASTICSEARCH');