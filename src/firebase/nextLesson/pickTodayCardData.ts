// Picks the data for the Home "Today's Practice" card.
//
// Walks courses in library order and returns the first lesson in
// `meditationIds` that the user hasn't reflected on. Falls back to
// the very first lesson when every meditation has been completed.
// Returns `undefined` when the catalog is empty.

import { countDoneInCourse } from './countDoneInCourse';
import { sortCoursesForLibrary } from './sortCoursesForLibrary';
import type { HasOrder, HasPublishedAt, TodayCardData } from './types';

interface TodayMeditation {
  id: string;
  title: string;
  duration: number;
  theme?: string;
}

interface TodayCourse extends HasOrder, HasPublishedAt {
  id: string;
  title: string;
  meditationIds: readonly string[];
}

export function pickTodayCardData(
  courses: readonly TodayCourse[],
  meditationsById: ReadonlyMap<string, TodayMeditation>,
  playedLessonIds: ReadonlySet<string>,
): TodayCardData | undefined {
  const ordered = sortCoursesForLibrary(courses);

  const make = (
    course: TodayCourse,
    lessonId: string,
    lessonIndex: number,
  ): TodayCardData | undefined => {
    const m = meditationsById.get(lessonId);
    if (!m) return undefined;
    return {
      lessonId,
      title: m.title,
      durationMin: Math.max(1, Math.round(m.duration / 60)),
      theme: m.theme,
      courseId: course.id,
      courseTitle: course.title,
      lessonIndex,
      lessonsTotal: course.meditationIds.length,
      lessonsDone: countDoneInCourse(course.meditationIds, playedLessonIds),
    };
  };

  for (const course of ordered) {
    for (let i = 0; i < course.meditationIds.length; i += 1) {
      const lessonId = course.meditationIds[i];
      if (!playedLessonIds.has(lessonId)) {
        const card = make(course, lessonId, i);
        if (card) return card;
      }
    }
  }
  const first = ordered[0];
  if (first && first.meditationIds.length > 0) {
    return make(first, first.meditationIds[0], 0);
  }
  return undefined;
}
