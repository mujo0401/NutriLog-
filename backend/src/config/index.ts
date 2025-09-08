import * as dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Environment schema validation
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),
  
  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('24h'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  
  // Server
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PREFIX: z.string().default('/api'),
  
  // CORS
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  
  // External APIs
  USDA_API_KEY: z.string().optional(),
  USDA_BASE_URL: z.string().url().default('https://api.nal.usda.gov/fdc/v1'),
  OPENFOODFACTS_BASE_URL: z.string().url().default('https://world.openfoodfacts.org/api/v0'),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(15 * 60 * 1000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
  
  // File Upload
  MAX_FILE_SIZE: z.coerce.number().default(5 * 1024 * 1024), // 5MB
  UPLOAD_PATH: z.string().default('./uploads'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FILE: z.string().default('./logs/app.log'),
});

// Validate environment variables
const envResult = envSchema.safeParse(process.env);

if (!envResult.success) {
  console.error('❌ Invalid environment variables:');
  envResult.error.issues.forEach((issue) => {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  });
  process.exit(1);
}

const env = envResult.data;

// Export configuration
export const config = {
  // Database
  DATABASE_URL: env.DATABASE_URL,
  
  // JWT
  JWT_SECRET: env.JWT_SECRET,
  JWT_REFRESH_SECRET: env.JWT_REFRESH_SECRET,
  JWT_EXPIRES_IN: env.JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN: env.JWT_REFRESH_EXPIRES_IN,
  
  // Server
  PORT: env.PORT,
  NODE_ENV: env.NODE_ENV,
  API_PREFIX: env.API_PREFIX,
  
  // CORS
  FRONTEND_URL: env.FRONTEND_URL,
  ALLOWED_ORIGINS: env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()),
  
  // External APIs
  USDA_API_KEY: env.USDA_API_KEY,
  USDA_BASE_URL: env.USDA_BASE_URL,
  OPENFOODFACTS_BASE_URL: env.OPENFOODFACTS_BASE_URL,
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: env.RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS: env.RATE_LIMIT_MAX_REQUESTS,
  
  // File Upload
  MAX_FILE_SIZE: env.MAX_FILE_SIZE,
  UPLOAD_PATH: env.UPLOAD_PATH,
  
  // Logging
  LOG_LEVEL: env.LOG_LEVEL,
  LOG_FILE: env.LOG_FILE,
  
  // Computed values
  IS_DEVELOPMENT: env.NODE_ENV === 'development',
  IS_PRODUCTION: env.NODE_ENV === 'production',
  IS_TEST: env.NODE_ENV === 'test',
} as const;

// Type for configuration
export type Config = typeof config;
