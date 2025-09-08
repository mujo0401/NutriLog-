# Deployment Guide

## Production Deployment

### Database Setup

1. Create PostgreSQL database
2. Set `DATABASE_URL` environment variable
3. Run migrations:
   ```bash
   npm run db:migrate
   ```

### Backend Deployment

1. Build the application:
   ```bash
   cd backend && npm run build
   ```

2. Set environment variables:
   ```bash
   NODE_ENV=production
   DATABASE_URL=postgresql://...
   JWT_SECRET=your-secret-key
   ```

3. Start the server:
   ```bash
   npm start
   ```

### Frontend Deployment

1. Build the application:
   ```bash
   cd frontend && npm run build
   ```

2. Serve the `dist` folder with a static server or CDN

### Environment Variables

Required for production:
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `NODE_ENV=production`

Optional:
- `USDA_API_KEY`
- `REDIS_URL`
