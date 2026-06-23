import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// Accept either name for the anon (publishable) key.
const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** Flag-gated cutover: the app stays on Firebase until this is "true". */
export const USE_SUPABASE = process.env.EXPO_PUBLIC_USE_SUPABASE === 'true';

if (USE_SUPABASE && (!SUPABASE_URL || !SUPABASE_ANON_KEY)) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY (or EXPO_PUBLIC_SUPABASE_KEY) are required when EXPO_PUBLIC_USE_SUPABASE=true',
  );
}

// Fall back to harmless placeholders when the env is absent. `src/firebase/*`
// imports this module unconditionally (for the USE_SUPABASE flag), so module
// load runs in every build — including Firebase-only builds with no Supabase
// env (e.g. the production EAS profile). `createClient` throws on an empty URL,
// which would crash such a build at startup even with the flag OFF. The guard
// above still throws when the flag is ON with missing config, so a real
// misconfiguration is never masked.
export const supabase = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'placeholder-anon-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

let signInInFlight: Promise<string> | null = null;

/** Reuse the persisted anonymous session, or create one. Returns the user id. */
export async function ensureSupabaseAuth(): Promise<string> {
  if (!USE_SUPABASE) {
    throw new Error('ensureSupabaseAuth called while EXPO_PUBLIC_USE_SUPABASE is not enabled');
  }
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();
  // Surface a read failure instead of silently creating a second anonymous user.
  if (sessionError) throw sessionError;
  if (session?.user) return session.user.id;

  // De-dupe concurrent callers so two simultaneous calls don't each create an
  // anonymous user (the same race we guard in the RevenueCat identify path).
  signInInFlight ??= (async () => {
    try {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error || !data.user) throw error ?? new Error('Supabase anonymous sign-in failed');
      return data.user.id;
    } finally {
      signInInFlight = null;
    }
  })();
  return signInInFlight;
}
