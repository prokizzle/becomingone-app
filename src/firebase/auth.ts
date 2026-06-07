// Anonymous-auth bootstrap for BO Expo.
//
// Calls into @react-native-firebase/auth. Anonymous sign-in on first launch, uid persists across
// relaunches via the SDK's keychain-backed token storage.

import { useEffect, useState } from 'react';
import auth, { type FirebaseAuthTypes } from '@react-native-firebase/auth';

let signInPromise: Promise<FirebaseAuthTypes.User> | null = null;

/**
 * Ensures the app has a Firebase user. Returns the existing user if
 * already signed in, otherwise creates an anonymous one. Subsequent
 * calls during the same launch return the same in-flight promise so
 * we never trigger two concurrent sign-ins.
 */
export function ensureAnonymousAuth(): Promise<FirebaseAuthTypes.User> {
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
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(() => auth().currentUser);

  useEffect(() => {
    let cancelled = false;

    ensureAnonymousAuth().catch(() => {
      // Surface as null user; callers fall back to a signed-out UI.
    });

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
