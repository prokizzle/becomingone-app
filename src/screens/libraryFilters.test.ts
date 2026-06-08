import { matchesThemeFilter, THEME_FILTERS, type ThemeFilter } from './libraryFilters';

describe('THEME_FILTERS', () => {
  it('has 7 entries', () => {
    expect(THEME_FILTERS).toHaveLength(7);
  });

  it('starts with All', () => {
    expect(THEME_FILTERS[0]).toBe('All');
  });
});

describe('matchesThemeFilter', () => {
  it('returns true for All filter regardless of kind', () => {
    expect(matchesThemeFilter('hero', 'All')).toBe(true);
    expect(matchesThemeFilter('grounding', 'All')).toBe(true);
    expect(matchesThemeFilter('partsWork', 'All')).toBe(true);
  });

  it('matches Grounding → grounding', () => {
    expect(matchesThemeFilter('grounding', 'Grounding')).toBe(true);
    expect(matchesThemeFilter('hero', 'Grounding')).toBe(false);
  });

  it('matches Parts Work → partsWork', () => {
    expect(matchesThemeFilter('partsWork', 'Parts Work')).toBe(true);
    expect(matchesThemeFilter('protectors', 'Parts Work')).toBe(false);
  });

  it('matches Protectors → protectors', () => {
    expect(matchesThemeFilter('protectors', 'Protectors')).toBe(true);
  });

  it('matches Self Energy → selfEnergy', () => {
    expect(matchesThemeFilter('selfEnergy', 'Self Energy')).toBe(true);
  });

  it('matches Softening → softening', () => {
    expect(matchesThemeFilter('softening', 'Softening')).toBe(true);
  });

  it('matches Integration → integration', () => {
    expect(matchesThemeFilter('integration', 'Integration')).toBe(true);
  });

  it('all ThemeFilter values work without throwing', () => {
    for (const filter of THEME_FILTERS) {
      expect(() => matchesThemeFilter('hero', filter as ThemeFilter)).not.toThrow();
    }
  });
});
