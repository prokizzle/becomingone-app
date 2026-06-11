// Computes per-lesson status for an ordered list of meditation IDs.
//
// - Played → `'done'`
// - First unplayed → `'current'`
// - Everything after the current → `'lock'`

import type { LessonStatus } from './types';

export function computeLessonStatuses(
  meditationIds: readonly string[],
  playedLessonIds: ReadonlySet<string>,
): LessonStatus[] {
  let currentAssigned = false;
  return meditationIds.map((id) => {
    if (playedLessonIds.has(id)) return 'done';
    if (!currentAssigned) {
      currentAssigned = true;
      return 'current';
    }
    return 'lock';
  });
}
