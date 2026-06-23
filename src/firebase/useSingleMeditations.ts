// Standalone meditations — entries in `meditations` that don't appear
// in any course's `meditationIds`.

import { useEffect, useState } from 'react';
import { ensureAnonymousAuth } from './auth';
import {
  coursesCollection,
  meditationsCollection,
  type Meditation,
} from './firestore';
import { courseFromDoc } from './courseFromDoc';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { listCourses, listMeditations } from '../supabase/content';

/**
 * Filters client-side because Firestore can't express set-difference
 * queries.
 */
export function useSingleMeditations(): Async<readonly Meditation[]> {
  const [result, setResult] = useState<Async<readonly Meditation[]>>(loading);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (USE_SUPABASE) {
          const [courses, meditations] = await Promise.all([listCourses(), listMeditations()]);
          if (cancelled) return;
          const inCourse = new Set<string>();
          for (const c of courses) for (const id of c.meditationIds) inCourse.add(id);
          const singles = meditations.filter((m) => !inCourse.has(m.id));
          setResult(ready(singles));
          return;
        }
        await ensureAnonymousAuth();
        const [coursesSnap, meditationsSnap] = await Promise.all([
          coursesCollection().get(),
          meditationsCollection().get(),
        ]);
        if (cancelled) return;

        const inCourse = new Set<string>();
        for (const doc of coursesSnap.docs) {
          const c = courseFromDoc(doc);
          if (!c) continue;
          for (const id of c.meditationIds) inCourse.add(id);
        }

        const singles = meditationsSnap.docs
          .map((doc) => ({ ...(doc.data() as Meditation), id: doc.id }))
          .filter((m) => !inCourse.has(m.id));

        setResult(ready(singles));
      } catch (err) {
        if (!cancelled) setResult(failed(err));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return result;
}
