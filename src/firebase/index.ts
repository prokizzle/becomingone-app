export { ensureAnonymousAuth, useAuthUser } from './auth';
export {
  meditationsCollection,
  chunksCollection,
  coursesCollection,
  getCourse,
  getMeditation,
  getChunksForMeditation,
} from './firestore';
export type { Meditation, Chunk, Course, ChunkFunction } from './firestore';
export { getDownloadURL } from './storage';
export { callable } from './functions';
export { saveReflection } from './reflections';
export type { ReflectionRecord } from './reflections';

// Async-result primitives — every Firestore hook returns one of these.
export { loading, ready, failed } from './asyncResult';
export type { Async } from './asyncResult';

// Hooks — one per file, re-exported here so callers don't have to know
// the internal layout.
export { useCourses } from './useCourses';
export { useCourseDetail } from './useCourseDetail';
export type { CourseDetail } from './useCourseDetail';
export { useMeditations } from './useMeditations';
export { useMeditationDetail } from './useMeditationDetail';
export type { MeditationDetail } from './useMeditationDetail';
export { useNextUnplayedMeditation } from './useNextUnplayedMeditation';
export { usePlayedLessonIds } from './usePlayedLessonIds';
export { PlayedLessonIdsProvider, usePlayedLessonIdsCtx } from './PlayedLessonIdsContext';
export { useRecentReflections } from './useRecentReflections';
export { useSingleMeditations } from './useSingleMeditations';

// Pure progression helpers — live in nextLesson.ts because they're
// shared by the hooks above and the screen routes.
export {
  computeCourseLocks,
  computeLessonStatuses,
  countDoneInCourse,
  isCourseFullyPlayed,
  pickNextUnplayedLessonId,
  pickTodayCardData,
  sortCoursesByPublishedAt,
  sortCoursesForLibrary,
} from './nextLesson';
export type { LessonStatus, TodayCardData } from './nextLesson';
