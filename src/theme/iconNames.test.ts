import { ICON_NAMES, type IconName } from './iconNames';

describe('ICON_NAMES', () => {
  it('has 33 icons', () => {
    expect(ICON_NAMES).toHaveLength(33);
  });

  it('has no duplicates', () => {
    expect(new Set(ICON_NAMES).size).toBe(ICON_NAMES.length);
  });

  it('all entries are valid IconName strings', () => {
    for (const name of ICON_NAMES) {
      expect(typeof name).toBe('string');
      expect(name.length).toBeGreaterThan(0);
    }
  });

  it('includes common icons', () => {
    expect(ICON_NAMES).toContain('gear');
    expect(ICON_NAMES).toContain('person');
    expect(ICON_NAMES).toContain('play');
    expect(ICON_NAMES).toContain('heart');
  });
});
