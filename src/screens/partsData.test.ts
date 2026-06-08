import { SAMPLE_PARTS, SYSTEM_STATS } from './partsData';

describe('SAMPLE_PARTS', () => {
  it('has 4 parts', () => { expect(SAMPLE_PARTS).toHaveLength(4); });
  it('all have unique ids', () => {
    expect(new Set(SAMPLE_PARTS.map(p => p.id)).size).toBe(SAMPLE_PARTS.length);
  });
  it('has one of each IFS role', () => {
    const roles = SAMPLE_PARTS.map(p => p.role);
    expect(roles).toContain('Manager');
    expect(roles).toContain('Exile');
    expect(roles).toContain('Firefighter');
    expect(roles).toContain('Self');
  });
  it('all have non-empty name and caresAbout', () => {
    for (const p of SAMPLE_PARTS) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.caresAbout.length).toBeGreaterThan(0);
    }
  });
});

describe('SYSTEM_STATS', () => {
  it('has 3 stats', () => { expect(SYSTEM_STATS).toHaveLength(3); });
  it('all have non-empty label and value', () => {
    for (const s of SYSTEM_STATS) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.value.length).toBeGreaterThan(0);
    }
  });
});
