// Counts the meditations in a course that the user has reflected on.

export function countDoneInCourse(
  meditationIds: readonly string[],
  playedLessonIds: ReadonlySet<string>,
): number {
  let n = 0;
  for (const id of meditationIds) if (playedLessonIds.has(id)) n += 1;
  return n;
}
