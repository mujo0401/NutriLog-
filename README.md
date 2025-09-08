# NutriLog - Modern Nutrition Tracking App

A comprehensive nutrition tracking application built with React, TypeScript, Node.js, Express, and PostgreSQL. Track your meals, monitor nutrient intake, and achieve your health goals with beautiful visualizations and an intuitive interface.

## 🌟 Features

### Core Functionality
- **Meal Logging**: Log breakfast, lunch, dinner, and snacks with detailed nutritional information
- **Food Database**: Search from USDA FoodData Central and Open Food Facts APIs
- **Custom Foods**: Add your own foods with complete nutritional profiles
- **Portion Control**: Multiple unit support with smart conversion (grams, cups, ounces, etc.)
- **Package Portions**: Handle partial packages with intuitive slider controls

### Analytics & Tracking
- **Daily Nutrition**: Real-time calculation of calories, macros, and micronutrients
- **Goal Tracking**: Set and monitor daily nutrition goals with visual progress indicators
- **Trends Analysis**: Weekly and monthly nutrition trends with interactive charts
- **Progress Visualization**: Beautiful charts and progress rings using Recharts

### User Experience
- **Modern UI**: Clean, responsive design with Tailwind CSS and Radix UI primitives
- **Smart Search**: Debounced search with autocomplete and nutrition previews
- **Barcode Scanning**: Scan packaged foods using QuaggaJS
- **Favorite Foods**: Quick access to frequently consumed items
- **Meal Duplication**: Copy meals across different dates

### Technical Excellence
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **Real-time Updates**: Optimistic UI updates with React Query
- **Error Handling**: Comprehensive error boundaries and user-friendly messages
- **Performance**: Optimized queries, caching, and lazy loading
- **Security**: JWT authentication, rate limiting, and input validation

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives + Headless UI
- **State Management**: Zustand (lightweight, modern alternative to Redux)
- **Forms**: React Hook Form with Zod validation
- **Data Fetching**: TanStack Query (React Query) + Axios
- **Charts**: Recharts for beautiful data visualizations
- **Date Handling**: date-fns for reliable date operations

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with comprehensive middleware
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with refresh mechanism
- **Validation**: Zod schemas (shared with frontend)
- **Security**: Helmet, CORS, rate limiting, bcrypt
- **Logging**: Winston with structured logging
- **API Documentation**: Swagger/OpenAPI integration

### External Integrations
- **USDA FoodData Central**: Primary food database (comprehensive nutrition data)
- **Open Food Facts**: Backup database for packaged foods and barcode scanning
- **QuaggaJS**: Frontend barcode scanner for mobile/desktop

