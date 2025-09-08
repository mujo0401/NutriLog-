import { Request, Response, NextFunction } from 'express';
import { logger, PerformanceLogger } from '../utils/logger';

// Performance monitoring middleware
export const performanceMonitor = (req: Request, res: Response, next: NextFunction): void => {
  const perfLogger = new PerformanceLogger(`${req.method} ${req.originalUrl}`);
  
  // Add performance logger to request for use in routes
  (req as any).perfLogger = perfLogger;

  // Monitor response time
  const originalSend = res.send;
  res.send = function(body: any) {
    perfLogger.end(`Response sent (${res.statusCode})`);
    
    // Log slow requests (>500ms)
    const duration = Date.now() - perfLogger['startTime'];
    if (duration > 500) {
      logger.warn('Slow request detected', {
        method: req.method,
        url: req.originalUrl,
        duration: `${duration}ms`,
        statusCode: res.statusCode,
        userAgent: req.get('User-Agent'),
        ip: req.ip,
      });
    }

    return originalSend.call(this, body);
  };

  next();
};

// Database query performance monitor
export class DatabasePerformanceMonitor {
  private static slowQueryThreshold = 200; // 200ms

  static logSlowQuery(query: string, duration: number, params?: any): void {
    if (duration > this.slowQueryThreshold) {
      logger.warn('Slow database query detected', {
        query: query.substring(0, 500), // Truncate long queries
        duration: `${duration}ms`,
        params: params ? JSON.stringify(params).substring(0, 200) : undefined,
        component: 'database-performance',
      });
    }
  }

  static async monitorQuery<T>(
    queryName: string,
    queryFn: () => Promise<T>
  ): Promise<T> {
    const startTime = Date.now();
    
    try {
      const result = await queryFn();
      const duration = Date.now() - startTime;
      
      if (duration > this.slowQueryThreshold) {
        logger.warn('Slow query detected', {
          queryName,
          duration: `${duration}ms`,
          component: 'database-performance',
        });
      }
      
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      logger.error('Query failed', error, {
        queryName,
        duration: `${duration}ms`,
        component: 'database-performance',
      });
      throw error;
    }
  }
}

// API response size monitor
export const responseSizeMonitor = (req: Request, res: Response, next: NextFunction): void => {
  const originalSend = res.send;
  
  res.send = function(body: any) {
    const size = Buffer.byteLength(body || '', 'utf8');
    
    // Log large responses (>1MB)
    if (size > 1024 * 1024) {
      logger.warn('Large response detected', {
        method: req.method,
        url: req.originalUrl,
        responseSize: `${(size / 1024 / 1024).toFixed(2)}MB`,
        component: 'response-performance',
      });
    }

    return originalSend.call(this, body);
  };

  next();
};

// Memory usage monitor
export class MemoryMonitor {
  private static checkInterval = 30000; // 30 seconds
  private static warningThreshold = 500 * 1024 * 1024; // 500MB
  private static criticalThreshold = 800 * 1024 * 1024; // 800MB

  static start(): void {
    setInterval(() => {
      const memUsage = process.memoryUsage();
      
      if (memUsage.heapUsed > this.criticalThreshold) {
        logger.error('Critical memory usage detected', {
          heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
          heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
          external: `${(memUsage.external / 1024 / 1024).toFixed(2)}MB`,
          component: 'memory-monitor',
        });
      } else if (memUsage.heapUsed > this.warningThreshold) {
        logger.warn('High memory usage detected', {
          heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
          heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
          component: 'memory-monitor',
        });
      }
    }, this.checkInterval);
  }
}

// Cache performance monitor
export class CachePerformanceMonitor {
  private static hits = 0;
  private static misses = 0;

  static recordHit(): void {
    this.hits++;
  }

  static recordMiss(): void {
    this.misses++;
  }

  static getStats(): { hits: number; misses: number; hitRate: number } {
    const total = this.hits + this.misses;
    const hitRate = total > 0 ? (this.hits / total) * 100 : 0;
    
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: Math.round(hitRate * 100) / 100,
    };
  }

  static logStats(): void {
    const stats = this.getStats();
    logger.info('Cache performance stats', {
      ...stats,
      component: 'cache-performance',
    });
  }

  static resetStats(): void {
    this.hits = 0;
    this.misses = 0;
  }
}
