import { pickTodayCardData } from './nextLesson';

interface TestCourse {
  id: string;
  title: string;
  meditationIds: readonly string[];
  order?: number;
  publishedAt?: { toMillis: () => number };
}

interface TestMeditation {
  id: string;
  title: string;
  duration: number;
  theme?: string;
}

function makeMap(meds: TestMeditation[]): Map<string, TestMeditation> {
  const m = new Map<string, TestMeditation>();
  for (const med of meds) m.set(med.id, med);
  return m;
}

describe('pickTodayCardData', () => {
  it('returns the first lesson of the first-ordered course when nothing is played', () => {
    const courses: TestCourse[] = [
      { id: 'cB', title: 'B', meditationIds: ['b1'], order: 1 },
      { id: 'cA', title: 'A', meditationIds: ['a1', 'a2', 'a3'], order: 0 },
    ];
    const meds = makeMap([
      { id: 'a1', title: 'What is IFS?', duration: 720, theme: 'self-energy' },
      { id: 'a2', title: 'a2', duration: 600 },
      { id: 'a3', title: 'a3', duration: 600 },
      { id: 'b1', title: 'b1', duration: 600 },
    ]);
    const card = pickTodayCardData(courses, meds, new Set());
    expect(card).toEqual({
      lessonId: 'a1',
      title: 'What is IFS?',
      durationMin: 12,
      theme: 'self-energy',
      courseId: 'cA',
      courseTitle: 'A',
      lessonIndex: 0,
      lessonsTotal: 3,
      lessonsDone: 0,
    });
  });

  it('advances to the next unplayed lesson within the same course', () => {
    const courses: TestCourse[] = [
      { id: 'cA', title: 'A', meditationIds: ['a1', 'a2', 'a3'], order: 0 },
    ];
    const meds = makeMap([
      { id: 'a1', title: 'a1', duration: 60 },
      { id: 'a2', title: 'a2', duration: 180 },
      { id: 'a3', title: 'a3', duration: 300 },
    ]);
    const card = pickTodayCardData(courses, meds, new Set(['a1']));
    expect(card?.lessonId).toBe('a2');
    expect(card?.lessonIndex).toBe(1);
    expect(card?.lessonsDone).toBe(1);
    expect(card?.durationMin).toBe(3);
  });

  it('jumps to the next course when the current one is fully reflected', () => {
    const courses: TestCourse[] = [
      { id: 'cA', title: 'A', meditationIds: ['a1'], order: 0 },
      { id: 'cB', title: 'B', meditationIds: ['b1', 'b2'], order: 1 },
    ];
    const meds = makeMap([
      { id: 'a1', title: 'a1', duration: 60 },
      { id: 'b1', title: 'b1', duration: 120 },
      { id: 'b2', title: 'b2', duration: 240 },
    ]);
    const card = pickTodayCardData(courses, meds, new Set(['a1']));
    expect(card?.lessonId).toBe('b1');
    expect(card?.courseTitle).toBe('B');
    expect(card?.lessonIndex).toBe(0);
    expect(card?.lessonsTotal).toBe(2);
    expect(card?.lessonsDone).toBe(0);
  });

  it('falls back to the first lesson of the first course when every lesson is played', () => {
    const courses: TestCourse[] = [
      { id: 'cA', title: 'A', meditationIds: ['a1', 'a2'], order: 0 },
    ];
    const meds = makeMap([
      { id: 'a1', title: 'a1', duration: 60 },
      { id: 'a2', title: 'a2', duration: 90 },
    ]);
    const card = pickTodayCardData(courses, meds, new Set(['a1', 'a2']));
    expect(card?.lessonId).toBe('a1');
    expect(card?.lessonsDone).toBe(2);
  });

  it('returns undefined when there are no courses', () => {
    expect(pickTodayCardData([], new Map(), new Set())).toBeUndefined();
  });

  it('skips lessons whose meditation document is missing from the map', () => {
    const courses: TestCourse[] = [
      { id: 'cA', title: 'A', meditationIds: ['ghost', 'real'], order: 0 },
    ];
    const meds = makeMap([{ id: 'real', title: 'Real', duration: 60 }]);
    const card = pickTodayCardData(courses, meds, new Set());
    expect(card?.lessonId).toBe('real');
  });

  it('clamps very short durations to a 1-minute label', () => {
    const courses: TestCourse[] = [
      { id: 'cA', title: 'A', meditationIds: ['a1'], order: 0 },
    ];
    const meds = makeMap([{ id: 'a1', title: 'a1', duration: 12 }]);
    const card = pickTodayCardData(courses, meds, new Set());
    expect(card?.durationMin).toBe(1);
  });
});
