// Versioned migration for the per-lesson resume map.
// Drops empty keys and clamps all values to [0, 1].
// Entries that clamp to 0 are dropped so the persisted slot doesn't
// grow indefinitely with stale data.

import { clampProgress } from './clampProgress';

export function migrateLastProgressByLesson(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof k !== 'string' || k.length === 0) continue;
    const clamped = clampProgress(v);
    if (clamped > 0) out[k] = clamped;
  }
  return out;
}
