// Resolves a Firestore Timestamp-like field to epoch millis.
//
// Returns Number.MAX_SAFE_INTEGER when the field is absent so the
// course sorts to the end of any "oldest first" list.

import type { HasPublishedAt } from './types';

export function publishedMillis(course: HasPublishedAt): number {
  const p = course.publishedAt;
  if (!p) return Number.MAX_SAFE_INTEGER;
  if (typeof p.toMillis === 'function') return p.toMillis();
  if (typeof p.seconds === 'number') return p.seconds * 1000;
  return Number.MAX_SAFE_INTEGER;
}
