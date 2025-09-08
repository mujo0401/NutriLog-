import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger';
import { config } from '../config/index';

// Error types
interface AppError extends Error {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
}

// Custom error classes
export class ValidationError extends Error {
  statusCode = 400;
  code = 'ValidationError';
  isOperational = true;

  constructor(message: string, public details?: any[]) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends Error {
  statusCode = 401;
  code = 'AuthenticationError';
  isOperational = true;

  constructor(message: string = 'Authentication required') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  statusCode = 403;
  code = 'AuthorizationError';
  isOperational = true;

  constructor(message: string = 'Insufficient permissions') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends Error {
  statusCode = 404;
  code = 'NotFoundError';
  isOperational = true;

  constructor(resource: string = 'Resource') {
    super(`${resource} not found`);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  statusCode = 409;
  code = 'ConflictError';
  isOperational = true;

  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

// Error handler middleware
export const errorHandler = (
  error: AppError | ZodError | Prisma.PrismaClientKnownRequestError | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error
  logger.error('Error occurred:', error, {
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  // Default error response
  let statusCode = 500;
  let code = 'InternalServerError';
  let message = 'An unexpected error occurred';
  let details: any[] = [];

  // Handle different error types
  if (error instanceof ValidationError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.details || [];
  } else if (error instanceof AuthenticationError || 
             error instanceof AuthorizationError || 
             error instanceof NotFoundError || 
             error instanceof ConflictError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    code = 'ValidationError';
    message = 'Invalid request data';
    details = error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
      code: issue.code,
    }));
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const { code: prismaCode, meta } = error;
    
    switch (prismaCode) {
      case 'P2002':
        statusCode = 409;
        code = 'ConflictError';
        message = `Duplicate value for ${(meta?.target as string[])?.join(', ') || 'field'}`;
        break;
      case 'P2025':
        statusCode = 404;
        code = 'NotFoundError';
        message = 'Record not found';
        break;
      case 'P2003':
        statusCode = 400;
        code = 'ValidationError';
        message = 'Foreign key constraint violation';
        break;
      default:
        statusCode = 400;
        code = 'DatabaseError';
        message = 'Database operation failed';
    }
  } else if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    statusCode = 500;
    code = 'DatabaseError';
    message = 'Unknown database error occurred';
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    code = 'ValidationError';
    message = 'Invalid data provided to database';
  } else if ('statusCode' in error && error.statusCode) {
    statusCode = error.statusCode;
    code = error.code || 'HttpError';
    message = error.message;
  }

  // Don't expose internal errors in production
  if (config.IS_PRODUCTION && statusCode === 500) {
    message = 'Internal server error';
  }

  // Send error response
  res.status(statusCode).json({
    error: code,
    message,
    ...(details.length > 0 && { details }),
    timestamp: new Date().toISOString(),
    ...(config.IS_DEVELOPMENT && { stack: error.stack }),
  });
};

// 404 handler for undefined routes
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    error: 'NotFound',
    message: `Route ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
  });
};

// Async error wrapper
export const asyncHandler = <T extends Request, U extends Response>(
  fn: (req: T, res: U, next: NextFunction) => Promise<any>
) => {
  return (req: T, res: U, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
