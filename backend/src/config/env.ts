import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  frontendUrls: (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/$/, ''))
    .filter(Boolean),
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  storageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'student-files',
  adminEmail: (process.env.ADMIN_EMAIL || 'pratchayapong@gmail.com').trim().toLowerCase(),
  adminDisplayName: (process.env.ADMIN_DISPLAY_NAME || 'PGak').trim(),
};

export const isBackendSupabaseReady = Boolean(
  env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceRoleKey
);
