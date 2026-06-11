// Sorts a course list by `publishedAt` ascending — oldest first.

import { publishedMillis } from './publishedMillis';
import type { HasPublishedAt } from './types';

export function sortCoursesByPublishedAt<T extends HasPublishedAt>(
  courses: readonly T[],
): T[] {
  return [...courses].sort((a, b) => publishedMillis(a) - publishedMillis(b));
}
