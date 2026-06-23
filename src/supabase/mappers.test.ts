import {
  rowToMeditation, rowToChunk, rowToCourse,
  type MeditationRow, type ChunkRow, type CourseRow,
} from './mappers';
import { publishedMillis } from '../firebase/nextLesson/publishedMillis';

describe('rowToMeditation', () => {
  const base: MeditationRow = {
    id: 'm1', title: 'Calm', theme: 'rest', has_chunks: true, duration: 600,
    audio_url: 'a.mp3', cover_asset: 'c.png', mantra: 'be', author: 'BO',
    ambient_url: 'r.mp3', ambient_label: 'Rain',
  };
  it('maps snake_case to the Meditation model', () => {
    expect(rowToMeditation(base)).toEqual({
      id: 'm1', title: 'Calm', theme: 'rest', hasChunks: true, duration: 600,
      audioUrl: 'a.mp3', coverAsset: 'c.png', mantra: 'be', author: 'BO',
      ambientUrl: 'r.mp3', ambientLabel: 'Rain',
    });
  });
  it('defaults nullable content fields and theme/duration', () => {
    const m = rowToMeditation({
      ...base, theme: null, duration: null, audio_url: null, cover_asset: null,
      mantra: null, author: null, ambient_url: null, ambient_label: null, has_chunks: false,
    });
    expect(m.theme).toBe('');
    expect(m.duration).toBe(0);
    expect(m.hasChunks).toBe(false);
    expect(m.audioUrl).toBeUndefined();
    expect(m.ambientLabel).toBeUndefined();
  });
});

describe('rowToChunk', () => {
  it('maps order_index -> order and keeps function/duration', () => {
    const r: ChunkRow = { id: 'c1', meditation_id: 'm1', order_index: 2, function: 'body', text: 't', audio_url: 'a.mp3', duration: 30 };
    expect(rowToChunk(r)).toEqual({ id: 'c1', meditationId: 'm1', order: 2, function: 'body', text: 't', audioUrl: 'a.mp3', duration: 30 });
  });
  it('keeps a null meditation_id (standalone rescue) and defaults text', () => {
    const r: ChunkRow = { id: 'c2', meditation_id: null, order_index: 0, function: 'rescue', text: null, audio_url: 'a.mp3', duration: 30 };
    const c = rowToChunk(r);
    expect(c.meditationId).toBeNull();
    expect(c.text).toBe('');
  });
});

describe('rowToCourse', () => {
  const base: CourseRow = {
    id: 'co1', title: 'Course', meditation_ids: ['m1', 'm2'], description: 'd',
    cover_asset: 'c.png', sort_order: 1, published_at: '2026-01-01T00:00:00.000Z',
  };
  it('maps sort_order -> order and published_at -> a .toDate()-capable value', () => {
    const c = rowToCourse(base);
    expect(c.meditationIds).toEqual(['m1', 'm2']);
    expect(c.order).toBe(1);
    expect(c.publishedAt?.toDate()).toEqual(new Date('2026-01-01T00:00:00.000Z'));
  });
  it('publishedAt flows through publishedMillis (the real consumer)', () => {
    expect(publishedMillis(rowToCourse(base))).toBe(Date.parse('2026-01-01T00:00:00.000Z'));
  });
  it('a null published_at sorts to the end via publishedMillis', () => {
    expect(publishedMillis(rowToCourse({ ...base, published_at: null }))).toBe(Number.MAX_SAFE_INTEGER);
  });
  it('an unparseable published_at is dropped (no NaN) and sorts to the end', () => {
    const c = rowToCourse({ ...base, published_at: 'not-a-real-date' });
    expect(c.publishedAt).toBeUndefined();
    expect(publishedMillis(c)).toBe(Number.MAX_SAFE_INTEGER);
  });
  it('defaults nullable fields and omits publishedAt when null', () => {
    const c = rowToCourse({ ...base, description: null, cover_asset: null, sort_order: null, published_at: null });
    expect(c.description).toBeUndefined();
    expect(c.order).toBeUndefined();
    expect(c.publishedAt).toBeUndefined();
  });
});
