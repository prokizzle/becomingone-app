// Fetches every course in the catalog.
//
// One-shot read; the catalog rarely changes mid-session and is small
// enough that batching the cost up-front is worth the simpler
// downstream wiring.

import { useEffect, useState } from 'react';
import { ensureAnonymousAuth } from './auth';
import { coursesCollection, type Course } from './firestore';
import { courseFromDoc } from './courseFromDoc';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { listCourses } from '../supabase/content';

export function useCourses(): Async<readonly Course[]> {
  const [result, setResult] = useState<Async<readonly Course[]>>(loading);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (USE_SUPABASE) {
          const courses = await listCourses();
          if (cancelled) return;
          setResult(ready(courses));
          return;
        }
        await ensureAnonymousAuth();
        const snap = await coursesCollection().get();
        if (cancelled) return;
        const courses = snap.docs
          .map(courseFromDoc)
          .filter((course): course is Course => course != null);
        setResult(ready(courses));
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
