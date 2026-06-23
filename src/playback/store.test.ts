import {
  formatClock,
  remainingLabel,
  clampProgress,
  migrateNowPlaying,
  migrateLastProgressByLesson,
  migratePlaybackState,
} from './store';

// ── formatClock ────────────────────────────────────────────────────────

describe('formatClock', () => {
  it('formats zero as 0:00', () => {
    expect(formatClock(0)).toBe('0:00');
  });

  it('formats single-digit seconds with leading zero', () => {
    expect(formatClock(5)).toBe('0:05');
  });

  it('formats double-digit seconds', () => {
    expect(formatClock(42)).toBe('0:42');
  });

  it('formats exactly one minute', () => {
    expect(formatClock(60)).toBe('1:00');
  });

  it('formats minutes and seconds', () => {
    expect(formatClock(125)).toBe('2:05');
  });

  it('formats large values', () => {
    expect(formatClock(3661)).toBe('61:01');
  });

  it('rounds fractional seconds', () => {
    expect(formatClock(4.7)).toBe('0:05');
  });

  it('clamps negative values to zero', () => {
    expect(formatClock(-10)).toBe('0:00');
  });

  it('handles NaN by clamping', () => {
    expect(formatClock(Number.NaN)).toBe('0:00');
  });
});

// ── remainingLabel ──────────────────────────────────────────────────────

describe('remainingLabel', () => {
  it('shows full duration when fraction is 0', () => {
    expect(remainingLabel(0, 300)).toBe('5:00 left');
  });

  it('shows half remaining at 0.5', () => {
    expect(remainingLabel(0.5, 300)).toBe('2:30 left');
  });

  it('shows 0:00 left when fraction is 1', () => {
    expect(remainingLabel(1, 300)).toBe('0:00 left');
  });

  it('works with short durations', () => {
    expect(remainingLabel(0, 30)).toBe('0:30 left');
  });

  it('handles fraction > 1 by clamping implicit in formatClock', () => {
    const label = remainingLabel(2, 300);
    // fraction > 1 clipped by remainingLabel guard
    expect(label).toBe('0:00 left');
  });

  it('handles NaN fraction', () => {
    const label = remainingLabel(Number.NaN, 300);
    // Number.isFinite guard returns 0 for NaN inputs
    expect(label).toBe('0:00 left');
  });

  it('handles NaN total', () => {
    const label = remainingLabel(0.5, Number.NaN);
    // Number.isFinite guard in remainingLabel returns 0 for NaN totalSeconds
    expect(label).toBe('0:00 left');
  });

  it('handles zero total duration', () => {
    expect(remainingLabel(0.5, 0)).toBe('0:00 left');
  });
});

// ── clampProgress ──────────────────────────────────────────────────────

describe('clampProgress', () => {
  it('returns 0 for 0', () => {
    expect(clampProgress(0)).toBe(0);
  });

  it('returns 1 for 1', () => {
    expect(clampProgress(1)).toBe(1);
  });

  it('returns 0.5 for 0.5', () => {
    expect(clampProgress(0.5)).toBe(0.5);
  });

  it('clamps negative values to 0', () => {
    expect(clampProgress(-0.1)).toBe(0);
  });

  it('clamps values > 1 to 1', () => {
    expect(clampProgress(1.5)).toBe(1);
  });

  it('returns 0 for NaN', () => {
    expect(clampProgress(Number.NaN)).toBe(0);
  });

  it('clamps Infinity to 1 (Math.min(1, Infinity) === 1)', () => {
    expect(clampProgress(Infinity)).toBe(1);
  });

  it('returns 0 for -Infinity', () => {
    expect(clampProgress(-Infinity)).toBe(0);
  });

  it('returns 0 for non-number', () => {
    expect(clampProgress('0.5')).toBe(0);
  });

  it('returns 0 for null', () => {
    expect(clampProgress(null)).toBe(0);
  });

  it('returns 0 for undefined', () => {
    expect(clampProgress(undefined)).toBe(0);
  });

  it('returns 0 for object', () => {
    expect(clampProgress({})).toBe(0);
  });
});

// ── migrateNowPlaying ──────────────────────────────────────────────────

