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
  // Author / course / theme line — never includes live time. Surfaces
  // compose elapsed-time labels themselves using `totalSeconds` +
  // `lastProgress`.
  meta: string;
  coverKind: CoverKind;
  // Total session duration in seconds (audio + computed silence).
  // Allows the MiniPlayer + Continue row to show "X:XX left".
  totalSeconds: number;
}

interface PlaybackStoreState {
  hasHydrated: boolean;
  nowPlaying: NowPlayingSnapshot | null;
  playbackState: PlaybackState;
  isPlaying: boolean;
  // Live position 0..1 — updated every SDK progress event.
  progress: number;
  // Persisted "where the user left off" position 0..1 for the current
  // session's lesson. Derived from `lastProgressByLesson` on load and
  // mirrored into the per-lesson map on the throttled progress write.
  // Kept as a top-level field so the MiniPlayer / Continue row don't
  // have to deref through nowPlaying.lessonId on every render.
  lastProgress: number;
  // Per-lesson resume positions. Survives relaunches AND lesson
  // switches — opening lesson A, then B, then A again preserves A's
  // position. Cleared per-lesson on natural finish and explicit stop.
  lastProgressByLesson: Record<string, number>;
  ambientAvailable: boolean;
  ambientOn: boolean;
  // Mostly a write-path for the manager; surfaces that want to
  // optimistically set the snapshot (e.g. for a deep-link preview)
  // can call this too.
  setHasHydrated: (next: boolean) => void;
  setNowPlaying: (snapshot: NowPlayingSnapshot) => void;
  clear: () => void;
}

export function clampProgress(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function migrateNowPlaying(value: unknown): NowPlayingSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const snapshot = value as Partial<NowPlayingSnapshot>;
  if (
    typeof snapshot.lessonId !== 'string' ||
    typeof snapshot.title !== 'string' ||
    typeof snapshot.meta !== 'string' ||
    typeof snapshot.coverKind !== 'string'
  ) {
    return null;
  }
  return {
    lessonId: snapshot.lessonId,
    title: snapshot.title,
    meta: snapshot.meta,
    coverKind: snapshot.coverKind as CoverKind,
    totalSeconds: typeof snapshot.totalSeconds === 'number' && Number.isFinite(snapshot.totalSeconds) ? snapshot.totalSeconds : 0,
  };
}

export function migrateLastProgressByLesson(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof k !== 'string' || k.length === 0) continue;
    const clamped = clampProgress(v);
    if (clamped > 0) out[k] = clamped;
  }
  return out;
}

export function migratePlaybackState(persistedState: unknown): Partial<PlaybackStoreState> {
  if (!persistedState || typeof persistedState !== 'object') {
    return {};
  }
  const state = persistedState as Partial<PlaybackStoreState>;
  const snapshot = migrateNowPlaying(state.nowPlaying);
  const lastProgress = clampProgress(state.lastProgress);
  const byLesson = migrateLastProgressByLesson(state.lastProgressByLesson);
  // v3 → v4 migration: an existing top-level lastProgress was tied to
  // whichever lesson was in `nowPlaying`; promote it into the per-lesson
  // map so cross-lesson switches preserve resume position.
  if (snapshot && lastProgress > 0 && !(snapshot.lessonId in byLesson)) {
    byLesson[snapshot.lessonId] = lastProgress;
  }
  return {
    nowPlaying: snapshot,
    lastProgress,
    lastProgressByLesson: byLesson,
  };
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
      version: 4,
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else {
          usePlaybackStore.setState({ hasHydrated: true });
        }
      },
      // Persist only resume metadata — live session state should not survive
      // a relaunch.
      migrate: migratePlaybackState,
      partialize: (state) => ({
        nowPlaying: state.nowPlaying,
        lastProgress: state.lastProgress,
        lastProgressByLesson: state.lastProgressByLesson,
      }),
    },
  ),
);

/** Returns "M:SS" for a count of seconds, e.g. 332 -> "5:32". */
export function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.round(totalSeconds)) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Returns "X:XX left" given fraction (0..1) + total seconds. */
export function remainingLabel(fraction: number, totalSeconds: number): string {
  const remaining = Number.isFinite(totalSeconds) && Number.isFinite(fraction)
    ? Math.max(0, totalSeconds - fraction * totalSeconds)
    : 0;
  return `${formatClock(remaining)} left`;
}
