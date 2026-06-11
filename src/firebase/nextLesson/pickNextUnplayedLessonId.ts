// Picks the next meditation the user hasn't reflected on yet.
//
// Walks courses in library order (editorial `order` ascending, with
// `publishedAt` as tiebreak — same as the Today card), then walks
// `meditationIds` in array order within each course. Returns the first
// lessonId not in `playedLessonIds`. If every meditation has been
// reflected on, falls back to the first lesson of the first course
// that has any lessons so the Home CTA always points at something
// playable (an empty course at order 0 doesn't dead-end the fallback).

import type { Course } from '../firestore';
import { sortCoursesForLibrary } from './sortCoursesForLibrary';

export function pickNextUnplayedLessonId(
  courses: readonly Course[],
  playedLessonIds: ReadonlySet<string>,
): string | undefined {
  const sorted = sortCoursesForLibrary(courses);
  for (const course of sorted) {
    for (const lessonId of course.meditationIds) {
      if (!playedLessonIds.has(lessonId)) return lessonId;
    }
  }
  for (const course of sorted) {
    if (course.meditationIds.length > 0) return course.meditationIds[0];
  }
  return undefined;
}