describe('migrateNowPlaying', () => {
  it('returns null for null', () => {
    expect(migrateNowPlaying(null)).toBeNull();
  });

  it('returns null for undefined', () => {
    expect(migrateNowPlaying(undefined)).toBeNull();
  });

  it('returns null for empty object', () => {
    expect(migrateNowPlaying({})).toBeNull();
  });

  it('returns null for non-object', () => {
    expect(migrateNowPlaying('string')).toBeNull();
  });

  it('returns null when lessonId is missing', () => {
    expect(migrateNowPlaying({ title: 'T', meta: 'M', coverKind: 'hero' })).toBeNull();
  });

  it('returns null when title is missing', () => {
    expect(migrateNowPlaying({ lessonId: 'L1', meta: 'M', coverKind: 'hero' })).toBeNull();
  });

  it('returns null when meta is missing', () => {
    expect(migrateNowPlaying({ lessonId: 'L1', title: 'T', coverKind: 'hero' })).toBeNull();
  });

  it('defaults coverKind to grounding when missing', () => {
    expect(migrateNowPlaying({ lessonId: 'L1', title: 'T', meta: 'M' })).toEqual({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'grounding',
      totalSeconds: 0,
      clientSessionId: '',
    });
  });

  it('defaults coverKind to grounding when value is not a known CoverKind', () => {
    expect(
      migrateNowPlaying({ lessonId: 'L1', title: 'T', meta: 'M', coverKind: 'futureKind' }),
    ).toEqual({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'grounding',
      totalSeconds: 0,
      clientSessionId: '',
    });
  });

  it('returns snapshot with all fields present', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'Test',
      meta: 'Author · Theme',
      coverKind: 'grounding',
      totalSeconds: 300,
      clientSessionId: 'sess-123',
    });
    expect(result).toEqual({
      lessonId: 'L1',
      title: 'Test',
      meta: 'Author · Theme',
      coverKind: 'grounding',
      totalSeconds: 300,
      clientSessionId: 'sess-123',
    });
  });

  it('backfills clientSessionId to empty string when missing', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'grounding',
      totalSeconds: 300,
    });
    expect(result?.clientSessionId).toBe('');
  });

  it('preserves a provided clientSessionId', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'grounding',
      totalSeconds: 300,
      clientSessionId: 'sess-abc',
    });
    expect(result?.clientSessionId).toBe('sess-abc');
  });

  it('backfills clientSessionId to empty string when it is not a string', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'grounding',
      totalSeconds: 300,
      clientSessionId: 42 as unknown as string,
    });
    expect(result?.clientSessionId).toBe('');
  });

  it('defaults totalSeconds to 0 when missing', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'hero',
    });
    expect(result?.totalSeconds).toBe(0);
  });

  it('defaults totalSeconds to 0 when NaN', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'hero',
      totalSeconds: Number.NaN,
    });
    expect(result?.totalSeconds).toBe(0);
  });

  it('accepts string totalSeconds as 0 (typeof number guard)', () => {
    const result = migrateNowPlaying({
      lessonId: 'L1',
      title: 'T',
      meta: 'M',
      coverKind: 'hero',
      totalSeconds: '300' as unknown as number,
    });
    expect(result?.totalSeconds).toBe(0);
  });
});

// ── migrateLastProgressByLesson ────────────────────────────────────────

describe('migrateLastProgressByLesson', () => {
  it('returns empty object for null', () => {
    expect(migrateLastProgressByLesson(null)).toEqual({});
  });

  it('returns empty object for undefined', () => {
    expect(migrateLastProgressByLesson(undefined)).toEqual({});
  });

  it('returns empty object for non-object', () => {
    expect(migrateLastProgressByLesson(42)).toEqual({});
  });

  it('returns empty object for empty object', () => {
    expect(migrateLastProgressByLesson({})).toEqual({});
  });

  it('filters out zero values', () => {
    expect(migrateLastProgressByLesson({ 'lesson-1': 0 })).toEqual({});
  });

  it('filters out NaN values', () => {
    expect(migrateLastProgressByLesson({ 'lesson-1': Number.NaN })).toEqual({});
  });

  it('filters out negative values', () => {
    expect(migrateLastProgressByLesson({ 'lesson-1': -0.1 })).toEqual({});
  });

  it('keeps positive values clamped to 0..1', () => {
    const result = migrateLastProgressByLesson({ 'lesson-1': 0.5, 'lesson-2': 0.75 });
    expect(result).toEqual({ 'lesson-1': 0.5, 'lesson-2': 0.75 });
  });

  it('clamps values > 1 to 1', () => {
    const result = migrateLastProgressByLesson({ 'lesson-1': 1.5 });
    expect(result).toEqual({ 'lesson-1': 1 });
  });

  it('skips empty string keys', () => {
    const result = migrateLastProgressByLesson({ '': 0.5 });
    expect(result).toEqual({});
  });

  it('skips non-string keys (via Object.entries)', () => {
    // Object.entries always uses string keys, but test the filter guard
    const result = migrateLastProgressByLesson({ 'valid': 0.5 });
    expect(result).toEqual({ valid: 0.5 });
  });

  it('filters out non-number values via clampProgress', () => {
    const result = migrateLastProgressByLesson({ 'lesson-1': '0.5' as unknown as number });
    expect(result).toEqual({});
  });
});

