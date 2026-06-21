# Real auth (Apple + Google) — activation checklist

Date: 2026-06-20
Status: **code complete, not yet active** — requires the steps below before it builds/works.

Replaces the onboarding auth placeholder (all CTAs → tabs) with real Apple + Google
sign-in that **links to the existing anonymous user** (preserving reflections/progress),
falling back to signing into the existing account if the identity is already in use.
"Maybe later — explore first" keeps the anonymous session.

## Code in this change
- `src/firebase/auth.ts` — `signInWithApple()`, `signInWithGoogle()`, `linkOrSignIn()`.
- `src/screens/onboarding/Auth.tsx` — the email CTA is now "Continue with Google".
- `app/onboarding/auth.tsx` — CTAs call the real sign-in; cancels are benign, errors → Sentry.
- `app.json` — `expo-apple-authentication` + `@react-native-google-signin/google-signin`
  plugins, Apple Sign-In entitlement, `extra.googleWebClientId` placeholder.
- `package.json` — adds `expo-apple-authentication`, `expo-crypto`, `@react-native-google-signin/google-signin`.

## Required to activate (cannot be done in CI / from the agent sandbox)

1. **Install the native deps** (syncs package-lock; CI `npm ci` is RED until this runs):
   ```sh
   npx expo install expo-apple-authentication expo-crypto @react-native-google-signin/google-signin
   ```
   (Pins the SDK-correct versions over the ranges added to package.json.)

2. **Firebase console → Authentication → Sign-in method**: enable **Apple** and **Google**.

3. **Google config**:
   - ✅ **DONE** — Web client ID set in `app.json` `expo.extra.googleWebClientId`, and the
     iOS `REVERSED_CLIENT_ID` set as the google-signin `iosUrlScheme` (both from the
     `your-firebase-project` Firebase project). `google-services.json` is committed (PR #9).
   - ⚠️ **Still needed for Android Google sign-in**: add the app's **SHA-1 / SHA-256**
     signing fingerprints to the Firebase Android app, then re-fetch `google-services.json`
     (`firebase apps:sdkconfig ANDROID 1:000000000000:android:0000000000000000`)
     — the committed file has no android OAuth client (type 1) yet. iOS/web Google unaffected.

4. **Apple config**: enable "Sign in with Apple" capability for the App ID in the Apple
   Developer portal, and configure the Apple provider in Firebase (Services ID + key) if
   you also need the web/Android Apple flow. (The entitlement is already in `app.json`.)

5. **Rebuild + device test**: `npx expo prebuild` then `expo run:ios` / `expo run:android`.
   - Apple Sign-In requires a real device or a simulator signed into iCloud.
   - Google Sign-In requires Google Play services (real device / Play-enabled emulator).

## Notes
- Uses the namespaced `@react-native-firebase/auth` API (`auth.AppleAuthProvider` /
  `auth.GoogleAuthProvider`) to match the existing `auth.ts`. RN Firebase v24 still
  supports it (with deprecation warnings); migrate to the modular API later if desired.
- The `google-signin` `signIn()` payload shape changed in v13+ (`.data.idToken`); the code
  reads both shapes defensively. Verify against the installed version on first device run.
