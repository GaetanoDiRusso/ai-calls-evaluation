# AI Calls Evaluation

A Next.js application for evaluating and analyzing call quality using AI, built with Clean Architecture and MVVM patterns.

## Architecture

### Clean Architecture Layers

- **`server/domain/`** - Pure business logic and domain models
  - `models/` - Domain entities (Call)
  - `repositories/` - Repository interfaces (CallRepository)
  - `services/` - Service interfaces (LlmJudgeService)
  - `errors/` - Domain-specific error types

- **`server/application/`** - Use cases (business logic orchestration)
  - `usecases/` - ImportCsvUseCase, ListCallsUseCase

- **`server/data/`** - External system implementations
  - `datasources/` - InMemoryDb (MVP), future Prisma client
  - `repositories/` - InMemoryCallRepository, future PrismaCallRepository
  - `services/` - MockLlmJudgeService, future OpenAI/Anthropic service
  - `mappers/` - Domain ↔ persistence DTOs

- **`server/interfaces/http/`** - HTTP adapters
  - `controllers/` - ImportCsvController, ListCallsController

- **`server/config/`** - Configuration and DI
  - `env.ts` - Environment configuration
  - `container.ts` - Dependency injection

### MVVM in Presentation Layer

- **`app/`** - Next.js presentation layer
  - `*/page.tsx` - View components (React)
  - `*/viewmodel.ts` - ViewModel hooks (state + business logic)
  - `api/` - API routes (thin HTTP adapters)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

### Development
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run check` - Run both lint and typecheck

### Testing
- `npm run test:e2e` - Run end-to-end tests (with mocked database)
- `npm run test:e2e:ui` - Run E2E tests with UI
- `npm run test:e2e:headed` - Run E2E tests in headed mode

### Database & Supabase
- `npm run test:supabase` - Test Supabase connection and provide setup guidance
- `npm run setup:database` - Interactive database setup helper
- `npm run migration:up` - Push database schema to Supabase
- `npm run supabase:login` - Authenticate with Supabase
- `npm run supabase:link` - Link local project to remote Supabase project

## Features

- **Home Page** - Three large navigation buttons
- **Import Page** - CSV data import with sample data and field mapping
- **Calls Page** - View and manage call records with filtering and search
- **Dashboard Page** - Analytics and insights with evaluation rate tracking
- **Database Integration** - Supabase (PostgreSQL) with automatic fallback to JSON storage
- **Clean Architecture** - Domain-driven design with proper separation of concerns
- **MVVM Pattern** - Model-View-ViewModel architecture in the presentation layer

## Database Setup

This application supports both Supabase (PostgreSQL) and JSON file storage:

- **Production**: Automatically uses Supabase when `NODE_ENV=production`
- **Development**: Uses JSON files by default, Supabase when `USE_SUPABASE=true`
- **Migration**: Automatic database schema setup using Supabase CLI

For detailed setup instructions, see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md).

## Architecture Improvements

### ✅ Completed Improvements

1. **Database Integration**
   - ✅ Supabase (PostgreSQL) integration with automatic fallback
   - ✅ Database migrations using Supabase CLI
   - ✅ Row Level Security (RLS) policies
   - ✅ Automatic timestamp management with triggers
   - ✅ Comprehensive database schema with indexes

2. **Enhanced Dashboard**
   - ✅ Evaluation rate display with call counts
   - ✅ Improved analytics and insights
   - ✅ Better data visualization

3. **Development Experience**
   - ✅ Comprehensive setup scripts and helpers
   - ✅ Clear error messages and troubleshooting guides
   - ✅ Environment variable validation with Zod
   - ✅ Type-safe database operations

4. **Code Quality**
   - ✅ Clean Architecture implementation
   - ✅ Dependency injection container
   - ✅ Repository pattern for data access
   - ✅ Proper error handling and logging

## Future Improvements

### 🚀 High Priority

1. **Authentication & Authorization**
   - Add user authentication (Supabase Auth)
   - Implement role-based access control
   - Add user management dashboard
   - Secure API endpoints with JWT validation

2. **LLM Integration**
   - Replace MockLlmJudgeService with real OpenAI/Anthropic API
   - Add prompt engineering and fine-tuning
   - Implement rate limiting and cost tracking
   - Add batch processing for large datasets

3. **Real-time Features**
   - WebSocket integration for real-time updates
   - Live call evaluation progress
   - Real-time dashboard updates
   - Collaborative evaluation features

### 📊 Medium Priority

4. **Advanced Analytics**
   - Data visualization charts (Chart.js/D3.js)
   - Advanced filtering and search capabilities
   - Export functionality (PDF, Excel, CSV)
   - Custom report generation

5. **Performance Optimization**
   - Implement pagination and virtual scrolling
   - Add caching layer (Redis)
   - Optimize database queries
   - Add CDN for static assets

6. **UI/UX Enhancements**
   - Loading states and error boundaries
   - Improved responsive design
   - Dark mode support
   - Accessibility improvements (ARIA labels, keyboard navigation)

### 🔧 Technical Improvements

7. **Testing & Quality**
   - Unit tests for business logic
   - Integration tests for API endpoints
   - Performance testing and monitoring

8. **DevOps & Deployment**
   - Docker containerization
   - CI/CD pipeline setup
   - Environment-specific configurations
   - Database backup and recovery strategies

9. **Monitoring & Observability**
   - Application performance monitoring
   - Error tracking and alerting
   - Database performance metrics
   - User analytics and usage tracking

### 🎯 Advanced Features

10. **AI & Machine Learning**
    - Custom model training for call evaluation
    - Sentiment analysis integration
    - Automated quality scoring improvements
    - Predictive analytics for call outcomes

11. **Integration & APIs**
    - REST API documentation (OpenAPI/Swagger)
    - Webhook support for external integrations
    - Third-party CRM integrations
    - Mobile app API support

12. **Scalability**
    - Microservices architecture consideration
    - Database sharding strategies
    - Horizontal scaling capabilities
    - Load balancing and auto-scaling

## Project Structure

```
├── src/                   # Source code directory
│   ├── app/               # Next.js presentation layer
│   │   ├── api/           # API routes
│   │   ├── calls/         # Calls page (View + ViewModel)
│   │   ├── dashboard/     # Dashboard page (View + ViewModel)
│   │   ├── import/        # Import page (View + ViewModel)
│   │   └── page.tsx       # Home page
│   ├── components/ui/     # shadcn/ui components
│   ├── lib/               # Shared utilities
│   │   └── supabase.ts    # Supabase client configuration
│   ├── server/            # Backend application code
│   │   ├── application/   # Use cases
│   │   ├── config/        # Configuration & DI
│   │   ├── data/          # External system implementations
│   │   │   ├── repositories/ # Data repositories
│   │   │   │   ├── JsonFileCallRepository.ts
│   │   │   │   └── SupabaseCallRepository.ts
│   │   │   └── mappers/   # Data mappers
│   │   ├── domain/        # Domain models & interfaces
│   │   └── interfaces/http/ # HTTP controllers
│   └── env/               # Environment configuration
├── supabase/              # Database migrations
│   └── migrations/        # SQL migration files
├── scripts/               # Setup and utility scripts
│   ├── test-supabase-connection.ts
│   └── setup-database.ts
├── data/                  # JSON data storage (fallback)
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── tailwind.config.ts     # Tailwind CSS configuration
├── next.config.js         # Next.js configuration
├── env.example            # Environment variables template
├── SUPABASE_SETUP.md      # Database setup guide
└── README.md              # This file
```
