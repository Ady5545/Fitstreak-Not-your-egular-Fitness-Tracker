import { createClient } from '@supabase/supabase-js'

const url = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const key = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

export const authConfigured = Boolean(url && key)
export const authConfigError = !authConfigured
  ? 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable accounts.'
  : ''

export const supabase = authConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
