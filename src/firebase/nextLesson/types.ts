// Shared types for the nextLesson helpers.

export type LessonStatus = 'done' | 'current' | 'lock';

export interface TodayCardData {
  lessonId: string;
  title: string;
  durationMin: number;
  theme?: string;
  courseId: string;
  courseTitle: string;
  lessonIndex: number;
  lessonsTotal: number;
  lessonsDone: number;
}

export interface PublishedAtLike {
  toMillis?: () => number;
  seconds?: number;
}

export interface HasPublishedAt {
  publishedAt?: PublishedAtLike;
}

export interface HasOrder {
  order?: number;
}
