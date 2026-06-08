import { roleColor, type IFSRole } from './partsRoles';

describe('roleColor', () => {
  it('returns manager color (#a07259)', () => {
    expect(roleColor('Manager')).toBe('#a07259');
  });

  it('returns exile color (#b06a52)', () => {
    expect(roleColor('Exile')).toBe('#b06a52');
  });

  it('returns firefighter color (#d6a444)', () => {
    expect(roleColor('Firefighter')).toBe('#d6a444');
  });

  it('returns self color (#6b8f5b)', () => {
    expect(roleColor('Self')).toBe('#6b8f5b');
  });

  it('all roles return valid hex colors', () => {
    const hex = /^#[0-9a-fA-F]{6}$/;
    const roles: IFSRole[] = ['Manager', 'Exile', 'Firefighter', 'Self'];
    for (const role of roles) {
      expect(roleColor(role)).toMatch(hex);
    }
  });
});
