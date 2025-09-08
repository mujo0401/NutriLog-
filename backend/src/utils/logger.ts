import winston from 'winston';
import { config } from '../config/index';

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

// Define colors for console output
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'blue',
  debug: 'green',
};

winston.addColors(colors);

// Create custom format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ level, message, timestamp, stack }) => {
    if (stack) {
      return `${timestamp} [${level}]: ${message}\n${stack}`;
    }
    return `${timestamp} [${level}]: ${message}`;
  })
);

// Create file format (without colors)
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create logger instance
export const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  levels,
  format: fileFormat,
  defaultMeta: { service: 'nutrilog-api' },
  transports: [
    // Write all logs with level 'error' and below to 'error.log'
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write all logs to the main log file
    new winston.transports.File({ 
      filename: config.LOG_FILE,
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    }),
  ],
});

// Add console transport for non-production environments
if (!config.IS_PRODUCTION) {
  logger.add(new winston.transports.Console({
    format: logFormat,
  }));
}

// Add production-specific transports
if (config.IS_PRODUCTION) {
  // In production, you might want to add transports for external logging services
  // like CloudWatch, Loggly, or other services
}

// Helper functions for structured logging
export const loggers = {
  auth: (message: string, meta?: object) => logger.info(message, { component: 'auth', ...meta }),
  database: (message: string, meta?: object) => logger.info(message, { component: 'database', ...meta }),
  api: (message: string, meta?: object) => logger.info(message, { component: 'api', ...meta }),
  external: (message: string, meta?: object) => logger.info(message, { component: 'external', ...meta }),
  error: (message: string, error?: Error | unknown, meta?: object) => {
    if (error instanceof Error) {
      logger.error(message, { error: error.message, stack: error.stack, ...meta });
    } else {
      logger.error(message, { error: String(error), ...meta });
    }
  },
};

// Request ID generator for tracing
export function generateRequestId(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

// Performance logger
export class PerformanceLogger {
  private startTime: number;
  private context: string;

  constructor(context: string) {
    this.context = context;
    this.startTime = Date.now();
  }

  end(message?: string): void {
    const duration = Date.now() - this.startTime;
    logger.info(`${this.context} ${message || 'completed'}`, {
      duration: `${duration}ms`,
      component: 'performance'
    });
  }
}

// Export default logger
export default logger;
