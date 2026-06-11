// Top-level migrator for the persisted slice of the playback store.
// Promotes a legacy top-level `lastProgress` into the per-lesson map
// so resuming the previous lesson still works after the schema change.

import type { PlaybackStoreState } from '../store';
import { clampProgress } from './clampProgress';
import { migrateLastProgressByLesson } from './migrateLastProgressByLesson';
import { migrateNowPlaying } from './migrateNowPlaying';

export function migratePlaybackState(persistedState: unknown): Partial<PlaybackStoreState> {
  if (!persistedState || typeof persistedState !== 'object') {
    return {};
  }
  const state = persistedState as Partial<PlaybackStoreState>;
  const snapshot = migrateNowPlaying(state.nowPlaying);
  const lastProgress = clampProgress(state.lastProgress);
  const byLesson = migrateLastProgressByLesson(state.lastProgressByLesson);
  if (snapshot && lastProgress > 0 && !(snapshot.lessonId in byLesson)) {
    byLesson[snapshot.lessonId] = lastProgress;
  }
  return {
    nowPlaying: snapshot,
    lastProgress,
    lastProgressByLesson: byLesson,
  };
}
