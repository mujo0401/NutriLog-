import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import 'express-async-errors';

// Config
import { config } from './config/index';
import { logger } from './utils/logger';
import { prisma } from './utils/database';
import passport from './config/passport';

// Middleware
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

// Routes
import authRoutes from './routes/auth';
import oauthRoutes from './routes/oauth';
import foodRoutes from './routes/foods';
import mealRoutes from './routes/meals';
import analyticsRoutes from './routes/analytics';
import userRoutes from './routes/users';

class Server {
  public app: express.Application;

  constructor() {
    this.app = express();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }
    }));

    // CORS configuration
    this.app.use(cors({
      origin: config.ALLOWED_ORIGINS,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.RATE_LIMIT_WINDOW_MS,
      max: config.RATE_LIMIT_MAX_REQUESTS,
      message: {
        error: 'TooManyRequests',
        message: 'Too many requests from this IP, please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use(limiter);

    // Basic middleware
    this.app.use(compression());
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    this.app.use(cookieParser());

    // Session middleware for OAuth
    this.app.use(session({
      secret: config.JWT_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false } // Set to true in production with HTTPS
    }));

    // Passport middleware
    this.app.use(passport.initialize());
    this.app.use(passport.session());

    // Request logging
    this.app.use(requestLogger);
  }

  private initializeRoutes(): void {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.NODE_ENV,
      });
    });

    // API routes
    const apiRouter = express.Router();
    
    apiRouter.use('/auth', authRoutes);
    apiRouter.use('/auth', oauthRoutes);
    apiRouter.use('/foods', foodRoutes);
    apiRouter.use('/meals', mealRoutes);
    apiRouter.use('/analytics', analyticsRoutes);
    apiRouter.use('/users', userRoutes);

    this.app.use(config.API_PREFIX, apiRouter);

    // 404 handler for API routes
    this.app.use(config.API_PREFIX, (req, res) => {
      res.status(404).json({
        error: 'NotFound',
        message: 'API endpoint not found',
        timestamp: new Date().toISOString(),
      });
    });

    // Root route
    this.app.get('/', (req, res) => {
      res.json({
        message: 'NutriLog API',
        version: '1.0.0',
        documentation: `${req.protocol}://${req.get('host')}/api-docs`,
        status: 'active',
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use(errorHandler);
  }

  public async start(): Promise<void> {
    try {
      // Test database connection
      await prisma.$connect();
      logger.info('Database connected successfully');

      // Start server
      this.app.listen(config.PORT, () => {
        logger.info(`Server running on port ${config.PORT}`);
        logger.info(`Environment: ${config.NODE_ENV}`);
        logger.info(`API documentation: http://localhost:${config.PORT}/api-docs`);
      });
    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  public async shutdown(): Promise<void> {
    logger.info('Shutting down server...');
    
    try {
      await prisma.$disconnect();
      logger.info('Database disconnected');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  }
}

// Create and start server
const server = new Server();

// Graceful shutdown
process.on('SIGTERM', () => server.shutdown());
process.on('SIGINT', () => server.shutdown());

// Start server
if (require.main === module) {
  server.start().catch((error) => {
    logger.error('Failed to start application:', error);
    process.exit(1);
  });
}

export { server };
