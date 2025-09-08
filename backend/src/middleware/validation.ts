import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { ValidationError } from './errorHandler';

// File upload interface for multer
interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination?: string;
  filename?: string;
  path?: string;
  buffer?: Buffer;
}

// Extend Express Request interface to include file upload properties
interface MulterRequest extends Request {
  file?: UploadedFile;
  files?: { [fieldname: string]: UploadedFile[] } | UploadedFile[];
}

// Generic validation middleware
export const validate = (schema: {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const errors: any[] = [];

      // Validate request body
      if (schema.body) {
        const bodyResult = schema.body.safeParse(req.body);
        if (!bodyResult.success) {
          errors.push(...bodyResult.error.issues.map(issue => ({
            field: `body.${issue.path.join('.')}`,
            message: issue.message,
            code: issue.code,
          })));
        }
      }

      // Validate request params
      if (schema.params) {
        const paramsResult = schema.params.safeParse(req.params);
        if (!paramsResult.success) {
          errors.push(...paramsResult.error.issues.map(issue => ({
            field: `params.${issue.path.join('.')}`,
            message: issue.message,
            code: issue.code,
          })));
        }
      }

      // Validate query parameters
      if (schema.query) {
        const queryResult = schema.query.safeParse(req.query);
        if (!queryResult.success) {
          errors.push(...queryResult.error.issues.map(issue => ({
            field: `query.${issue.path.join('.')}`,
            message: issue.message,
            code: issue.code,
          })));
        }
      }

      if (errors.length > 0) {
        console.error('Validation failed:', {
          url: req.url,
          method: req.method,
          query: req.query,
          body: req.body,
          params: req.params,
          errors: errors
        });
        throw new ValidationError('Validation failed', errors);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// Common validation schemas
export const commonSchemas = {
  // UUID parameter validation
  uuidParam: z.object({
    id: z.string().uuid('Invalid ID format'),
  }),

  // Date parameter validation
  dateParam: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  }),

  // Pagination query validation
  pagination: z.object({
    page: z.coerce.number().min(1, 'Page must be at least 1').optional().default(1),
    limit: z.coerce.number().min(1).max(100, 'Limit must be between 1 and 100').optional().default(20),
  }),

  // Search query validation
  search: z.object({
    q: z.string().min(1, 'Search query is required').max(200, 'Search query too long'),
    limit: z.coerce.number().min(1).max(50).optional().default(20),
  }),
};

// Input sanitization
export const sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
  // Remove any potential XSS attempts
  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return obj
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
        .replace(/javascript:/gi, '') // Remove javascript: protocols
        .replace(/on\w+\s*=/gi, '') // Remove event handlers
        .trim();
    }
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          sanitized[key] = sanitizeObject(obj[key]);
        }
      }
      return sanitized;
    }
    
    return obj;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

// File upload validation
export const validateFileUpload = (allowedTypes: string[], maxSize: number) => {
  return (req: MulterRequest, res: Response, next: NextFunction): void => {
    if (!req.file) {
      return next();
    }

    const file = req.file;

    // Check file type
    if (!allowedTypes.includes(file.mimetype)) {
      throw new ValidationError(`File type ${file.mimetype} not allowed. Allowed types: ${allowedTypes.join(', ')}`);
    }

    // Check file size
    if (file.size > maxSize) {
      throw new ValidationError(`File size ${file.size} exceeds maximum allowed size of ${maxSize} bytes`);
    }

    next();
  };
};