// ── migratePlaybackState ───────────────────────────────────────────────

describe('migratePlaybackState', () => {
  it('returns empty object for null', () => {
    expect(migratePlaybackState(null)).toEqual({});
  });

  it('returns empty object for undefined', () => {
    expect(migratePlaybackState(undefined)).toEqual({});
  });

  it('returns empty object for non-object', () => {
    expect(migratePlaybackState('bad')).toEqual({});
  });

  it('returns empty object for empty object (no snapshot)', () => {
    const result = migratePlaybackState({});
    expect(result.nowPlaying).toBeNull();
    expect(result.lastProgress).toBe(0);
    expect(result.lastProgressByLesson).toEqual({});
  });

  it('migrates valid snapshot with progress', () => {
    const result = migratePlaybackState({
      nowPlaying: {
        lessonId: 'L1',
        title: 'Test',
        meta: 'Author',
        coverKind: 'hero',
        totalSeconds: 300,
      },
      lastProgress: 0.5,
      lastProgressByLesson: { 'L1': 0.3, 'L2': 0.7 },
    });
    expect(result.nowPlaying?.lessonId).toBe('L1');
    expect(result.lastProgress).toBe(0.5);
    expect(result.lastProgressByLesson).toEqual({ 'L1': 0.3, 'L2': 0.7 });
  });

  it('v3→v4 migration: promotes lastProgress into per-lesson map', () => {
    const result = migratePlaybackState({
      nowPlaying: {
        lessonId: 'L1',
        title: 'Test',
        meta: 'Author',
        coverKind: 'hero',
      },
      lastProgress: 0.6,
      lastProgressByLesson: {},
    });
    expect(result.lastProgressByLesson).toEqual({ 'L1': 0.6 });
  });

  it('v3→v4: does not overwrite existing per-lesson entry', () => {
    const result = migratePlaybackState({
      nowPlaying: {
        lessonId: 'L1',
        title: 'Test',
        meta: 'Author',
        coverKind: 'hero',
      },
      lastProgress: 0.6,
      lastProgressByLesson: { 'L1': 0.4 },
    });
    // Existing entry at 0.4 wins — lastProgress promotion only fires when key missing
    expect(result.lastProgressByLesson).toEqual({ 'L1': 0.4 });
  });

  it('v3→v4: no promotion when lastProgress is 0', () => {
    const result = migratePlaybackState({
      nowPlaying: {
        lessonId: 'L1',
        title: 'Test',
        meta: 'Author',
        coverKind: 'hero',
      },
      lastProgress: 0,
      lastProgressByLesson: {},
    });
    expect(result.lastProgressByLesson).toEqual({});
  });

  it('v3→v4: no promotion when nowPlaying is null', () => {
    const result = migratePlaybackState({
      nowPlaying: null,
      lastProgress: 0.6,
      lastProgressByLesson: {},
    });
    expect(result.lastProgressByLesson).toEqual({});
  });

  it('clamps invalid lastProgress', () => {
    const result = migratePlaybackState({
      nowPlaying: { lessonId: 'L1', title: 'T', meta: 'M', coverKind: 'hero' },
      lastProgress: Number.NaN,
      lastProgressByLesson: {},
    });
    expect(result.lastProgress).toBe(0);
  });

  it('filters invalid lastProgressByLesson entries', () => {
    const result = migratePlaybackState({
      nowPlaying: null,
      lastProgress: 0,
      lastProgressByLesson: { 'bad': Number.NaN, 'zero': 0, 'good': 0.5 },
    });
    expect(result.lastProgressByLesson).toEqual({ good: 0.5 });
  });
});

// ── Store module-level invariants ───────────────────────────────────────

describe('store module exports', () => {
  it('exports formatClock as a function', () => {
    expect(typeof formatClock).toBe('function');
  });

  it('exports remainingLabel as a function', () => {
    expect(typeof remainingLabel).toBe('function');
  });

  it('exports clampProgress as a function', () => {
    expect(typeof clampProgress).toBe('function');
  });

  it('exports migrateNowPlaying as a function', () => {
    expect(typeof migrateNowPlaying).toBe('function');
  });

  it('exports migrateLastProgressByLesson as a function', () => {
    expect(typeof migrateLastProgressByLesson).toBe('function');
  });

  it('exports migratePlaybackState as a function', () => {
    expect(typeof migratePlaybackState).toBe('function');
  });

  it('formatClock and remainingLabel are distinct', () => {
    expect(formatClock).not.toBe(remainingLabel);
  });
});
