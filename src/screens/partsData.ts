import type { IFSRole } from './partsRoles';

export interface Part {
  id: string;
  name: string;
  role: IFSRole;
  caresAbout: string;
  lastSpokenLabel: string;
}

export interface SystemStat {
  label: string;
  value: string;
}

export const SAMPLE_PARTS: ReadonlyArray<Part> = [
  {
    id: 'pushes',
    name: 'The one that pushes',
    role: 'Manager',
    caresAbout: 'Wants nothing to fall through. Has been carrying a lot lately.',
    lastSpokenLabel: '3 days ago',
  },
  {
    id: 'hides',
    name: 'The one that hides',
    role: 'Exile',
    caresAbout: 'Holds tenderness from earlier. Soft, watchful.',
    lastSpokenLabel: '1 week ago',
  },
  {
    id: 'fire-alarm',
    name: 'The fire alarm',
    role: 'Firefighter',
    caresAbout: 'Steps in fast when things feel too much. Means to protect.',
    lastSpokenLabel: 'Yesterday',
  },
  {
    id: 'quiet-center',
    name: 'Quiet center',
    role: 'Self',
    caresAbout: "What's left when the others rest. Already whole.",
    lastSpokenLabel: 'Today',
  },
];

export const SYSTEM_STATS: ReadonlyArray<SystemStat> = [
  { label: 'Named', value: '4' },
  { label: 'Sessions', value: '12' },
  { label: 'Days', value: '47' },
];
