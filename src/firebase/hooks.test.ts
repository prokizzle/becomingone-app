
import type { Async } from './asyncResult';
import type { CourseDetail } from './useCourseDetail';
import type { MeditationDetail } from './useMeditationDetail';

describe('Async<T> type (compile-time + runtime pattern)', () => {
  it('loading state has correct shape', () => {
    const state: Async<readonly string[]> = { status: 'loading' };
    expect(state.status).toBe('loading');
    expect(state.data).toBeUndefined();
    expect(state.error).toBeUndefined();
  });

  it('ready state has correct shape', () => {
    const state: Async<readonly string[]> = { status: 'ready', data: ['a', 'b'] };
    expect(state.status).toBe('ready');
    expect(state.data).toEqual(['a', 'b']);
    expect(state.error).toBeUndefined();
  });

  it('error state has correct shape', () => {
    const err = new Error('not found');
    const state: Async<readonly string[]> = { status: 'error', error: err };
    expect(state.status).toBe('error');
    expect(state.data).toBeUndefined();
    expect(state.error).toBe(err);
  });

  it('ready state with empty array is valid', () => {
    const state: Async<readonly string[]> = { status: 'ready', data: [] };
    expect(state.status).toBe('ready');
    expect(state.data).toEqual([]);
  });

  it('discriminated union narrows correctly via status check', () => {
    const result: Async<number> = { status: 'ready', data: 42 };

    // Simulating what callers do — match on status
    if (result.status === 'ready') {
      // TypeScript narrows: data is number
      const doubled: number = result.data * 2;
      expect(doubled).toBe(84);
    }
  });
});

describe('CourseDetail type', () => {
  it('has course and meditations', () => {
    const detail: CourseDetail = {
      course: {
        id: 'c1',
        title: 'Foundations',
        meditationIds: ['m1', 'm2'],
      },
      meditations: [
        { id: 'm1', title: 'Intro', theme: 'grounding', hasChunks: true, duration: 120 },
        { id: 'm2', title: 'Body Scan', theme: 'selfEnergy', hasChunks: true, duration: 180 },
      ],
    };
    expect(detail.course.meditationIds).toHaveLength(2);
    expect(detail.meditations).toHaveLength(2);
  });

  it('meditations may be fewer than meditationIds (missing entries omitted)', () => {
    const detail: CourseDetail = {
      course: {
        id: 'c2',
        title: 'Advanced',
        meditationIds: ['m1', 'm2', 'm3'],
      },
      meditations: [
        { id: 'm1', title: 'Deepening', theme: 'partsWork', hasChunks: true, duration: 300 },
      ],
    };
    // meditationIds has 3, but only 1 meditation resolved — valid state
    expect(detail.course.meditationIds).toHaveLength(3);
    expect(detail.meditations).toHaveLength(1);
  });
});

describe('MeditationDetail type', () => {
  it('has meditation and chunks', () => {
    const detail: MeditationDetail = {
      meditation: {
        id: 'm1',
        title: 'Meeting a Protector',
        theme: 'partsWork',
        hasChunks: true,
        duration: 240,
      },
      chunks: [
        {
          id: 'ch1',
          meditationId: 'm1',
          order: 0,
          function: 'intro',
          text: 'Welcome...',
          audioUrl: 'gs://bucket/intro.m4a',
          duration: 30,
        },
      ],
    };
    expect(detail.meditation.hasChunks).toBe(true);
    expect(detail.chunks).toHaveLength(1);
    expect(detail.chunks[0].function).toBe('intro');
  });

  it('non-chunked meditation resolves with empty chunks', () => {
    const detail: MeditationDetail = {
      meditation: {
        id: 'm2',
        title: 'Single Track',
        theme: 'grounding',
        hasChunks: false,
        duration: 600,
        audioUrl: 'gs://bucket/single.m4a',
      },
      chunks: [],
    };
    expect(detail.meditation.hasChunks).toBe(false);
    expect(detail.meditation.audioUrl).toBeDefined();
    expect(detail.chunks).toEqual([]);
  });
});

describe('firestore module exports (type-level smoke)', () => {
  it('ChunkFunction type accepts valid values', () => {
    const funcs: ('intro' | 'body' | 'rescue' | 'closing')[] = [
      'intro', 'body', 'rescue', 'closing',
    ];
    expect(funcs).toHaveLength(4);
  });
});
