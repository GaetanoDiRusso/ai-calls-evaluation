/**
 * Environment configuration wrapper
 * TODO/IMPROVEMENTS: Add more environment variables as needed
 */

import { env } from '../../env'

export const serverEnv = {
  NODE_ENV: env.NODE_ENV,
  // TODO/IMPROVEMENTS: Add the following when implementing real services:
  // DATABASE_URL: env.DATABASE_URL,
  // SUPABASE_URL: env.SUPABASE_URL,
  // SUPABASE_ANON_KEY: env.SUPABASE_ANON_KEY,
  // SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
  // OPENAI_API_KEY: env.OPENAI_API_KEY,
  // ANTHROPIC_API_KEY: env.ANTHROPIC_API_KEY,
}
