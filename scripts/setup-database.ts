/**
 * Database Setup Script
 * This script will help you set up your Supabase database using the official CLI
 * Run with: npx tsx scripts/setup-database.ts
 */

// Load environment variables
import { config } from 'dotenv'
config({ path: '.env.local' })

import { execSync } from 'child_process'
import { readFileSync } from 'fs'
import { join } from 'path'

async function setupDatabase() {
  console.log('🚀 Setting up your Supabase database...')
  
  // Check if environment variables are set
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Missing Supabase credentials in .env.local')
    console.log('Please make sure you have:')
    console.log('- SUPABASE_URL')
    console.log('- SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
  }
  
  console.log('✅ Supabase credentials found')
  
  try {
    // Check if Supabase CLI is installed
    try {
      execSync('supabase --version', { stdio: 'pipe' })
      console.log('✅ Supabase CLI found')
    } catch (error) {
      console.log('❌ Supabase CLI not found')
      console.log('')
      console.log('Please install the Supabase CLI using one of these methods:')
      console.log('')
      console.log('Option 1 - Using Homebrew (macOS):')
      console.log('brew install supabase/tap/supabase')
      console.log('')
      console.log('Option 2 - Using npm (local project):')
      console.log('npm install supabase --save-dev')
      console.log('npx supabase --version')
      console.log('')
      console.log('Option 3 - Download binary:')
      console.log('Visit: https://github.com/supabase/cli#install-the-cli')
      console.log('')
      console.log('After installation, run this script again.')
      process.exit(1)
    }
    
    // Check if migration file exists
    const migrationPath = join(process.cwd(), 'supabase', 'migrations', '001_create_calls_table.sql')
    const migrationSQL = readFileSync(migrationPath, 'utf-8')
    console.log('✅ Migration file found')
    
    console.log('')
    console.log('📋 To complete the setup using Supabase CLI:')
    console.log('')
    console.log('1. Login to Supabase:')
    console.log('   supabase login')
    console.log('')
    console.log('2. Link your project:')
    console.log('   supabase link --project-ref YOUR_PROJECT_REF')
    console.log('   (Get your project ref from: https://supabase.com/dashboard)')
    console.log('')
    console.log('3. Run the migration:')
    console.log('   npm run migration:up')
    console.log('')
    console.log('4. Test your setup:')
    console.log('   npm run test:supabase')
    console.log('')
    console.log('🎉 Once the migration is complete, your app will be ready to use!')
    console.log('')
    console.log('📋 Alternative: Manual setup via Supabase Dashboard')
    console.log('If you prefer to run the migration manually:')
    console.log('')
    console.log('1. Go to https://supabase.com/dashboard')
    console.log('2. Select your project')
    console.log('3. Go to SQL Editor')
    console.log('4. Copy and paste the following SQL:')
    console.log('')
    console.log('```sql')
    console.log(migrationSQL)
    console.log('```')
    
  } catch (error) {
    console.error('❌ Error reading migration file:', error)
    console.log('')
    console.log('Please make sure supabase/migrations/001_create_calls_table.sql exists')
    process.exit(1)
  }
}

setupDatabase()
