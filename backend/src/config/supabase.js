import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured, getMissingSupabaseVars } from './env.js';

export const supabaseAdmin = isSupabaseConfigured()
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

export const supabasePublic =
  env.supabaseUrl && !env.supabaseUrl.includes('your-project-id') && env.supabaseAnonKey && !env.supabaseAnonKey.includes('your-supabase-anon-key')
    ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

/**
 * Creates a request-scoped Supabase client impersonating the authenticated user JWT
 * so PostgreSQL Row Level Security (RLS) policies execute directly for auth.uid().
 */
export function createUserSupabaseClient(accessToken) {
  if (!env.supabaseUrl || !env.supabaseAnonKey || isSupabaseConfigured() === false) {
    return null;
  }
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function requireConfiguredSupabase(res) {
  if (!isSupabaseConfigured() || !supabaseAdmin) {
    res.status(503).json({
      error: 'Supabase is not configured on the backend server.',
      code: 'SUPABASE_NOT_CONFIGURED',
      missingEnvVars: getMissingSupabaseVars(),
    });
    return false;
  }
  return true;
}