### Development Tools
- **TypeScript**: Full type safety across the stack
- **ESLint**: Code linting and consistency
- **Prisma**: Database schema management and migrations
- **Concurrently**: Run frontend and backend simultaneously
- **VS Code**: Optimized workspace configuration

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0.0 or higher
- npm 9.0.0 or higher
- PostgreSQL 13.0 or higher
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/NutriLog.git
   cd NutriLog
   ```

2. **Install all dependencies**
   ```bash
   npm run setup
   ```

3. **Configure environment variables**
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   Edit `backend/.env` and configure:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `JWT_SECRET`: Strong secret key for JWT tokens (32+ characters)
   - `JWT_REFRESH_SECRET`: Strong secret key for refresh tokens
   - `USDA_API_KEY`: Get free API key from [FoodData Central](https://fdc.nal.usda.gov/api-guide.html)

4. **Set up the database**
   ```bash
   npm run db:push
   npm run db:seed  # Optional: Add sample data
   ```

5. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts both:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs

## 📁 Project Structure

```
NutriLog/
├── frontend/                 # React TypeScript frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services and utilities
│   │   ├── store/          # Zustand state management
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Helper functions
│   ├── public/             # Static assets
│   └── package.json
├── backend/                 # Node.js Express backend
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic services
│   │   ├── utils/          # Utility functions
│   │   ├── config/         # Configuration management
│   │   └── types/          # TypeScript types
│   ├── prisma/             # Database schema and migrations
│   └── package.json
├── docs/                   # Additional documentation
└── package.json           # Root package.json with workspace scripts
```

## 🔧 Development

### Available Scripts

**Root Level Commands:**
```bash
npm run dev              # Start both frontend and backend in development
npm run build            # Build both applications for production
npm run test             # Run all tests
npm run lint             # Lint both applications
npm run clean            # Clean node_modules and build artifacts
```

**Database Commands:**
```bash
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema changes to database
npm run db:migrate       # Create and run migrations
npm run db:reset         # Reset database and run seeds
npm run db:seed          # Populate database with sample data
```

**Individual Application Commands:**
```bash
npm run dev:frontend     # Start only frontend development server
npm run dev:backend      # Start only backend development server
npm run build:frontend   # Build frontend for production
npm run build:backend    # Build backend for production
```

### VS Code Integration

This project includes VS Code workspace configuration with:
- Recommended extensions for TypeScript, React, and Prisma
- Debug configurations for both frontend and backend
- Task definitions for common development operations
- Settings optimized for the project structure

### Database Schema

The application uses a comprehensive PostgreSQL schema with:

**Core Tables:**
- `users` - User accounts with nutrition goals
- `foods` - Food items with complete nutritional information
- `meals` - User meal entries organized by date and meal type
- `meal_items` - Individual food items within meals

**Additional Tables:**
- `user_favorite_foods` - User's favorite foods for quick access
- `recipes` - Custom recipes (future feature)
- `refresh_tokens` - Secure refresh token management
- `app_settings` - Application configuration

## 🎨 Design System

### Color Palette
- **Primary**: Slate grays (#1e293b, #334155, #64748b) for professional appearance
- **Accent**: Emerald green (#10b981) for success states and call-to-actions
- **Warning**: Amber (#f59e0b) for warnings and alerts
- **Background**: Off-white (#fafafa) and pure white for clean layouts
- **Text**: Charcoal (#374151) for primary text, gray (#6b7280) for secondary

### Typography
- **Font Family**: Inter (clean, modern, highly legible)
- **Scale**: Consistent typography scale with proper hierarchy
- **Weight**: 300-700 range for various UI elements

### Components
- **Buttons**: Multiple variants with consistent styling and states
- **Forms**: Accessible form inputs with validation states
- **Cards**: Clean card layouts with subtle shadows
- **Progress Elements**: Animated progress rings and bars
- **Navigation**: Intuitive navigation with clear hierarchy

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **Password Hashing**: bcrypt with appropriate salt rounds
- **Rate Limiting**: Prevent API abuse with configurable rate limits
- **Input Validation**: Zod schemas validate all inputs on both client and server
- **CORS Protection**: Configured CORS policies for secure cross-origin requests
- **Helmet Integration**: Security headers for production deployment
- **SQL Injection Prevention**: Prisma ORM provides protection against SQL injection

## 📊 API Documentation

The backend includes comprehensive API documentation available at `/api-docs` when running the development server. The documentation includes:

- Complete endpoint descriptions
- Request/response schemas
- Authentication requirements
- Example requests and responses
- Error codes and descriptions

### Key API Endpoints

**Authentication:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

**Food Management:**
- `GET /api/foods/search` - Search foods in database
- `GET /api/foods/usda/search` - Search USDA database
- `POST /api/foods` - Create custom food

**Meal Tracking:**
- `GET /api/meals` - Get meals by date
- `POST /api/meals` - Create new meal
- `PUT /api/meals/:id` - Update meal

**Nutrition Analytics:**
- `GET /api/nutrition/daily/:date` - Get daily nutrition totals
- `GET /api/nutrition/trends` - Get nutrition trends

## 🚀 Deployment

### Frontend Deployment (Vite Build)
```bash
cd frontend
npm run build
# Deploy the 'dist' folder to your preferred hosting service
```

### Backend Deployment
```bash
cd backend
npm run build
# Set production environment variables
# Deploy using PM2, Docker, or your preferred method
```

### Environment Variables
Ensure these environment variables are set in production:
- `DATABASE_URL` - Production PostgreSQL connection
- `JWT_SECRET` - Strong production JWT secret
- `JWT_REFRESH_SECRET` - Strong production refresh secret
- `USDA_API_KEY` - Your USDA API key
- `NODE_ENV=production`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests for new features
- Maintain consistent code styling with ESLint
- Update documentation for API changes
- Ensure responsive design for all UI components

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [USDA FoodData Central](https://fdc.nal.usda.gov/) for comprehensive nutrition data
- [Open Food Facts](https://world.openfoodfacts.org/) for packaged food information
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Radix UI](https://www.radix-ui.com/) for accessible UI primitives
- [Prisma](https://www.prisma.io/) for the excellent database toolkit

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ by the NutriLog Team**
Modern nutrition tracking application that allows users to log meals, track nutrient intake, and view aggregated daily totals
