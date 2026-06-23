// Fetches a single course + its meditations in playable order.

import { useEffect, useState } from 'react';
import { ensureAnonymousAuth } from './auth';
import { documentExists } from './documentExists';
import {
  getCourse,
  meditationsCollection,
  type Course,
  type Meditation,
} from './firestore';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { getCourse as sbGetCourse, listMeditations } from '../supabase/content';

export interface CourseDetail {
  course: Course;
  // Ordered to match `course.meditationIds`. Missing entries are
  // omitted (they signal a content-layer gap, not a runtime error).
  meditations: readonly Meditation[];
}

/**
 * Fetches a course by id plus each meditation it contains, in order.
 * `courseId` of `null`/`undefined` keeps the hook in a permanent
 * loading state — useful when the param hasn't resolved yet.
 */
export function useCourseDetail(courseId: string | null | undefined): Async<CourseDetail> {
  const [result, setResult] = useState<Async<CourseDetail>>(loading);

  useEffect(() => {
    if (!courseId) {
      setResult(loading());
      return;
    }
    let cancelled = false;
    setResult(loading());

    (async () => {
      try {
        if (USE_SUPABASE) {
          const course = await sbGetCourse(courseId);
          if (cancelled) return;
          if (!course) { setResult(failed(new Error(`Course not found: ${courseId}`))); return; }
          const all = await listMeditations();
          if (cancelled) return;
          const byId = new Map(all.map((m) => [m.id, m]));
          const meditations = course.meditationIds
            .map((id) => byId.get(id))
            .filter((m): m is Meditation => m != null);
          setResult(ready({ course, meditations }));
          return;
        }
        await ensureAnonymousAuth();
        const course = await getCourse(courseId);
        if (cancelled) return;
        if (!course) {
          setResult(failed(new Error(`Course not found: ${courseId}`)));
          return;
        }

        const meditationSnaps = await Promise.all(
          course.meditationIds.map((id) => meditationsCollection().doc(id).get()),
        );
        if (cancelled) return;

        const meditationsById = new Map<string, Meditation>();
        for (const snap of meditationSnaps) {
          if (documentExists(snap)) {
            meditationsById.set(snap.id, { ...(snap.data() as Meditation), id: snap.id });
          }
        }
        const meditations = course.meditationIds
          .map((id) => meditationsById.get(id))
          .filter((m): m is Meditation => m != null);

        setResult(ready({ course, meditations }));
      } catch (err) {
        if (!cancelled) setResult(failed(err));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  return result;
}
