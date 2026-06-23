import { mergeRecentReflections } from './reflections';
import type { ReflectionRecord } from '../firebase/reflections';

// Build a ReflectionRecord fixture with a Firestore-Timestamp-compatible
// createdAt shim — mergeRecentReflections orders newest-first via .toMillis().
function rec(id: string, ms: number, body = `body-${id}`): ReflectionRecord {
  return {
    id,
    lessonId: `lesson-${id}`,
    body,
    moods: [],
    createdAt: {
      toMillis: () => ms,
      seconds: 0,
      toDate: () => new Date(ms),
    } as ReflectionRecord['createdAt'],
  };
}

describe('mergeRecentReflections', () => {
  it('dedups by id with incoming winning the collision', () => {
    const existing = [rec('a', 100, 'old')];
    const incoming = [rec('a', 100, 'new')];
    const merged = mergeRecentReflections(existing, incoming, 10);
    expect(merged).toHaveLength(1);
    expect(merged[0].body).toBe('new');
  });

  it('orders newest-first by createdAt.toMillis()', () => {
    const merged = mergeRecentReflections(
      [rec('a', 100), rec('c', 300)],
      [rec('b', 200)],
      10,
    );
    expect(merged.map((r) => r.id)).toEqual(['c', 'b', 'a']);
  });

  it('slices to the limit, keeping the newest', () => {
    const merged = mergeRecentReflections(
      [rec('a', 100), rec('b', 200)],
      [rec('c', 300), rec('d', 400)],
      2,
    );
    expect(merged.map((r) => r.id)).toEqual(['d', 'c']);
  });

  it('is idempotent — merging the same row twice yields one entry', () => {
    const once = mergeRecentReflections([], [rec('a', 100)], 10);
    const twice = mergeRecentReflections(once, [rec('a', 100)], 10);
    expect(twice).toHaveLength(1);
    expect(twice[0].id).toBe('a');
  });

  it('is order-independent (seed-then-realtime equals realtime-then-seed)', () => {
    const seed = [rec('a', 100), rec('b', 200)];
    const realtime = [rec('c', 300)];
    const seedFirst = mergeRecentReflections(
      mergeRecentReflections([], seed, 10),
      realtime,
      10,
    );
    const realtimeFirst = mergeRecentReflections(
      mergeRecentReflections([], realtime, 10),
      seed,
      10,
    );
    expect(seedFirst.map((r) => r.id)).toEqual(realtimeFirst.map((r) => r.id));
  });
});
