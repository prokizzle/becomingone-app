// Firebase Storage helpers.
//
// All audio + cover assets live in the project's default bucket
// (`your-firebase-project.firebasestorage.app`). Direct GCS URLs return 403;
// callers must always go through Firebase Storage download URLs.

import storage from '@react-native-firebase/storage';

/**
 * Resolves a Firebase Storage path to a download URL with an embedded
 * auth token. Caller is responsible for caching — the URL is stable
 * for ~7 days unless the bucket rules change.
 */
export function getDownloadURL(path: string): Promise<string> {
  return storage().ref(path).getDownloadURL();
}
