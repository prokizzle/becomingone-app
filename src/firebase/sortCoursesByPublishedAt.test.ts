import { sortCoursesByPublishedAt } from './nextLesson';

interface TestCourse {
  id: string;
  publishedAt?: { toMillis?: () => number; seconds?: number };
}

describe('sortCoursesByPublishedAt', () => {
  it('orders oldest publishedAt first when using toMillis()', () => {
    const courses: TestCourse[] = [
      { id: 'c2', publishedAt: { toMillis: () => 2000 } },
      { id: 'c0', publishedAt: { toMillis: () => 1000 } },
      { id: 'c1', publishedAt: { toMillis: () => 1500 } },
    ];
    expect(sortCoursesByPublishedAt(courses).map((c) => c.id)).toEqual(['c0', 'c1', 'c2']);
  });

  it('handles a `seconds` field when toMillis is unavailable', () => {
    const courses: TestCourse[] = [
      { id: 'late', publishedAt: { seconds: 200 } },
      { id: 'early', publishedAt: { seconds: 100 } },
    ];
    expect(sortCoursesByPublishedAt(courses).map((c) => c.id)).toEqual(['early', 'late']);
  });

  it('sorts a missing publishedAt to the end', () => {
    const courses: TestCourse[] = [
      { id: 'no-date' },
      { id: 'a', publishedAt: { toMillis: () => 50 } },
      { id: 'b', publishedAt: { toMillis: () => 60 } },
    ];
    expect(sortCoursesByPublishedAt(courses).map((c) => c.id)).toEqual(['a', 'b', 'no-date']);
  });

  it('does not mutate the input array', () => {
    const courses: TestCourse[] = [
      { id: 'c2', publishedAt: { toMillis: () => 2000 } },
      { id: 'c1', publishedAt: { toMillis: () => 1000 } },
    ];
    const original = courses.map((c) => c.id);
    sortCoursesByPublishedAt(courses);
    expect(courses.map((c) => c.id)).toEqual(original);
  });

  it('returns an empty array for empty input', () => {
    expect(sortCoursesByPublishedAt([])).toEqual([]);
  });
});
