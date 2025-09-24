/**
 * Test script to verify Supabase connection and setup
 * Run with: npx tsx scripts/test-supabase-connection.ts
 */

// Load environment variables
import { config } from 'dotenv'
config({ path: '.env.local' })

import { createClient } from '@supabase/supabase-js'

async function testSupabaseConnection() {
  console.log('🧪 Testing Supabase connection...')
  
  try {
    // Check environment variables
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing Supabase credentials in .env.local')
    }

    // Create Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Test connection
    const { data, error } = await supabase
      .from('calls')
      .select('id')
      .limit(1)

    if (error) {
      if (error.code === 'PGRST116' || error.code === 'PGRST205') {
        console.log('✅ Connection successful! Database schema not found.')
        console.log('📊 Please run the migration: npm run migration:up')
        console.log('Or use: npm run setup:database for guided instructions')
        process.exit(1)
      } else {
        throw error
      }
    } else {
      console.log('✅ Supabase connection test passed!')
      console.log('🎉 Your database is ready to use.')
    }
  } catch (error) {
    console.error('❌ Supabase connection test failed:', error)
    console.log('')
    console.log('Please check:')
    console.log('1. Your Supabase credentials in .env.local')
    console.log('2. Your Supabase project is active')
    console.log('3. Run: npm run setup:database for guided instructions')
    process.exit(1)
  }
}

// Run test if this script is executed directly
if (require.main === module) {
  testSupabaseConnection()
    .then(() => {
      console.log('✅ Test completed successfully')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Test failed:', error)
      process.exit(1)
    })
}

export { testSupabaseConnection }
