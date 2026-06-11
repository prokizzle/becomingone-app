// Theme-string → CoverKind mapping.
//
// Pulled out of the route files so Today, Library, Course, and any
// future surface use the same fallback chain. Pure module, no React
// imports, importable from tests.

import type { CoverKind } from './tokens';

const THEME_TO_COVER: Readonly<Record<string, CoverKind>> = {
  grounding: 'grounding',
  'self-energy': 'selfEnergy',
  selfEnergy: 'selfEnergy',
  'parts-work': 'partsWork',
  partsWork: 'partsWork',
  protectors: 'protectors',
  integration: 'integration',
  softening: 'softening',
  dusk: 'dusk',
};

/**
 * Maps a meditation/course theme string to a CoverKind. Returns
 * `'grounding'` when neither `theme` nor `fallback` resolve so the
 * screen always has something to render. The fallback slot lets the
 * Course route pass `course.id` as a secondary theme key when the
 * lesson's own theme is missing.
 */
export function coverKindForTheme(
  theme: string | undefined,
  fallback?: string | undefined,
): CoverKind {
  if (theme && THEME_TO_COVER[theme]) return THEME_TO_COVER[theme];
  if (fallback && THEME_TO_COVER[fallback]) return THEME_TO_COVER[fallback];
  return 'grounding';
}
