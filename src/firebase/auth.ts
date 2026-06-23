// Anonymous-auth bootstrap for BO Expo.
//
// Calls into @react-native-firebase/auth. Anonymous sign-in on first launch, uid persists across
// relaunches via the SDK's keychain-backed token storage.

import { useEffect, useState } from 'react';
import auth, { type FirebaseAuthTypes } from '@react-native-firebase/auth';
import { USE_SUPABASE, supabase } from '../supabase/config';
import {
  ensureSupabaseAuth,
  signInWithAppleSupabase,
  signInWithGoogleSupabase,
} from '../supabase/auth';

// NB: expo-apple-authentication / expo-crypto / google-signin are imported
// LAZILY inside the sign-in functions below. Importing them at module top level
// triggers a native-module require that throws under Jest, which would break
// every test that transitively imports this file.
//
// Importing ../supabase/auth at module top level is Jest-safe: its native
// modules are also lazy-imported inside its functions, so module-eval only
// pulls in ../supabase/config (which loads cleanly — see jest.setup.ts).
//
// Each public entry point below branches on USE_SUPABASE. When the flag is off
// the Firebase body runs unchanged (byte-identical). The only field the rest of
// the app ever reads off the returned user is `.uid`, so the Supabase branches
// return a minimal `{ uid }` cast to the Firebase user type.

let signInPromise: Promise<FirebaseAuthTypes.User> | null = null;

/**
 * Ensures the app has a Firebase user. Returns the existing user if
 * already signed in, otherwise creates an anonymous one. Subsequent
 * calls during the same launch return the same in-flight promise so
 * we never trigger two concurrent sign-ins.
 */
export function ensureAnonymousAuth(): Promise<FirebaseAuthTypes.User> {
  if (USE_SUPABASE) {
    // The only consumer (app/_layout.tsx) ignores the return value, but keep
    // the type correct: every reader downstream uses only `.uid`.
    return ensureSupabaseAuth().then(
      (uid) => ({ uid }) as unknown as FirebaseAuthTypes.User,
    );
  }

  const current = auth().currentUser;
  if (current) return Promise.resolve(current);

  if (!signInPromise) {
    signInPromise = auth()
      .signInAnonymously()
      .then((cred) => cred.user)
      .catch((err) => {
        // Reset the promise on failure so the next call can retry
        // instead of permanently re-throwing the cached rejection.
        signInPromise = null;
        throw err;
      });
    // Successful resolves intentionally keep the promise cached for
    // the session — `auth().currentUser` is updated asynchronously
    // after sign-in resolves, so clearing the cache too early lets a
    // concurrent caller observe `currentUser === null` + cleared
    // promise and trigger a second signInAnonymously.
  }

  return signInPromise;
}

/**
 * Subscribes to auth state changes and returns the current user (or
 * null while sign-in is in flight / has failed). Triggers the
 * anonymous bootstrap on first mount.
 */
export function useAuthUser(): FirebaseAuthTypes.User | null {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(() =>
    USE_SUPABASE ? null : auth().currentUser,
  );

  useEffect(() => {
    let cancelled = false;

    // Trigger the anonymous bootstrap on first mount (routes to Supabase or
    // Firebase via the ensureAnonymousAuth branch above).
    ensureAnonymousAuth().catch(() => {
      // Surface as null user; callers fall back to a signed-out UI.
    });

    if (USE_SUPABASE) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (cancelled) return;
        const uid = session?.user?.id;
        setUser(uid ? (({ uid }) as unknown as FirebaseAuthTypes.User) : null);
      });
      return () => {
        cancelled = true;
        subscription.unsubscribe();
      };
    }

    const unsubscribe = auth().onAuthStateChanged((next) => {
      if (!cancelled) setUser(next);
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return user;
}

// ── Real sign-in (Apple + Google), upgrading the anonymous account ──────────
//
// Both providers build a Firebase credential and then `linkOrSignIn`, which
// links the credential to the existing anonymous user (preserving their
// reflections/progress). If that identity already owns an account, it falls
// back to signing into that account instead.

async function linkOrSignIn(
  credential: FirebaseAuthTypes.AuthCredential,
): Promise<FirebaseAuthTypes.User> {
  // Ensure the anonymous session exists before deciding link-vs-sign-in. If the
  // root-layout bootstrap is still in flight (or failed), currentUser would be
  // null and we'd create a fresh account — orphaning the anonymous user's data.
  const current = await ensureAnonymousAuth().catch(() => auth().currentUser);
  if (current?.isAnonymous) {
    try {
      const result = await current.linkWithCredential(credential);
      return result.user;
    } catch (err) {
      const code = (err as { code?: string }).code;
      // The identity is already attached to another account — sign into that
      // one instead (anonymous-only data is not carried over in this case).
      if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
        const result = await auth().signInWithCredential(credential);
        return result.user;
      }
      throw err;
    }
  }
  const result = await auth().signInWithCredential(credential);
  return result.user;
}

