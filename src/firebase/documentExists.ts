// Cross-version `exists` helper.
//
// react-native-firebase has shipped both a boolean `exists` property and
// an `exists()` function on snapshots across versions. Wrap the check so
// callers don't have to remember which API surface they're on.

export function documentExists(snapshot: { exists: boolean | (() => boolean) }): boolean {
  return typeof snapshot.exists === 'function' ? snapshot.exists() : snapshot.exists;
}
