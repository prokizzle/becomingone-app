import type { IconName } from '../../theme/iconNames';

export interface Intention {
  id: string;
  label: string;
  icon: IconName;
}

export const INTENTIONS: Intention[] = [
  { id: 'quiet-critic', label: 'Quiet the inner critic', icon: 'flame' },
  { id: 'meet-part', label: "Meet a part that's stuck", icon: 'parts' },
  { id: 'daily-practice', label: 'Build a daily practice', icon: 'sun' },
  { id: 'sleep', label: 'Sleep more easily', icon: 'moon' },
  { id: 'heal', label: 'Heal something old', icon: 'heart' },
  { id: 'curious', label: 'Just curious', icon: 'sparkle' },
];

export const FIRST_RUN_SAMPLE: string[] = ['quiet-critic', 'meet-part'];
