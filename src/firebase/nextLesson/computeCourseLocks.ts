// Computes a parallel array of `locked` flags for a list of
// library-ordered courses.
//
// The first course is always unlocked. Every subsequent course is
// locked until the previous one is fully played, so the catalog
// progresses sequentially.

import { isCourseFullyPlayed } from './isCourseFullyPlayed';

export function computeCourseLocks<T extends { meditationIds: readonly string[] }>(
  orderedCourses: readonly T[],
  playedLessonIds: ReadonlySet<string>,
): boolean[] {
  let previousFullyPlayed = true;
  return orderedCourses.map((course) => {
    const locked = !previousFullyPlayed;
    previousFullyPlayed = isCourseFullyPlayed(course.meditationIds, playedLessonIds);
    return locked;
  });
}
