// Converts a raw Firestore course doc into the typed Course shape.
//
// Pure — no Firebase runtime imports — so it stays cheap to load from
// hooks AND can be unit-tested without mocking @react-native-firebase.

import type { Course } from './firestore';

interface RawCourseDoc {
  id: string;
  data: () => Partial<Course>;
}

/**
 * Returns a `Course` derived from a Firestore doc snapshot, or `null` if
 * the underlying data is missing the required `meditationIds` array.
 * Sanitizes title / meditationIds so a partially-formed doc still
 * produces a renderable course or is dropped cleanly.
 */
export function courseFromDoc(doc: RawCourseDoc): Course | null {
  const data = doc.data();
  if (!Array.isArray(data.meditationIds)) return null;
  return {
    ...(data as Course),
    id: doc.id,
    title: typeof data.title === 'string' ? data.title : doc.id,
    meditationIds: data.meditationIds.filter((id): id is string => typeof id === 'string'),
  };
}
