// Versioned migration for the persisted nowPlaying snapshot.
// Drops malformed values rather than throwing so an old/corrupt slot
// degrades gracefully into "no session" instead of crashing on launch.
//
// coverKind is validated against COVER_PALETTES so a downgrade from a
// future build with a new kind (or a corrupt slot) falls back to a
// safe default rather than crashing Cover at render time.

import { COVER_PALETTES, type CoverKind } from '../../theme/tokens';
import type { NowPlayingSnapshot } from '../store';

function safeCoverKind(value: unknown): CoverKind {
  if (typeof value === 'string' && value in COVER_PALETTES) {
    return value as CoverKind;
  }
  return 'grounding';
}

export function migrateNowPlaying(value: unknown): NowPlayingSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const snapshot = value as Partial<NowPlayingSnapshot>;
  if (
    typeof snapshot.lessonId !== 'string' ||
    typeof snapshot.title !== 'string' ||
    typeof snapshot.meta !== 'string'
  ) {
    return null;
  }
  return {
    lessonId: snapshot.lessonId,
    title: snapshot.title,
    meta: snapshot.meta,
    coverKind: safeCoverKind(snapshot.coverKind),
    totalSeconds:
      typeof snapshot.totalSeconds === 'number' && Number.isFinite(snapshot.totalSeconds)
        ? snapshot.totalSeconds
        : 0,
    // Deterministic backfill — no randomness in a pure migrator. Keep an
    // existing id, else empty. The manager generates a fresh id at load.
    clientSessionId: typeof snapshot.clientSessionId === 'string' ? snapshot.clientSessionId : '',
  };
}
