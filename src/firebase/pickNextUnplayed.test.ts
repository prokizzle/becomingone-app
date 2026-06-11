import { pickNextUnplayedLessonId } from './nextLesson';
import type { Course } from './firestore';

function course(id: string, order: number, meditationIds: readonly string[]): Course {
  return { id, title: id, meditationIds, order };
}

describe('pickNextUnplayedLessonId', () => {
  it('returns first lesson of the first-ordered course when nothing is played', () => {
    const courses: Course[] = [
      course('c2', 1, ['m2a', 'm2b']),
      course('c1', 0, ['m1a', 'm1b']),
    ];
    expect(pickNextUnplayedLessonId(courses, new Set())).toBe('m1a');
  });

  it('skips played lessons within a course', () => {
    const courses: Course[] = [course('c1', 0, ['m1a', 'm1b', 'm1c'])];
    expect(pickNextUnplayedLessonId(courses, new Set(['m1a']))).toBe('m1b');
  });

  it('moves to the next course when the current one is fully played', () => {
    const courses: Course[] = [
      course('c1', 0, ['m1a', 'm1b']),
      course('c2', 1, ['m2a', 'm2b']),
    ];
    expect(pickNextUnplayedLessonId(courses, new Set(['m1a', 'm1b']))).toBe('m2a');
  });

  it('falls back to the very first lesson when everything is played', () => {
    const courses: Course[] = [
      course('c1', 0, ['m1a', 'm1b']),
      course('c2', 1, ['m2a']),
    ];
    const played = new Set(['m1a', 'm1b', 'm2a']);
    expect(pickNextUnplayedLessonId(courses, played)).toBe('m1a');
  });

  it('treats courses without an order field as last', () => {
    const courses: Course[] = [
      { id: 'cz', title: 'cz', meditationIds: ['mz'] },
      course('c1', 0, ['m1']),
    ];
    expect(pickNextUnplayedLessonId(courses, new Set())).toBe('m1');
  });

  it('returns undefined when there are no courses at all', () => {
    expect(pickNextUnplayedLessonId([], new Set())).toBeUndefined();
  });

  it('returns undefined when the only course has no meditations', () => {
    const courses: Course[] = [course('c1', 0, [])];
    expect(pickNextUnplayedLessonId(courses, new Set())).toBeUndefined();
  });
});
