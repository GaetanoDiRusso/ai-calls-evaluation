# Changelog

All notable changes to the AI Calls Evaluation project will be documented in this file.

## [Unreleased] - 2024-12-19

### Added
- **Supabase Integration**: Complete PostgreSQL database integration with Supabase
- **Database Migrations**: Automated database schema setup using Supabase CLI
- **Repository Pattern**: Implemented `SupabaseCallRepository` with automatic fallback to JSON storage
- **Environment Configuration**: Enhanced environment variable validation with Zod
- **Setup Scripts**: Comprehensive database setup and testing utilities
- **Row Level Security**: Implemented RLS policies for data access control
- **Database Triggers**: Automatic `updated_at` timestamp management
- **Enhanced Dashboard**: Evaluation rate display with call counts
- **Type Safety**: Full TypeScript support for database operations

### Changed
- **Package Scripts**: Streamlined npm scripts, removed unnecessary commands
- **Architecture**: Improved Clean Architecture implementation with proper dependency injection
- **Error Handling**: Enhanced error messages and troubleshooting guidance
- **Documentation**: Comprehensive setup guides and API documentation

### Technical Details

#### Database Schema
- Created `calls` table with comprehensive field structure
- Added indexes for optimal query performance
- Implemented data validation constraints
- Set up automatic timestamp triggers

#### New Commands
- `npm run test:supabase` - Test database connection
- `npm run setup:database` - Interactive setup helper
- `npm run migration:up` - Push schema to database
- `npm run supabase:login` - Authenticate with Supabase
- `npm run supabase:link` - Link local project to remote

#### Files Added
- `src/lib/supabase.ts` - Supabase client configuration
- `src/server/data/repositories/SupabaseCallRepository.ts` - Database repository
- `supabase/migrations/001_create_calls_table.sql` - Database schema
- `scripts/test-supabase-connection.ts` - Connection testing
- `scripts/setup-database.ts` - Setup helper
- `SUPABASE_SETUP.md` - Comprehensive setup guide

#### Files Modified
- `package.json` - Added Supabase dependencies and scripts
- `src/env/index.ts` - Enhanced environment validation
- `src/server/config/container.ts` - Added Supabase repository support
- `src/app/dashboard/page.tsx` - Enhanced evaluation rate display
- `env.example` - Added Supabase configuration template

#### Files Removed
- `scripts/migrate-to-supabase.ts` - No longer needed
- `src/server/data/services/DatabaseMigrationService.ts` - Replaced by CLI
- `src/server/data/services/SimpleMigrationService.ts` - Replaced by CLI
- `scripts/debug-supabase.ts` - Consolidated into test script
- `scripts/simple-test.ts` - Consolidated into test script

### Breaking Changes
- None - All changes are backward compatible with existing JSON data

### Migration Guide
1. Copy `env.example` to `.env.local`
2. Add your Supabase credentials
3. Run `npm run setup:database` for guided setup
4. Or follow the manual setup in `SUPABASE_SETUP.md`

### Dependencies Added
- `@supabase/supabase-js` - Supabase JavaScript client
- `@supabase/ssr` - Server-side rendering support
- `@supabase/cli` - Database migration tools
- `dotenv` - Environment variable loading

### Dependencies Removed
- None

## [Previous Versions]

### Initial Release
- Basic Next.js application structure
- Clean Architecture implementation
- MVVM pattern in presentation layer
- JSON file data storage
- CSV import functionality
- Dashboard with basic analytics
- E2E testing setup with Playwright
