// Pure mappers: Supabase (snake_case) content rows → the app's existing models.
// Kept network-free so they're unit-tested to full coverage. Shapes match
// src/firebase/firestore.ts exactly so downstream call sites are untouched.
import type { Meditation, Chunk, Course, ChunkFunction } from '../firebase/firestore';

export interface MeditationRow {
  id: string;
  title: string;
  theme: string | null;
  has_chunks: boolean;
  duration: number | null;
  audio_url: string | null;
  cover_asset: string | null;
  mantra: string | null;
  author: string | null;
  ambient_url: string | null;
  ambient_label: string | null;
}

export interface ChunkRow {
  id: string;
  meditation_id: string | null;
  order_index: number;
  function: string;
  text: string | null;
  audio_url: string;
  duration: number;
}

export interface CourseRow {
  id: string;
  title: string;
  meditation_ids: string[];
  description: string | null;
  cover_asset: string | null;
  sort_order: number | null;
  published_at: string | null;
}

/** Firestore-Timestamp-compatible shim. The codebase reads these values three
 *  ways: course sorting via `publishedMillis` uses `.toMillis()` / `.seconds`
 *  (src/firebase/nextLesson/publishedMillis.ts), and the journal feed uses
 *  `.toDate()` (app/(tabs)/you.tsx). Provide all three so every consumer works. */
export interface TimestampLike {
  toMillis(): number;
  seconds: number;
  toDate(): Date;
}
export function timestampLike(iso: string | null): TimestampLike | undefined {
  if (!iso) return undefined;
  const ms = Date.parse(iso);
  // Guard against an unparseable timestamp: a NaN would poison publishedMillis
  // and reflection sorting. Treat invalid as "no timestamp" (sorts to the end).
  if (Number.isNaN(ms)) return undefined;
  const date = new Date(ms);
  return { toMillis: () => ms, seconds: Math.floor(ms / 1000), toDate: () => new Date(date) };
}

export function rowToMeditation(r: MeditationRow): Meditation {
  return {
    id: r.id,
    title: r.title,
    theme: r.theme ?? '',
    hasChunks: r.has_chunks,
    duration: r.duration ?? 0,
    audioUrl: r.audio_url ?? undefined,
    coverAsset: r.cover_asset ?? undefined,
    mantra: r.mantra ?? undefined,
    author: r.author ?? undefined,
    ambientUrl: r.ambient_url ?? undefined,
    ambientLabel: r.ambient_label ?? undefined,
  };
}

export function rowToChunk(r: ChunkRow): Chunk {
  return {
    id: r.id,
    meditationId: r.meditation_id,
    order: r.order_index,
    // The DB CHECK (function in ('intro','body','rescue','closing')) constrains
    // this at the source, so the cast to the union is safe.
    function: r.function as ChunkFunction,
    text: r.text ?? '',
    audioUrl: r.audio_url,
    duration: r.duration,
  };
}

export function rowToCourse(r: CourseRow): Course {
  return {
    id: r.id,
    title: r.title,
    meditationIds: r.meditation_ids,
    description: r.description ?? undefined,
    coverAsset: r.cover_asset ?? undefined,
    order: r.sort_order ?? undefined,
    publishedAt: timestampLike(r.published_at) as Course['publishedAt'],
  };
}
