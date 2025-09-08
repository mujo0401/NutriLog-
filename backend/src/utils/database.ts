import { PrismaClient } from '@prisma/client';
import { config } from '@/config';
import { logger } from './logger';

// Extend Prisma Client with soft delete functionality if needed
class ExtendedPrismaClient extends PrismaClient {
  constructor() {
    super({
      log: config.IS_DEVELOPMENT 
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
      errorFormat: 'pretty',
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Failed to connect to database:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    logger.info('Database disconnected');
  }
}

// Create singleton instance
export const prisma = new ExtendedPrismaClient();

// Error handling for unhandled promise rejections
prisma.$on('error', (event) => {
  logger.error('Prisma error:', event);
});

// Query logging in development
if (config.IS_DEVELOPMENT) {
  prisma.$on('query', (event) => {
    logger.debug(`Query: ${event.query}`);
    logger.debug(`Params: ${event.params}`);
    logger.debug(`Duration: ${event.duration}ms`);
  });
}

// Health check function
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database health check failed:', error);
    return false;
  }
}

// Transaction helper
export async function withTransaction<T>(
  callback: (tx: Omit<ExtendedPrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use'>) => Promise<T>
): Promise<T> {
  return await prisma.$transaction(callback);
}

// Cleanup function for graceful shutdown
export async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect();
    logger.info('Database connection closed');
  } catch (error) {
    logger.error('Error closing database connection:', error);
    throw error;
  }
}
