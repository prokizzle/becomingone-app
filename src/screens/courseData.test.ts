import { FOUNDATIONS } from './courseData';

describe('FOUNDATIONS', () => {
  it('has id foundations', () => {
    expect(FOUNDATIONS.id).toBe('foundations');
  });

  it('has 7 lessons', () => {
    expect(FOUNDATIONS.lessons).toHaveLength(7);
  });

  it('has 3 done, 1 current, 3 locked', () => {
    const statuses = FOUNDATIONS.lessons.map((l) => l.status);
    expect(statuses.filter((s) => s === 'done')).toHaveLength(3);
    expect(statuses.filter((s) => s === 'current')).toHaveLength(1);
    expect(statuses.filter((s) => s === 'lock')).toHaveLength(3);
  });

  it('totalLessons matches lessons length', () => {
    expect(FOUNDATIONS.totalLessons).toBe(FOUNDATIONS.lessons.length);
  });

  it('all lessons have non-empty title and duration', () => {
    for (const lesson of FOUNDATIONS.lessons) {
      expect(lesson.title.length).toBeGreaterThan(0);
      expect(lesson.duration.length).toBeGreaterThan(0);
    }
  });

  it('all lesson ids are unique', () => {
    const ids = FOUNDATIONS.lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
