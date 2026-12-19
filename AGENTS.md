# AGENTS.md

## Expo version — read versioned docs

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any Expo, expo-router, or expo-module code. This project uses Expo SDK 56 and React Native 0.85 with the New Architecture enabled.

## Project overview

BecomingOne is an IFS-based meditation app. Built with Expo SDK 56, React Native 0.85 (New Architecture), and Firebase (Auth, Firestore, Functions, Storage). Two custom native modules are local npm packages under `packages/`.

iOS is the supported platform. The Kotlin modules exist but the Android build does not compile yet (see README.md).

- **Bundle ID**: `com.feelingmindful.becomingone`
- **EAS project**: `31b0261c-4482-449a-ac9b-716fa4265dc5`
- **Owner**: `inner-loop-studios`
- **iOS deployment target**: 26.0
- **CI**: GitHub-hosted `ubuntu-latest` runner, typecheck + Jest with coverage

## Setup

```bash
npm ci                   # install dependencies
npx expo start           # start dev server
npx expo run:ios         # build + run on iOS simulator
npx expo run:ios --device  # build + run on physical device
```

The native projects (`/ios` and `/android`) are gitignored — Expo prebuild generates them. Native modules use `expo-build-properties` with `useFrameworks: "static"` and `newArchEnabled: true`.

## Development workflow

```bash
npm run typecheck        # tsc --noEmit (run before every commit)
npm run test:coverage    # Jest with coverage gates
npm run lint             # ESLint (not run in CI)
```

The dev server (`npx expo start`) supports hot reload. The Metro config in `metro.config.js` watches `packages/` for native module changes and disables hierarchical module lookup (this is a standalone repo, not a monorepo).

## Architecture

### Audio playback

`PlaybackManager` (`src/playback/manager.ts`) is a module-level singleton that lives outside the React tree. It owns the native audio SDK lifecycle — audio survives route navigation. Route files bind to it via the Zustand store; they never call `prepare()`/`stop()` directly.

The native module `@feelingmindful/meditation-audio` provides chunk-based composed playback, an ambient sound layer, HealthKit mindful-minutes writing, and an encrypted audio cache. Its native code is in `packages/meditation-audio/ios/` (Swift) and `packages/meditation-audio/android/` (Kotlin). The JS API is in `packages/meditation-audio/src/index.ts`.

`resolveChunkUrl()` (`src/playback/resolveChunkUrl.ts`) turns each stored `audioUrl` into a playable URL. Any absolute URL passes through unchanged, except a raw `storage.googleapis.com` URL in the app's own bucket. That URL, and any bare Storage path, is signed through the Firebase SDK. The bucket name comes from the Firebase config files.

### State management

- **Zustand** — `usePlaybackStore` (playback state with persisted resume metadata via AsyncStorage), `useOnboardingStore` (ephemeral onboarding flow)
- **XState v5** — available in dependencies, not yet wired

### Firestore data model

```
meditations/{id}    — catalog entries (title, theme, hasChunks, duration, mantra, author, coverAsset, ambientUrl, ambientLabel)
chunks/{id}         — audio segments (meditationId, order, function, text, audioUrl, duration)
courses/{id}        — ordered meditation groupings (title, meditationIds[], description, coverAsset, order, publishedAt)
users/{uid}/reflections/{autoId} — post-session journal entries
```

Screens read Firestore through hooks: one hook per file in `src/firebase/` (`useCourses.ts`, `useMeditationDetail.ts`, ...), exported from `src/firebase/index.ts`. Catalog hooks read once; `usePlayedLessonIds`, `useRecentReflections` and `useNextUnplayedMeditation` subscribe with `onSnapshot`. Every hook returns `Async<T>`: `{ status: 'loading' } | { status: 'ready', data: T } | { status: 'error', error: Error }`. Hooks await `ensureAnonymousAuth()` before querying.

### Routing (expo-router, typed routes)

```
app/
  _layout.tsx              # Root: fonts, anonymous auth, theme, Stack navigator
  (tabs)/
    _layout.tsx            # Tab bar: Today / Library / Parts / You
    index.tsx              # Home
    library.tsx            # Course catalog
    parts.tsx              # IFS parts explorer
    you.tsx                # Profile / reflections
  onboarding/              # Linear flow: welcome → premise → primer → intentions → rhythm → auth
  course/[id].tsx          # Course detail with lesson list
  player/[id].tsx          # Audio player (modal)
  reflection/[lessonId].tsx  # Post-session journal (transparent modal, fades in)
  dialogue/[partId].tsx    # IFS part dialogue (modal)
  modal.tsx                # Generic modal
```

