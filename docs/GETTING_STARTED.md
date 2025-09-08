# NutriLog

## Development Setup

1. Install dependencies:
   ```bash
   npm run setup
   ```

2. Configure environment variables:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit the `.env` file with your database credentials and API keys.

3. Start development servers:
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` - Start both frontend and backend
- `npm run build` - Build for production
- `npm run db:push` - Push database schema
- `npm run db:migrate` - Run database migrations

## Environment Variables

Backend requires these environment variables in `backend/.env`:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret (32+ characters)
- `JWT_REFRESH_SECRET` - Refresh token secret
- `USDA_API_KEY` - Optional USDA Food Data Central API key

## Technology Stack

**Frontend:**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Zustand
- React Query

**Backend:**
- Node.js + Express
- PostgreSQL + Prisma
- JWT Authentication
- TypeScript

## Project Structure

```
├── frontend/          # React application
├── backend/           # Express API server
├── docs/             # Documentation
└── package.json      # Workspace configuration
```
