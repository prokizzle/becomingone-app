// Firebase Storage helpers.
//
// Audio + cover assets in the project's default bucket are private: direct GCS
// URLs return 403, so they must go through Firebase Storage download URLs.

import storage from '@react-native-firebase/storage';

/**
 * Resolves a Firebase Storage path to a download URL with an embedded
 * auth token. Caller is responsible for caching — the URL is stable
 * for ~7 days unless the bucket rules change.
 */
export function getDownloadURL(path: string): Promise<string> {
  return storage().ref(path).getDownloadURL();
}

/**
 * The default bucket name from the app's Firebase config file
 * (GoogleService-Info.plist or google-services.json).
 */
export function getStorageBucket(): string | undefined {
  return storage().app.options.storageBucket;
}