Route files are thin — they fetch data via hooks and render a screen component from `src/screens/`.

### Screen pattern

All screens in `src/screens/` are presentational components. They receive data and callbacks as props. Routes handle data fetching and side effects, then pass everything down. This keeps screens testable without mocking Firebase or the audio SDK.

### Theme

Design tokens in `src/theme/tokens.ts` (`BO` object) and `COVER_PALETTES` (8 painterly radial-gradient presets). Primitives live one per file in `src/theme/primitives/` and are re-exported from `src/theme/primitives.tsx`. They include `Cover`, `Eyebrow`, `Serif` (Lora), `Sans` (Inter), `PrimaryButton`, `Chip`, `MiniPlayer`, `ProgressBar`, `Screen`. Fonts are Lora (serif) and Inter (sans), loaded via `expo-font` in the root layout.

### Native modules (local packages)

```
packages/
  meditation-audio/    # Native audio engine (Swift + Kotlin). Chunk-based playback, ambient layer, HealthKit / Health Connect.
  meditation-popup/    # Native popup host (Swift + Kotlin). Popup bar + expanded sheet that host React Native components.
```

Both are linked via `file:` in `package.json`. Metro watches `packages/` for changes. Each is a standard expo-module with Swift and Kotlin sources, a `src/` entry point, and pre-built JS output in `build/`.

### Auth

`src/firebase/auth.ts` owns sign-in. `ensureAnonymousAuth()` signs in anonymously on first launch and caches the in-flight promise for the session. `signInWithApple()` and `signInWithGoogle()` (called from `app/onboarding/auth.tsx`) link the provider to the anonymous user, so reflections are kept. If the identity already has an account, they sign in to that account instead. There is no email/password sign-in. Setup steps: `docs/plans/2026-06-20-real-auth-setup.md`. User identity persists across launches via Firebase SDK keychain storage.

### Supabase backend (off by default)

`EXPO_PUBLIC_USE_SUPABASE=true` switches content reads, reflections and auth from Firebase to `src/supabase/`. The Firebase hooks and `src/firebase/auth.ts` branch on `USE_SUPABASE` from `src/supabase/config.ts`. This mode also writes a `meditation_sessions` row when a session finishes. The SQL schema is not in this repo; `src/supabase/mappers.ts` lists the content columns the app reads.

## Testing

Jest covers the JS/TS code. CI runs `npm run typecheck` and `npm run test:coverage` on `ubuntu-latest`. iOS-native code in `packages/` cannot be tested on Linux CI — tests requiring the iOS runtime must run locally.

When adding tests, prefer:
- **Jest** for JS/TS unit tests (Zustand stores, hooks, utilities, screen components)
- **XCTest** for native Swift code in the packages (run with `tuist generate && tuist test` in each package)

## Code style

- TypeScript strict mode
- Immutable updates everywhere — Zustand `set` returns new state objects, `ReadonlyArray` on public interfaces
- `Async<T>` discriminated union for all async data hooks (no separate `isLoading`/`error` fields)
- Presentational screens — data flows down, callbacks flow up
- No `console.log` in production code (use `playbackLog`, which logs to the console only in dev)
- [`@/*` path alias](./*) for imports within the project

## Build and deployment

Uses EAS Build with four profiles in `eas.json`:

| Profile | Purpose | Channel |
|---------|---------|---------|
| `development` | Dev client builds (internal distribution) | `development` |
| `development-testflight` | Dev client builds through TestFlight (auto-incremented) | `development-testflight` |
| `preview` | Simulator builds (internal) | `preview` |
| `production` | App Store builds (auto-incremented) | `production` |

Production submission uses EAS Submit (`eas.json` `submit.production`; `submit.development-testflight` for the dev client) targeting ASC app `6761143468`.

EAS Updates is configured with `runtimeVersion: { policy: "appVersion" }`.

## CI

`.github/workflows/ci.yml` — runs on PR and push to `main`. Runs on `ubuntu-latest`. Single job: `npm ci --legacy-peer-deps` → `npm run typecheck` → `npm run test:coverage`. Timeout: 20 minutes. Concurrency group cancels in-progress runs on the same branch/PR.