/** Sign in with Apple → Firebase, linking to the anonymous user. */
export async function signInWithApple(): Promise<FirebaseAuthTypes.User> {
  if (USE_SUPABASE) {
    // handle(...) in app/onboarding/auth.tsx only awaits success/failure (and
    // reads `code` on a thrown cancel) — it never touches the returned user.
    await signInWithAppleSupabase();
    const uid = (await supabase.auth.getSession()).data.session?.user?.id ?? '';
    return { uid } as unknown as FirebaseAuthTypes.User;
  }

  const AppleAuthentication = await import('expo-apple-authentication');
  const Crypto = await import('expo-crypto');
  const rawNonceBytes = await Crypto.getRandomBytesAsync(32);
  const rawNonce = Array.from(rawNonceBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  );
  const appleResult = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });
  const identityToken = appleResult.identityToken;
  if (!identityToken) throw new Error('Apple sign-in returned no identity token');
  // Firebase verifies the token's hashed nonce against the raw nonce we pass.
  const credential = auth.AppleAuthProvider.credential(identityToken, rawNonce);
  return linkOrSignIn(credential);
}

let googleConfigured = false;
async function ensureGoogleConfigured() {
  const { GoogleSignin } = await import('@react-native-google-signin/google-signin');
  if (!googleConfigured) {
    const Constants = (await import('expo-constants')).default;
    const webClientId = (Constants.expoConfig?.extra as { googleWebClientId?: string } | undefined)
      ?.googleWebClientId;
    if (!webClientId) {
      throw new Error(
        'Google sign-in is not configured: set expo.extra.googleWebClientId in app.json ' +
          '(the OAuth "Web client" ID from the Firebase / Google Cloud console).',
      );
    }
    GoogleSignin.configure({ webClientId });
    googleConfigured = true;
  }
  return GoogleSignin;
}

/** Sign in with Google → Firebase, linking to the anonymous user. */
export async function signInWithGoogle(): Promise<FirebaseAuthTypes.User> {
  if (USE_SUPABASE) {
    await signInWithGoogleSupabase();
    const uid = (await supabase.auth.getSession()).data.session?.user?.id ?? '';
    return { uid } as unknown as FirebaseAuthTypes.User;
  }

  const GoogleSignin = await ensureGoogleConfigured();
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  // v13+ returns { type: 'cancelled' } on user dismiss instead of throwing —
  // surface it with a code the route treats as a benign cancel (no Sentry).
  if ((response as { type?: string }).type === 'cancelled') {
    throw Object.assign(new Error('Google sign-in cancelled'), { code: 'SIGN_IN_CANCELLED' });
  }
  // google-signin v13+ wraps the payload in `.data`; older returns it flat.
  const idToken =
    (response as { data?: { idToken?: string | null } }).data?.idToken ??
    (response as { idToken?: string | null }).idToken;
  if (!idToken) throw new Error('Google sign-in returned no idToken');
  const credential = auth.GoogleAuthProvider.credential(idToken);
  return linkOrSignIn(credential);
}
