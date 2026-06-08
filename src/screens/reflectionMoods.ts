export const MOOD_OPTIONS = [
  'Tender',
  'Clearer',
  'Tired',
  'Settled',
  'Curious',
  'Spacious',
] as const;

export type Mood = (typeof MOOD_OPTIONS)[number];
