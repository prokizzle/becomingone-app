import { TIMES_OF_DAY, MINUTES } from './rhythmData';

describe('TIMES_OF_DAY', () => {
  it('has 3 entries', () => {
    expect(TIMES_OF_DAY).toHaveLength(3);
  });

  it('all entries have non-empty label and icon', () => {
    for (const [label, icon] of TIMES_OF_DAY) {
      expect(label.length).toBeGreaterThan(0);
      expect(icon.length).toBeGreaterThan(0);
    }
  });

  it('includes Morning, Midday, Evening', () => {
    const labels = TIMES_OF_DAY.map(([l]) => l);
    expect(labels).toContain('Morning');
    expect(labels).toContain('Midday');
    expect(labels).toContain('Evening');
  });
});

describe('MINUTES', () => {
  it('has 4 options', () => {
    expect(MINUTES).toHaveLength(4);
  });

  it('is sorted ascending', () => {
    for (let i = 1; i < MINUTES.length; i++) {
      expect(MINUTES[i]).toBeGreaterThan(MINUTES[i - 1]);
    }
  });

  it('all values are positive', () => {
    for (const m of MINUTES) {
      expect(m).toBeGreaterThan(0);
    }
  });
});
