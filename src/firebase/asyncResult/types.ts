// Tri-state async result type used by every Firestore hook in this
// directory so callers can render skeleton / data / error without
// inventing per-call-site loading semantics.

export type Async<T> =
  | { status: 'loading'; data?: undefined; error?: undefined }
  | { status: 'ready'; data: T; error?: undefined }
  | { status: 'error'; data?: undefined; error: Error };
