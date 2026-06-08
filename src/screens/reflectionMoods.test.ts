import { MOOD_OPTIONS } from './reflectionMoods';

describe('MOOD_OPTIONS', () => {
  it('has 6 moods', () => {
    expect(MOOD_OPTIONS).toHaveLength(6);
  });

  it('has no duplicates', () => {
    expect(new Set(MOOD_OPTIONS).size).toBe(MOOD_OPTIONS.length);
  });

  it('all entries are non-empty strings', () => {
    for (const mood of MOOD_OPTIONS) {
      expect(typeof mood).toBe('string');
      expect(mood.length).toBeGreaterThan(0);
    }
  });

  it('includes expected moods', () => {
    expect(MOOD_OPTIONS).toContain('Tender');
    expect(MOOD_OPTIONS).toContain('Curious');
    expect(MOOD_OPTIONS).toContain('Spacious');
  });
});
