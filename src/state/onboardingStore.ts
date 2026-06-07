import { create } from 'zustand';

interface RhythmShape {
  timeOfDay: string;
  reminderTime: string;
  minutes: number;
}

interface OnboardingState {
  intentions: string[];
  intentionsTouched: boolean;
  rhythm: RhythmShape | null;
  setIntentions: (ids: string[]) => void;
  setRhythm: (rhythm: RhythmShape) => void;
  reset: () => void;
}

// `intentionsTouched` flips to true on the first store write — so the
// Intentions screen can tell "user cleared all selections" (touched, empty)
// from "first run, never seen the screen" (untouched, empty) and only seed
// the demo selection in the latter case.
export const useOnboardingStore = create<OnboardingState>((set) => ({
  intentions: [],
  intentionsTouched: false,
  rhythm: null,
  setIntentions: (intentions) => set({ intentions, intentionsTouched: true }),
  setRhythm: (rhythm) => set({ rhythm }),
  reset: () => set({ intentions: [], intentionsTouched: false, rhythm: null }),
}));
