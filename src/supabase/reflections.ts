import { supabase, ensureSupabaseAuth } from './config';
import { timestampLike } from './mappers';
import type { ReflectionRecord } from '../firebase/reflections';

interface SaveReflectionInput { lessonId: string; body: string; moods: readonly string[]; }
interface RecordSessionInput { lessonId: string; durationSeconds: number; clientSessionId: string; completed?: boolean; }
interface ReflectionRow { id: string; lesson_id: string; body: string; moods: string[]; created_at: string | null; }

/** Insert a reflection. user_id is defaulted server-side to auth.uid(). */
export async function saveReflection(input: SaveReflectionInput): Promise<string> {
  await ensureSupabaseAuth();
  const { data, error } = await supabase
    .from('reflections')
    .insert({ lesson_id: input.lessonId, body: input.body, moods: [...input.moods] })
    .select('id')
    .single();
  if (error) throw error;
  return data.id as string;
}

/** Idempotent session record — re-fired finish callbacks collapse on the unique key. */
export async function recordSession(input: RecordSessionInput): Promise<void> {
  await ensureSupabaseAuth();
  const { error } = await supabase
    .from('meditation_sessions')
    .upsert(
      {
        lesson_id: input.lessonId,
        duration_seconds: input.durationSeconds,
        completed: input.completed ?? true,
        client_session_id: input.clientSessionId,
      },
      { onConflict: 'user_id,client_session_id', ignoreDuplicates: true },
    );
  if (error) throw error;
}

function rowToReflectionRecord(r: ReflectionRow): ReflectionRecord {
  return {
    id: r.id,
    lessonId: r.lesson_id,
    body: r.body,
    moods: r.moods,
    // Reuse the shared shim (provides toDate/toMillis/seconds) — you.tsx reads .toDate().
    createdAt: timestampLike(r.created_at) as ReflectionRecord['createdAt'],
  };
}

/** Merge reflection records newest-first, dedup by id, cap at `limit`. Order-
 *  independent so the realtime handler and seed SELECT can run in any order
 *  without dropping or duplicating rows. `incoming` wins on id collision. */
export function mergeRecentReflections(
  existing: readonly ReflectionRecord[],
  incoming: readonly ReflectionRecord[],
  limit: number,
): ReflectionRecord[] {
  const byId = new Map<string, ReflectionRecord>();
  for (const r of existing) byId.set(r.id, r);
  for (const r of incoming) byId.set(r.id, r);
  return [...byId.values()].sort((a, b) => millisOf(b) - millisOf(a)).slice(0, limit);
}
function millisOf(r: ReflectionRecord): number {
  const c = r.createdAt as { toMillis?: () => number } | undefined;
  return typeof c?.toMillis === 'function' ? c.toMillis() : 0;
}

/**
 * Live set of lessonIds the user reflected on. Subscribes FIRST, then seeds
 * with a one-shot select, so an INSERT landing in the seed window is not lost
 * (Firestore onSnapshot delivers the full set on subscribe; postgres_changes
 * delivers deltas). RLS limits realtime to the user's rows.
 */
export async function subscribePlayedLessons(
  onChange: (lessonIds: ReadonlySet<string>) => void,
): Promise<() => void> {
  await ensureSupabaseAuth();
  const played = new Set<string>();
  // Subscribe FIRST so no INSERT is lost in the seed window.
  const channel = supabase
    .channel('reflections:played')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reflections' }, (payload) => {
      const lessonId = (payload.new as { lesson_id?: string }).lesson_id;
      if (lessonId) { played.add(lessonId); onChange(new Set(played)); }
    })
    .subscribe();
  const { data, error } = await supabase.from('reflections').select('lesson_id');
  if (error) { void supabase.removeChannel(channel); throw error; }
  for (const row of data as { lesson_id: string }[]) played.add(row.lesson_id);
  onChange(new Set(played));
  return () => { void supabase.removeChannel(channel); };
}

/**
 * Live newest-first reflection feed. Subscribes FIRST with a dedup-merge
 * handler, then seeds via the same merge — so a row in both the seed and a
 * realtime INSERT collapses to one entry regardless of which arrives first.
 */
export async function subscribeRecentReflections(
  limit: number,
  onChange: (records: readonly ReflectionRecord[]) => void,
): Promise<() => void> {
  await ensureSupabaseAuth();
  let records: ReflectionRecord[] = [];
  const channel = supabase
    .channel('reflections:recent')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reflections' }, (payload) => {
      records = mergeRecentReflections(records, [rowToReflectionRecord(payload.new as ReflectionRow)], limit);
      onChange(records);
    })
    .subscribe();
  const { data, error } = await supabase
    .from('reflections').select('id,lesson_id,body,moods,created_at')
    .order('created_at', { ascending: false }).limit(limit);
  if (error) { void supabase.removeChannel(channel); throw error; }
  records = mergeRecentReflections(records, (data as ReflectionRow[]).map(rowToReflectionRecord), limit);
  onChange(records);
  return () => { void supabase.removeChannel(channel); };
}
