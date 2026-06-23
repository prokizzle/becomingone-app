// Jest setup — import matchers for @testing-library/react-native when
// component tests are added. Currently minimal; RN 0.85.3 blocks component
// rendering in Node (Flow `import typeof` syntax).

// Define the React Native `__DEV__` global. Importing src/supabase/config.ts
// (now reachable from src/firebase/reflections.ts via the Supabase flag-branch)
// pulls in react-native-url-polyfill/auto → react-native/index.js, which reads
// __DEV__ at module-load time. Metro injects this global in the app; in Jest we
// set it here so module evaluation doesn't ReferenceError.
(globalThis as { __DEV__?: boolean }).__DEV__ ??= false;

// Supabase client construction. src/firebase/reflections.ts now imports
// src/supabase/config.ts (the saveReflection flag-branch), which calls
// createClient() at module load. createClient throws "supabaseUrl is required"
// on an empty URL, so seed dummy values for the constructor. The feature flag
// (EXPO_PUBLIC_USE_SUPABASE) is deliberately left unset, so USE_SUPABASE stays
// false and every Firebase code path runs unchanged. No real network is hit.
process.env.EXPO_PUBLIC_SUPABASE_URL ??= 'https://test.supabase.co';
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??= 'test-anon-key';
