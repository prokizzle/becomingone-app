import { ROLES, ROLE_POSITIONS } from './primerData';

describe('ROLES', () => {
  it('has 3 roles', () => {
    expect(ROLES).toHaveLength(3);
  });

  it('has unique names', () => {
    const names = ROLES.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('all roles have non-empty name, sub, color', () => {
    for (const role of ROLES) {
      expect(role.name.length).toBeGreaterThan(0);
      expect(role.sub.length).toBeGreaterThan(0);
      expect(role.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('includes Manager, Firefighter, Exile', () => {
    const names = ROLES.map((r) => r.name);
    expect(names).toContain('Manager');
    expect(names).toContain('Firefighter');
    expect(names).toContain('Exile');
  });
});

describe('ROLE_POSITIONS', () => {
  it('has 3 positions', () => {
    expect(ROLE_POSITIONS).toHaveLength(3);
  });

  it('each position has 2 coordinates', () => {
    for (const [x, y] of ROLE_POSITIONS) {
      expect(typeof x).toBe('number');
      expect(typeof y).toBe('number');
    }
  });
});
