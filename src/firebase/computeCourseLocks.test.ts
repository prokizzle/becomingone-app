import { computeCourseLocks, isCourseFullyPlayed } from './nextLesson';

interface TestCourse {
  id: string;
  meditationIds: readonly string[];
}

describe('isCourseFullyPlayed', () => {
  it('returns true when every meditation is in the played set', () => {
    expect(isCourseFullyPlayed(['a', 'b'], new Set(['a', 'b']))).toBe(true);
  });

  it('returns false when at least one lesson is unplayed', () => {
    expect(isCourseFullyPlayed(['a', 'b'], new Set(['a']))).toBe(false);
  });

  it('returns true for an empty course so it never blocks downstream courses', () => {
    expect(isCourseFullyPlayed([], new Set())).toBe(true);
  });
});

describe('computeCourseLocks', () => {
  it('always unlocks the first course in the list', () => {
    const courses: TestCourse[] = [
      { id: 'a', meditationIds: ['a1'] },
      { id: 'b', meditationIds: ['b1'] },
    ];
    const locks = computeCourseLocks(courses, new Set());
    expect(locks).toEqual([false, true]);
  });

  it('unlocks the next course once the previous one is fully played', () => {
    const courses: TestCourse[] = [
      { id: 'a', meditationIds: ['a1', 'a2'] },
      { id: 'b', meditationIds: ['b1'] },
      { id: 'c', meditationIds: ['c1'] },
    ];
    const locks = computeCourseLocks(courses, new Set(['a1', 'a2']));
    expect(locks).toEqual([false, false, true]);
  });

  it('unlocks every course once the user has played every lesson', () => {
    const courses: TestCourse[] = [
      { id: 'a', meditationIds: ['a1'] },
      { id: 'b', meditationIds: ['b1'] },
      { id: 'c', meditationIds: ['c1'] },
    ];
    const played = new Set(['a1', 'b1', 'c1']);
    expect(computeCourseLocks(courses, played)).toEqual([false, false, false]);
  });

  it('treats an empty intermediate course as completed so it does not block the rest', () => {
    const courses: TestCourse[] = [
      { id: 'a', meditationIds: ['a1'] },
      { id: 'empty', meditationIds: [] },
      { id: 'c', meditationIds: ['c1'] },
    ];
    const locks = computeCourseLocks(courses, new Set(['a1']));
    expect(locks).toEqual([false, false, false]);
  });

  it('returns an empty array for an empty course list', () => {
    expect(computeCourseLocks([], new Set())).toEqual([]);
  });
});
