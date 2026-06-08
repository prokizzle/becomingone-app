import { INTENTIONS, FIRST_RUN_SAMPLE } from './intentionsData';

describe('INTENTIONS', () => {
  it('has 6 intentions', () => {
    expect(INTENTIONS).toHaveLength(6);
  });

  it('all have unique ids', () => {
    const ids = INTENTIONS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all have non-empty labels and icon names', () => {
    for (const intention of INTENTIONS) {
      expect(intention.label.length).toBeGreaterThan(0);
      expect(intention.icon.length).toBeGreaterThan(0);
    }
  });
});

describe('FIRST_RUN_SAMPLE', () => {
  it('has 2 ids', () => {
    expect(FIRST_RUN_SAMPLE).toHaveLength(2);
  });

  it('all ids exist in INTENTIONS', () => {
    const validIds = new Set(INTENTIONS.map((i) => i.id));
    for (const id of FIRST_RUN_SAMPLE) {
      expect(validIds.has(id)).toBe(true);
    }
  });
});
