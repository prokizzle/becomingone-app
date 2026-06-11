// Library ordering: explicit editorial `order` ascending first, with
// `publishedAt` ascending as a tiebreak. Courses without an `order`
// sort to the end so legacy / draft docs don't leak above the curated
// sequence.

import { publishedMillis } from './publishedMillis';
import type { HasOrder, HasPublishedAt } from './types';

export function sortCoursesForLibrary<T extends HasOrder & HasPublishedAt>(
  courses: readonly T[],
): T[] {
  return [...courses].sort((a, b) => {
    const ao = a.order ?? Number.MAX_SAFE_INTEGER;
    const bo = b.order ?? Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return publishedMillis(a) - publishedMillis(b);
  });
}
