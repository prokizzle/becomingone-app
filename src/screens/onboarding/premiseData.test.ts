import { ORBITS } from './premiseData';

describe('ORBITS', () => {
  it('has 4 orbits', () => {
    expect(ORBITS).toHaveLength(4);
  });

  it('each orbit has 3 numbers (x, y, r)', () => {
    for (const orbit of ORBITS) {
      expect(orbit).toHaveLength(3);
      for (const n of orbit) {
        expect(typeof n).toBe('number');
        expect(n).toBeGreaterThan(0);
      }
    }
  });

  it('all x coordinates are within 0-248 range', () => {
    for (const [x] of ORBITS) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(248);
    }
  });

  it('all y coordinates are within 0-248 range', () => {
    for (const [, y] of ORBITS) {
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(248);
    }
  });
});
