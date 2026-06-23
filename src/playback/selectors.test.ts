import {
  selectAmbientAvailable,
  selectAmbientOn,
  selectElapsedLabel,
  selectHasActiveSession,
  selectHasHydrated,
  selectIsPlaying,
  selectLastProgress,
  selectNowPlaying,
  selectPlaybackState,
  selectProgress,
  selectRemainingLabel,
  selectSessionMeta,
  selectTotalSeconds,
  makeSelectProgressForLesson,
} from './selectors';

const baseState = {
  hasHydrated: true,
  nowPlaying: {
    lessonId: 'L1',
    title: 'Test',
    meta: 'Author',
    coverKind: 'selfEnergy' as const,
    totalSeconds: 600,
    clientSessionId: 'sess-1',
  },
  playbackState: 'playing' as const,
  isPlaying: true,
  progress: 0.5,
  lastProgress: 0.4,
  lastProgressByLesson: { L1: 0.4 },
  ambientAvailable: true,
  ambientOn: false,
  setHasHydrated: () => {},
  setNowPlaying: () => {},
  clear: () => {},
};

// ── Atomic selectors ────────────────────────────────────────────────

describe('atomic selectors', () => {
  test('selectNowPlaying', () => {
    expect(selectNowPlaying(baseState)).toBe(baseState.nowPlaying);
  });
  test('selectNowPlaying → null', () => {
    expect(selectNowPlaying({ ...baseState, nowPlaying: null })).toBeNull();
  });
  test('selectHasHydrated', () => {
    expect(selectHasHydrated(baseState)).toBe(true);
  });
  test('selectPlaybackState', () => {
    expect(selectPlaybackState(baseState)).toBe('playing');
  });
  test('selectIsPlaying', () => {
    expect(selectIsPlaying(baseState)).toBe(true);
  });
  test('selectProgress', () => {
    expect(selectProgress(baseState)).toBe(0.5);
  });
  test('selectLastProgress', () => {
    expect(selectLastProgress(baseState)).toBe(0.4);
  });
  test('selectAmbientAvailable', () => {
    expect(selectAmbientAvailable(baseState)).toBe(true);
  });
  test('selectAmbientOn', () => {
    expect(selectAmbientOn(baseState)).toBe(false);
  });
});

// ── Derived selectors ───────────────────────────────────────────────

describe('selectHasActiveSession', () => {
  test('true when hydrated + nowPlaying set', () => {
    expect(selectHasActiveSession(baseState)).toBe(true);
  });
  test('false when not hydrated', () => {
    expect(selectHasActiveSession({ ...baseState, hasHydrated: false })).toBe(false);
  });
  test('false when nowPlaying is null', () => {
    expect(selectHasActiveSession({ ...baseState, nowPlaying: null })).toBe(false);
  });
  test('memoized: same result object on identical input', () => {
    const r1 = selectHasActiveSession(baseState);
    const r2 = selectHasActiveSession(baseState);
    expect(r1).toBe(r2);
  });
});

describe('selectTotalSeconds', () => {
  test('returns totalSeconds from nowPlaying', () => {
    expect(selectTotalSeconds(baseState)).toBe(600);
  });
  test('returns 0 when nowPlaying is null', () => {
    expect(selectTotalSeconds({ ...baseState, nowPlaying: null })).toBe(0);
  });
});

describe('selectRemainingLabel', () => {
  test('formats remaining time from lastProgress (0..1) + totalSeconds', () => {
    // lastProgress = 0.4, totalSeconds = 600 → 360s left → "6:00 left"
    const result = selectRemainingLabel(baseState);
    expect(result).toBe('6:00 left');
  });
  test('returns empty string when no session', () => {
    expect(selectRemainingLabel({ ...baseState, nowPlaying: null })).toBe('');
  });
  test('memoized: recomputes only when inputs change', () => {
    const r1 = selectRemainingLabel(baseState);
    const r2 = selectRemainingLabel(baseState);
    expect(r1).toBe(r2);
    // New state with different lastProgress → new result
    const r3 = selectRemainingLabel({ ...baseState, lastProgress: 0.5 });
    expect(r3).not.toBe(r1);
  });
});

describe('selectElapsedLabel', () => {
  test('formats elapsed time from live progress + totalSeconds', () => {
    // progress = 0.5, totalSeconds = 600 → 300s → "5:00"
    expect(selectElapsedLabel(baseState)).toBe('5:00');
  });
  test('returns "0:00" when no session', () => {
    expect(selectElapsedLabel({ ...baseState, nowPlaying: null })).toBe('0:00');
  });
});

describe('selectSessionMeta', () => {
  test('appends remaining label when lastProgress > 0', () => {
    // lastProgress = 0.4, totalSeconds = 600 → "Author · 6:00 left"
    expect(selectSessionMeta(baseState)).toBe('Author · 6:00 left');
  });
  test('returns plain meta when lastProgress is 0', () => {
    expect(selectSessionMeta({ ...baseState, lastProgress: 0 })).toBe('Author');
  });
  test('returns empty string when nowPlaying is null', () => {
    expect(selectSessionMeta({ ...baseState, nowPlaying: null })).toBe('');
  });
});

describe('makeSelectProgressForLesson', () => {
  test('returns stored progress for the given lesson', () => {
    const sel = makeSelectProgressForLesson('L1');
    expect(sel(baseState)).toBe(0.4);
  });
  test('returns 0 for an unknown lesson', () => {
    const sel = makeSelectProgressForLesson('L99');
    expect(sel(baseState)).toBe(0);
  });
  test('each factory call returns an independent memoized selector', () => {
    const selA = makeSelectProgressForLesson('L1');
    const selB = makeSelectProgressForLesson('L1');
    // Different instances, same result
    expect(selA(baseState)).toBe(selB(baseState));
    expect(selA).not.toBe(selB);
  });
});
