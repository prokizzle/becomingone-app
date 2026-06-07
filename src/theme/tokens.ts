// BecomingOne · WarmEarthTheme tokens
// Lifted from `becomingone/project/bo-kit.jsx` (Claude Design handoff).

export const BO = {
  // palette
  primary: '#a07259',
  primaryLight: '#c69a80',
  primaryDark: '#6e4a36',
  bg: '#f0dcc4',
  bgWarm: '#ece0cd',
  surface: '#fbf4ea',
  tabBarBg: 'rgba(251,244,234,0.86)',
  surfaceSunk: '#e8d6bd',
  line: '#e0cbac',
  lineSoft: '#e9d8bf',
  text: '#291f19',
  textSec: '#5a4a3c',
  textTer: '#8a7565',
  success: '#6b8f5b',
  warning: '#d6a444',
  error: '#b85c4a',
  locked: '#b7a48f',
  // IFS part roles
  manager: '#a07259',
  exile: '#b06a52',
  firefighter: '#d6a444',
  self: '#6b8f5b',
  // fonts (resolved by expo-font via the family names below)
  serif: 'Lora',
  serifItalic: 'LoraItalic',
  sans: 'Inter',
} as const;

// Painterly cover gradient palettes — three-stop radial.
// `as const` so keyof yields literal kind names instead of `string`.
export const COVER_PALETTES = {
  hero: ['#e7c9a3', '#c79a73', '#9c6f52'],
  grounding: ['#b98a63', '#8a5c40', '#43271a'],
  selfEnergy: ['#e7b35a', '#bd8246', '#7d4e2e'],
  partsWork: ['#c87a5c', '#9c5742', '#542e23'],
  protectors: ['#88a06a', '#5d7a49', '#2f3f23'],
  integration: ['#d2a87f', '#a8794f', '#6b8f5b'],
  softening: ['#d8a96f', '#b07d4e', '#7c5333'],
  dusk: ['#c89a72', '#8a5e44', '#3a2519'],
} as const satisfies Record<string, readonly [string, string, string]>;

export type CoverKind = keyof typeof COVER_PALETTES;
