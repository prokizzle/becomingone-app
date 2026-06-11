// Playback store selectors.
//
// Atomic selectors — one field each — are plain functions. They are
// already memoized by Zustand (Object.is comparison prevents re-renders
// when the slice hasn't changed). No need for createSelector here.
//
// Derived selectors use createSelector (from reselect) to cache
// expensive or object-returning computations. A derived selector
// re-runs only when one of its input selectors returns a new value.
//
// Composability:
//   derived ← atomic + atomic + ...
//   further derived ← derived + atomic + ...
//
// All selectors are typed against the full PlaybackStoreState so a
// rename in store.ts is a compile error here, not a silent undefined.

import { createSelector } from 'reselect';
import type { NowPlayingSnapshot, PlaybackState, PlaybackStoreState } from './store';
import { formatClock, remainingLabel } from './utils';

// ── Atomic selectors ─────────────────────────────────────────────────

export const selectNowPlaying = (s: PlaybackStoreState): NowPlayingSnapshot | null =>
  s.nowPlaying;
export const selectHasHydrated = (s: PlaybackStoreState): boolean => s.hasHydrated;
export const selectPlaybackState = (s: PlaybackStoreState): PlaybackState => s.playbackState;
export const selectIsPlaying = (s: PlaybackStoreState): boolean => s.isPlaying;
export const selectProgress = (s: PlaybackStoreState): number => s.progress;
export const selectLastProgress = (s: PlaybackStoreState): number => s.lastProgress;
export const selectAmbientAvailable = (s: PlaybackStoreState): boolean => s.ambientAvailable;
export const selectAmbientOn = (s: PlaybackStoreState): boolean => s.ambientOn;
export const selectLastProgressByLesson = (s: PlaybackStoreState): Record<string, number> =>
  s.lastProgressByLesson;

// ── Derived selectors ────────────────────────────────────────────────

/**
 * True only once the store has hydrated from AsyncStorage and there is
 * a nowPlaying snapshot. Guards all surfaces that show session-resume UI
 * (Continue card, MiniPlayer, Library pill).
 */
export const selectHasActiveSession = createSelector(
  [selectHasHydrated, selectNowPlaying],
  (hydrated, nowPlaying): boolean => hydrated && nowPlaying !== null,
);

/**
 * The current session's total duration in seconds, or 0 when nothing
 * is loaded. Used by Continue row and MiniPlayer to compute time-left.
 */
export const selectTotalSeconds = createSelector(
  [selectNowPlaying],
  (nowPlaying): number => nowPlaying?.totalSeconds ?? 0,
);

/**
 * Remaining time string for the active session based on `lastProgress`
 * (persisted resume position), e.g. "5:32 left".
 * Returns empty string when no session is active.
 */
export const selectRemainingLabel = createSelector(
  [selectLastProgress, selectTotalSeconds],
  (lastProgress, totalSeconds): string =>
    totalSeconds > 0 ? remainingLabel(lastProgress, totalSeconds) : '',
);

/**
 * Elapsed time string for the live player scrubber based on `progress`
 * (live position 0..1), e.g. "2:10".
 * Returns "0:00" when no session is active.
 */
export const selectElapsedLabel = createSelector(
  [selectProgress, selectTotalSeconds],
  (progress, totalSeconds): string =>
    formatClock(progress * totalSeconds),
);

/**
 * The meta string to display in the Continue card / MiniPlayer:
 * "<author · theme> · X:XX left" when the user has made progress, or
 * just "<author · theme>" for a fresh session.
 */
export const selectSessionMeta = createSelector(
  [selectNowPlaying, selectLastProgress, selectTotalSeconds],
  (nowPlaying, lastProgress, totalSeconds): string => {
    if (!nowPlaying) return '';
    if (lastProgress > 0 && totalSeconds > 0) {
      return `${nowPlaying.meta} · ${remainingLabel(lastProgress, totalSeconds)}`;
    }
    return nowPlaying.meta;
  },
);

/**
 * The progress fraction for the lesson currently in lastProgressByLesson.
 * Convenience for surfaces that need the resume position of a specific
 * lesson without reading the full map.
 */
export const makeSelectProgressForLesson = (lessonId: string) =>
  createSelector(
    [selectLastProgressByLesson],
    (byLesson): number => byLesson[lessonId] ?? 0,
  );
