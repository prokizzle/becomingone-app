
import { BO, COVER_PALETTES, type CoverKind } from './tokens';

describe('BO design tokens', () => {
  it('has required palette keys', () => {
    expect(BO.primary).toBe('#a07259');
    expect(BO.bg).toBe('#f0dcc4');
    expect(BO.surface).toBe('#fbf4ea');
    expect(BO.text).toBe('#291f19');
  });

  it('has part role colors', () => {
    expect(BO.manager).toBe('#a07259');
    expect(BO.exile).toBe('#b06a52');
    expect(BO.firefighter).toBe('#d6a444');
    expect(BO.self).toBe('#6b8f5b');
  });

  it('has font family names', () => {
    expect(BO.serif).toBe('Lora');
    expect(BO.serifItalic).toBe('LoraItalic');
    expect(BO.sans).toBe('Inter');
  });

  it('has tab bar background as rgba string', () => {
    expect(BO.tabBarBg).toContain('rgba');
  });

  it('all palette values are valid hex colors', () => {
    const hexColor = /^#[0-9a-fA-F]{6}$/;
    const paletteKeys = [
      'primary', 'primaryLight', 'primaryDark',
      'bg', 'bgWarm', 'surface', 'surfaceSunk',
      'line', 'lineSoft',
      'text', 'textSec', 'textTer',
      'success', 'warning', 'error', 'locked',
    ] as const;
    for (const key of paletteKeys) {
      expect(BO[key]).toMatch(hexColor);
    }
  });

  it('all part role colors are valid hex colors', () => {
    const hexColor = /^#[0-9a-fA-F]{6}$/;
    expect(BO.manager).toMatch(hexColor);
    expect(BO.exile).toMatch(hexColor);
    expect(BO.firefighter).toMatch(hexColor);
    expect(BO.self).toMatch(hexColor);
  });
});

describe('COVER_PALETTES', () => {
  it('has all 8 cover kinds', () => {
    const kinds: CoverKind[] = [
      'hero', 'grounding', 'selfEnergy', 'partsWork',
      'protectors', 'integration', 'softening', 'dusk',
    ];
    for (const kind of kinds) {
      expect(COVER_PALETTES[kind]).toBeDefined();
    }
  });

  it('every palette has exactly 3 hex color stops', () => {
    const hexColor = /^#[0-9a-fA-F]{6}$/;
    for (const [kind, palette] of Object.entries(COVER_PALETTES)) {
      expect(palette).toHaveLength(3);
      for (const color of palette) {
        expect(color).toMatch(hexColor);
      }
    }
  });

  it('no palette has duplicate adjacent stops', () => {
    for (const [kind, palette] of Object.entries(COVER_PALETTES)) {
      expect(palette[0]).not.toBe(palette[1]);
      expect(palette[1]).not.toBe(palette[2]);
    }
  });

  it('has exactly 8 palette entries', () => {
    expect(Object.keys(COVER_PALETTES)).toHaveLength(8);
  });
});
