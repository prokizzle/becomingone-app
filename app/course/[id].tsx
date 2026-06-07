import { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Course, type CourseData, type Lesson, type LessonStatus } from '../../src/screens/Course';
import { useCourseDetail } from '../../src/firebase';
import type { Course as FirestoreCourse, Meditation } from '../../src/firebase';
import type { CoverKind } from '../../src/theme/tokens';

const THEME_TO_COVER: Record<string, CoverKind> = {
  grounding: 'grounding',
  'self-energy': 'selfEnergy',
  selfEnergy: 'selfEnergy',
  'parts-work': 'partsWork',
  partsWork: 'partsWork',
  protectors: 'protectors',
  integration: 'integration',
  softening: 'softening',
  dusk: 'dusk',
};

function coverKindFor(theme: string | undefined, fallback: string | undefined): CoverKind {
  if (theme && THEME_TO_COVER[theme]) return THEME_TO_COVER[theme];
  if (fallback && THEME_TO_COVER[fallback]) return THEME_TO_COVER[fallback];
  return 'grounding';
}

function meditationToLesson(m: Meditation, status: LessonStatus): Lesson {
  const minutes = Math.max(1, Math.round(m.duration / 60));
  return {
    id: m.id,
    title: m.title,
    duration: `${minutes} min`,
    status,
  };
}

function mapToCourseData(course: FirestoreCourse, meditations: ReadonlyArray<Meditation>): CourseData {
  // No user progress yet — mark the first lesson as "current" and the
  // rest as "lock" so the design's hierarchy still reads correctly.
  // Real status comes from the session-history layer.
  const lessons = meditations.map((m, i) =>
    meditationToLesson(m, i === 0 ? 'current' : 'lock'),
  );
  const totalSeconds = meditations.reduce((sum, m) => sum + m.duration, 0);
  const totalMinutes = Math.max(1, Math.round(totalSeconds / 60));

  return {
    id: course.id,
    eyebrow: 'Course',
    title: course.title,
    author: 'BecomingOne',
    totalLessons: meditations.length,
    totalMinutes,
    description:
      course.description ??
      'A grounded series of practices for noticing what arises and meeting it with curiosity.',
    coverKind: coverKindFor(meditations[0]?.theme, course.id),
    lessons,
  };
}

export default function CourseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const detail = useCourseDetail(id);

  const courseData = useMemo<CourseData | undefined>(() => {
    if (detail.status !== 'ready') return undefined;
    if (detail.data.meditations.length === 0) return undefined;
    return mapToCourseData(detail.data.course, detail.data.meditations);
  }, [detail]);

  return (
    <Course
      courseId={id}
      course={courseData}
      onBack={() => router.back()}
      onOpenLesson={(lessonId) => router.push(`/player/${lessonId}`)}
    />
  );
}
