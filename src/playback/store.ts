// Global playback store — written by PlaybackManager, read by surfaces.
//
// Persistence: `nowPlaying` + `lastProgress` survive launches via
// AsyncStorage so the Continue row + MiniPlayer can show "resume at
// 5:32" without re-loading audio. Live session state (playbackState /
// isPlaying / progress / ambient*) stays in-memory — a returning user
// shouldn't see a stale "is playing" pill or a frozen live progress bar
// before the SDK is loaded.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CoverKind } from '../theme/tokens';
import { migratePlaybackState } from './utils/migratePlaybackState';

export type PlaybackState =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'finished'
  | 'failed';

export interface NowPlayingSnapshot {
  lessonId: string;
  title: string;
  meta: string;
  coverKind: CoverKind;
  totalSeconds: number;
  /** Client-generated, stable for one session; idempotency key for
   *  meditation_sessions so a re-fired finish callback can't double-count. */
  clientSessionId: string;
}

export interface PlaybackStoreState {
  hasHydrated: boolean;
  nowPlaying: NowPlayingSnapshot | null;
  playbackState: PlaybackState;
  isPlaying: boolean;
  progress: number;
  lastProgress: number;
  lastProgressByLesson: Record<string, number>;
  ambientAvailable: boolean;
  ambientOn: boolean;
  setHasHydrated: (next: boolean) => void;
  setNowPlaying: (snapshot: NowPlayingSnapshot) => void;
  clear: () => void;
}

export const usePlaybackStore = create<PlaybackStoreState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      nowPlaying: null,
      playbackState: 'idle',
      isPlaying: false,
      progress: 0,
      lastProgress: 0,
      lastProgressByLesson: {},
      ambientAvailable: false,
      ambientOn: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      setNowPlaying: (snapshot) => set({ nowPlaying: snapshot }),
      clear: () =>
        set({
          nowPlaying: null,
          playbackState: 'idle',
          isPlaying: false,
          progress: 0,
          lastProgress: 0,
          lastProgressByLesson: {},
          ambientAvailable: false,
          ambientOn: false,
        }),
    }),
    {
      name: 'bo-playback-store',
      version: 5,
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else {
          usePlaybackStore.setState({ hasHydrated: true });
        }
      },
      migrate: migratePlaybackState,
      partialize: (state) => ({
        nowPlaying: state.nowPlaying,
        lastProgress: state.lastProgress,
        lastProgressByLesson: state.lastProgressByLesson,
      }),
    },
  ),
);

// Re-export pure helpers so existing callers (`import { remainingLabel,
// formatClock, … } from './playback/store'`) keep working without
// chasing the new util paths.
export {
  clampProgress,
  formatClock,
  remainingLabel,
  migrateNowPlaying,
  migrateLastProgressByLesson,
  migratePlaybackState,
} from './utils';
