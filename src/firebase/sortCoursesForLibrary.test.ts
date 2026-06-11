import { sortCoursesForLibrary } from './nextLesson';

interface TestCourse {
  id: string;
  order?: number;
  publishedAt?: { toMillis?: () => number; seconds?: number };
}

describe('sortCoursesForLibrary', () => {
  it('sorts by editorial `order` ascending regardless of publishedAt', () => {
    const courses: TestCourse[] = [
      { id: 'c-order-2', order: 2, publishedAt: { toMillis: () => 100 } },
      { id: 'c-order-0', order: 0, publishedAt: { toMillis: () => 999 } },
      { id: 'c-order-1', order: 1, publishedAt: { toMillis: () => 500 } },
    ];
    expect(sortCoursesForLibrary(courses).map((c) => c.id)).toEqual([
      'c-order-0',
      'c-order-1',
      'c-order-2',
    ]);
  });

  it('falls back to publishedAt ascending when orders tie', () => {
    const courses: TestCourse[] = [
      { id: 'late', order: 0, publishedAt: { toMillis: () => 2000 } },
      { id: 'early', order: 0, publishedAt: { toMillis: () => 1000 } },
    ];
    expect(sortCoursesForLibrary(courses).map((c) => c.id)).toEqual(['early', 'late']);
  });

  it('falls back to publishedAt when both courses lack an order', () => {
    const courses: TestCourse[] = [
      { id: 'b', publishedAt: { toMillis: () => 200 } },
      { id: 'a', publishedAt: { toMillis: () => 100 } },
    ];
    expect(sortCoursesForLibrary(courses).map((c) => c.id)).toEqual(['a', 'b']);
  });

  it('sorts unordered courses to the end behind explicitly-ordered ones', () => {
    const courses: TestCourse[] = [
      { id: 'no-order' },
      { id: 'ordered', order: 5 },
    ];
    expect(sortCoursesForLibrary(courses).map((c) => c.id)).toEqual(['ordered', 'no-order']);
  });

  it('matches the production data: Foundations(0) → Deepening(2) → Body(3)', () => {
    // Mirrors the actual BO Firestore docs at time of writing: editorial
    // `order` puts Foundations first even though its publishedAt is the
    // latest of the three (08:48 vs 04:29 / 04:48 the same day).
    const courses: TestCourse[] = [
      { id: 'wisdom-of-body', order: 3, publishedAt: { toMillis: () => 448 } },
      { id: 'deepening', order: 2, publishedAt: { toMillis: () => 429 } },
      { id: 'foundations', order: 0, publishedAt: { toMillis: () => 848 } },
    ];
    expect(sortCoursesForLibrary(courses).map((c) => c.id)).toEqual([
      'foundations',
      'deepening',
      'wisdom-of-body',
    ]);
  });

  it('does not mutate the input', () => {
    const courses: TestCourse[] = [
      { id: 'b', order: 1 },
      { id: 'a', order: 0 },
    ];
    const original = courses.map((c) => c.id);
    sortCoursesForLibrary(courses);
    expect(courses.map((c) => c.id)).toEqual(original);
  });
});
