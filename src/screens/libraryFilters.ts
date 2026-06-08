import type { CoverKind } from '../theme/tokens';

export const THEME_FILTERS = [
  'All',
  'Grounding',
  'Parts Work',
  'Protectors',
  'Self Energy',
  'Softening',
  'Integration',
] as const;

export type ThemeFilter = (typeof THEME_FILTERS)[number];

const THEME_FILTER_KIND: Record<Exclude<ThemeFilter, 'All'>, CoverKind> = {
  Grounding: 'grounding',
  'Parts Work': 'partsWork',
  Protectors: 'protectors',
  'Self Energy': 'selfEnergy',
  Softening: 'softening',
  Integration: 'integration',
};

export function matchesThemeFilter(kind: CoverKind, filter: ThemeFilter): boolean {
  if (filter === 'All') return true;
  return kind === THEME_FILTER_KIND[filter];
}
