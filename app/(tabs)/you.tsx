import { useMemo } from 'react';
import { You, type Reflection } from '../../src/screens/You';
import { useRecentReflections } from '../../src/firebase';
import type { ReflectionRecord } from '../../src/firebase';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function recordToDisplay(record: ReflectionRecord): Reflection {
  const date = record.createdAt?.toDate?.() ?? new Date();
  // Records read from Firestore may legitimately lack `body` or `moods`
  // (older docs, pre-schema entries, partial writes). Guard with
  // nullish-coalescing before touching `.trim()` / `.length` so the
  // route can't crash on malformed records.
  const safeBody = (record.body ?? '').trim();
  const safeMoods = record.moods ?? [];
  const body =
    safeBody.length > 0
      ? safeBody
      : safeMoods.length > 0
        ? safeMoods.join(', ')
        : '—';
  return {
    id: record.id,
    weekday: WEEKDAY_SHORT[date.getDay()],
    body,
  };
}

export default function YouRoute() {
  const reflectionsResult = useRecentReflections(5);

  const reflections = useMemo<ReadonlyArray<Reflection> | undefined>(() => {
    if (reflectionsResult.status !== 'ready') return undefined;
    return reflectionsResult.data.map(recordToDisplay);
  }, [reflectionsResult]);

  // Settings + add land with auth + content history later.
  return <You recentReflections={reflections} />;
}
