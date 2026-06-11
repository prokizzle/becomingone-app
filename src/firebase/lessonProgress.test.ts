import { computeLessonStatuses, countDoneInCourse } from './nextLesson';

describe('computeLessonStatuses', () => {
  it('marks every lesson as current/lock when nothing is played', () => {
    expect(computeLessonStatuses(['a', 'b', 'c'], new Set())).toEqual([
      'current',
      'lock',
      'lock',
    ]);
  });

  it('marks played lessons as done and the next as current', () => {
    expect(computeLessonStatuses(['a', 'b', 'c'], new Set(['a']))).toEqual([
      'done',
      'current',
      'lock',
    ]);
  });

  it('handles a gap — played first and third with second still current', () => {
    // Even though c is in the played set, b appears first in array order
    // so b is the next "current" and c remains 'done'.
    expect(computeLessonStatuses(['a', 'b', 'c'], new Set(['a', 'c']))).toEqual([
      'done',
      'current',
      'done',
    ]);
  });

  it('marks every lesson as done when all are played', () => {
    expect(computeLessonStatuses(['a', 'b'], new Set(['a', 'b']))).toEqual([
      'done',
      'done',
    ]);
  });

  it('returns an empty array for an empty course', () => {
    expect(computeLessonStatuses([], new Set(['a']))).toEqual([]);
  });
});

describe('countDoneInCourse', () => {
  it('returns 0 when nothing is played', () => {
    expect(countDoneInCourse(['a', 'b', 'c'], new Set())).toBe(0);
  });

  it('counts only meditationIds that appear in the played set', () => {
    expect(countDoneInCourse(['a', 'b', 'c'], new Set(['a', 'c', 'x']))).toBe(2);
  });

  it('returns total when every lesson is played', () => {
    expect(countDoneInCourse(['a', 'b'], new Set(['a', 'b']))).toBe(2);
  });

  it('returns 0 for an empty course', () => {
    expect(countDoneInCourse([], new Set(['a']))).toBe(0);
  });
});
