// Returns true when every lesson in a course has been reflected on.
// An empty course is treated as completed so it doesn't permanently
// block the next course in the sequence.

import { countDoneInCourse } from './countDoneInCourse';

export function isCourseFullyPlayed(
  meditationIds: readonly string[],
  playedLessonIds: ReadonlySet<string>,
): boolean {
  if (meditationIds.length === 0) return true;
  return countDoneInCourse(meditationIds, playedLessonIds) === meditationIds.length;
}
