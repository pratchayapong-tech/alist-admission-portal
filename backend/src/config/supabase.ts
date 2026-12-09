import { createClient } from '@supabase/supabase-js';
import { env } from './env';

const url = env.supabaseUrl || 'https://placeholder.supabase.co';
const serviceKey = env.supabaseServiceRoleKey || 'placeholder-service-key';
const anonKey = env.supabaseAnonKey || 'placeholder-anon-key';

/**
 * Service-role Supabase client for server-side database, auth admin, and storage operations.
 * NEVER expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
export const supabaseAdmin = createClient(url, serviceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Anon Supabase client used exclusively to validate incoming user JWTs via auth.getUser(token).
 */
export const supabaseAuth = createClient(url, anonKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
