export type Speaker = 'guide' | 'you';

export interface GuideMessage {
  id: string;
  speaker: 'guide';
  body: string;
  caption?: string;
}

export interface YouMessage {
  id: string;
  speaker: 'you';
  body: string;
  caption?: string;
}

export type Message = GuideMessage | YouMessage;

export const SAMPLE_THREAD: ReadonlyArray<Message> = [
  {
    id: 'g1',
    speaker: 'guide',
    body: '“What part of you is here right now?”',
    caption: 'Guide · spoken prompt',
  },
  {
    id: 'y1',
    speaker: 'you',
    body: "The one that's always pushing. It never lets me rest.",
    caption: 'You · named a part',
  },
  {
    id: 'g2',
    speaker: 'guide',
    body: '“Where do you feel them in your body?”',
  },
];

export const BODY_LOCATIONS = ['chest', 'shoulders', 'stomach', 'jaw', 'elsewhere'] as const;
