# Supabase Setup Guide

This guide will help you connect your AI Calls Evaluation app to Supabase (PostgreSQL) using the official Supabase CLI for database migrations.

## Prerequisites

1. A Supabase account (sign up at [supabase.com](https://supabase.com))
2. Node.js and npm installed
3. Your existing project with JSON data

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `ai-calls-evaluation` (or your preferred name)
   - **Database Password**: Choose a strong password
   - **Region**: Select the region closest to your users
5. Click "Create new project"
6. Wait for the project to be set up (usually takes 1-2 minutes)

## Step 2: Get Your Supabase Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like `https://your-project.supabase.co`)
   - **anon public** key (starts with `eyJ...`)
   - **service_role** key (starts with `eyJ...`)

## Step 3: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp env.example .env.local
   ```

2. Update `.env.local` with your Supabase credentials:
   ```env
   # Supabase Configuration
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   
   # Optional: Force Supabase usage in development
   USE_SUPABASE=true
   ```

## Step 4: Set Up the Database Schema

### Option A: Using Supabase CLI (Recommended)

The Supabase CLI provides the most reliable way to manage database migrations. Here's what each command does:

#### 1. Login to Supabase
```bash
npm run supabase:login
```
**What this does**: Authenticates your local machine with your Supabase account. This opens a browser window where you'll sign in and authorize the CLI.

#### 2. Link Your Project
```bash
npm run supabase:link
```
**What this does**: Connects your local project to your remote Supabase project. You'll need to provide your project reference ID (found in your Supabase dashboard URL: `https://supabase.com/dashboard/project/YOUR_PROJECT_REF`).

#### 3. Run the Migration
```bash
npm run migration:up
```
**What this does**: Pushes the database schema from `supabase/migrations/001_create_calls_table.sql` to your remote Supabase database. This creates the `calls` table with all necessary columns, indexes, and Row Level Security policies.

### Option B: Setup Helper Script

Run the setup helper to get guided instructions:

```bash
npm run setup:database
```

**What this does**: 
- Checks if Supabase CLI is installed
- Verifies your environment variables
- Provides step-by-step instructions for completing the setup
- Shows you the SQL migration content if you prefer manual setup

### Option C: Manual Setup via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `supabase/migrations/001_create_calls_table.sql`
4. Paste it into the SQL editor
5. Click **Run** to execute the migration

## Step 5: Verify the Setup

### Test Connection (Recommended)

Test your Supabase connection before starting the app:

```bash
npm run test:supabase
```

**What this does**:
- Loads your environment variables from `.env.local`
- Creates a Supabase client with your credentials
- Attempts to query the `calls` table
- Provides clear error messages and setup instructions if something is wrong
- Confirms successful connection if everything is working

### Start the App

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Open your app in the browser
3. Check that the dashboard loads with data from Supabase
4. Try importing new CSV files to ensure everything works

## Available Commands

| Command | What it does |
|---------|-------------|
| `npm run test:supabase` | Tests Supabase connection and provides setup guidance |
| `npm run setup:database` | Interactive setup helper with step-by-step instructions |
| `npm run migration:up` | Pushes database schema to your remote Supabase project |
| `npm run supabase:login` | Authenticates with your Supabase account |
| `npm run supabase:link` | Links your local project to your remote Supabase project |

## Environment Configuration

The app will automatically use Supabase when:
- `NODE_ENV=production`, OR
- `USE_SUPABASE=true` is set in your environment

To switch back to JSON file storage, simply remove or set `USE_SUPABASE=false`.

## Database Schema

The migration creates a `calls` table with the following structure:

- **Primary Key**: `id` (UUID)
- **Unique Key**: `call_id` (string)
- **Call Data**: `agent`, `type`, `environment`, `call_start_time`, `duration_sec`
- **Audio**: `audio_url`
- **Outcome**: `outcome` (success/failure/abandoned)
- **Human Evaluation**: `qa_score_human`, `qa_notes_human`, `evaluation_date`
- **LLM Evaluation**: `qa_score_llm`, `qa_notes_llm`
- **Content**: `summary_text`, `transcript_text`
- **Call Details**: `ended_reason`, `customer_phone`, `customer_name`, `insurance`, `dob`, `call_reason`, `call_ended_time`
- **Metadata**: `metadata` (JSONB for flexible data storage)
- **Timestamps**: `created_at`, `updated_at` (automatically managed)

The schema includes:
- **Indexes** for optimal query performance
- **Constraints** for data validation
- **Triggers** for automatic `updated_at` timestamp updates
- **Row Level Security** policies for data access control

## Troubleshooting

### Common Issues

1. **"Invalid API key" error**
   - Double-check your Supabase credentials in `.env.local`
   - Ensure there are no extra spaces or quotes

2. **"Table doesn't exist" error**
   - Run `npm run migration:up` to create the database schema
   - Or use `npm run setup:database` for guided instructions

3. **"Connection refused" error**
   - Make sure you've linked your project with `npm run supabase:link`
   - Verify your project reference ID is correct

4. **Data not showing in the app**
   - Ensure `USE_SUPABASE=true` is set in your environment
   - Check the browser console for any errors
   - Verify your Supabase credentials are correct

### Getting Help

- Check the [Supabase Documentation](https://supabase.com/docs)
- Review the application logs for specific error messages
- Check the Supabase dashboard for database logs
- Run `npm run test:supabase` for connection diagnostics

## Next Steps

Once Supabase is set up, you can:

1. **Add Authentication**: Implement user login/signup
2. **Real-time Features**: Add real-time updates for call evaluations
3. **Advanced Queries**: Use Supabase's powerful query capabilities
4. **File Storage**: Store audio files in Supabase Storage
5. **Edge Functions**: Add serverless functions for AI processing

## Production Deployment

For production deployment:

1. Set up environment variables in your hosting platform
2. Ensure `NODE_ENV=production` is set
3. Consider setting up database backups
4. Monitor performance and usage in the Supabase dashboard
