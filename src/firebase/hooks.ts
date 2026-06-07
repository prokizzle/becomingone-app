// React hooks over the Firestore catalog reads.
//
// Each hook awaits the anonymous-auth bootstrap before issuing the read,
// then returns a tri-state result: { status: 'loading' | 'ready' | 'error',
// data?, error? }. Callers can render skeletons / empty states / fallback
// to static data based on `status`.

import { useEffect, useState } from 'react';
import firestore from '@react-native-firebase/firestore';
import { ensureAnonymousAuth } from './auth';
import {
  coursesCollection,
  getChunksForMeditation,
  getCourse,
  getMeditation,
  meditationsCollection,
  type Chunk,
  type Course,
  type Meditation,
} from './firestore';
import type { ReflectionRecord } from './reflections';

export type Async<T> =
  | { status: 'loading'; data?: undefined; error?: undefined }
  | { status: 'ready'; data: T; error?: undefined }
  | { status: 'error'; data?: undefined; error: Error };

function loading<T>(): Async<T> {
  return { status: 'loading' };
}

function ready<T>(data: T): Async<T> {
  return { status: 'ready', data };
}

function failed<T>(error: unknown): Async<T> {
  return { status: 'error', error: error instanceof Error ? error : new Error(String(error)) };
}

function courseFromDoc(doc: { id: string; data: () => Partial<Course> }): Course | null {
  const data = doc.data();
  if (!Array.isArray(data.meditationIds)) return null;
  return {
    ...(data as Course),
    id: doc.id,
    title: typeof data.title === 'string' ? data.title : doc.id,
    meditationIds: data.meditationIds.filter((id): id is string => typeof id === 'string'),
  };
}

function documentExists(snapshot: { exists: boolean | (() => boolean) }): boolean {
  return typeof snapshot.exists === 'function' ? snapshot.exists() : snapshot.exists;
}

/**
 * Fetches all courses from the catalog. One-shot read, no realtime
 * subscription — the catalog rarely changes mid-session.
 */
export function useCourses(): Async<ReadonlyArray<Course>> {
  const [result, setResult] = useState<Async<ReadonlyArray<Course>>>(loading);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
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

export interface CourseDetail {
  course: Course;
  // Ordered to match `course.meditationIds`. Missing entries are
  // omitted (they signal a content-layer gap, not a runtime error).
  meditations: ReadonlyArray<Meditation>;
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

export interface MeditationDetail {
  meditation: Meditation;
  chunks: ReadonlyArray<Chunk>;
}

/**
 * Fetches a meditation by id along with its chunks. Chunks are fetched
 * via the existing `getChunksForMeditation` helper which queries on
 * `meditationId == <id>`. Non-chunked meditations (`hasChunks === false`)
 * resolve with an empty chunk array; the caller is responsible for
 * falling back to `meditation.audioUrl` in that case.
 */
export function useMeditationDetail(
  meditationId: string | null | undefined,
): Async<MeditationDetail> {
  const [result, setResult] = useState<Async<MeditationDetail>>(loading);

  useEffect(() => {
    if (!meditationId) {
      setResult(loading());
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        await ensureAnonymousAuth();
        const [meditation, chunks] = await Promise.all([
          getMeditation(meditationId),
          getChunksForMeditation(meditationId),
        ]);
        if (cancelled) return;
        if (!meditation) {
          setResult(failed(new Error(`Meditation not found: ${meditationId}`)));
          return;
        }
        setResult(ready({ meditation, chunks }));
      } catch (err) {
        if (!cancelled) setResult(failed(err));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [meditationId]);

  return result;
}

/**
 * Fetches all meditations from the catalog. One-shot read for screens
 * that need a lookup across both course lessons and standalone singles.
 */
export function useMeditations(): Async<ReadonlyArray<Meditation>> {
  const [result, setResult] = useState<Async<ReadonlyArray<Meditation>>>(loading);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await ensureAnonymousAuth();
        const snap = await meditationsCollection().get();
        if (cancelled) return;
        const meditations = snap.docs.map((doc) => ({ ...(doc.data() as Meditation), id: doc.id }));
        setResult(ready(meditations));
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

/**
 * Subscribes to the current user's most recent reflections, ordered
 * newest-first. Real-time so the feed updates the moment a new save
 * lands — matches the feel of an in-app journal.
 */
export function useRecentReflections(limit = 5): Async<ReadonlyArray<ReflectionRecord>> {
  const [result, setResult] = useState<Async<ReadonlyArray<ReflectionRecord>>>(loading);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    (async () => {
      try {
        const user = await ensureAnonymousAuth();
        if (cancelled) return;
        const query = firestore()
          .collection('users')
          .doc(user.uid)
          .collection('reflections')
          .orderBy('createdAt', 'desc')
          .limit(limit);
        unsubscribe = query.onSnapshot(
          (snap) => {
            if (cancelled) return;
            const records = snap.docs.map((doc) => ({
              ...(doc.data() as Omit<ReflectionRecord, 'id'>),
              id: doc.id,
            }));
            setResult(ready(records));
          },
          (err) => {
            if (!cancelled) setResult(failed(err));
          },
        );
        if (cancelled) {
          unsubscribe();
          unsubscribe = null;
        }
      } catch (err) {
        if (!cancelled) setResult(failed(err));
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [limit]);

  return result;
}

/**
 * Fetches "single" meditations — entries in `meditations` that don't
 * appear in any course's `meditationIds`. Filters client-side since
 * Firestore can't express set-difference queries.
 */
export function useSingleMeditations(): Async<ReadonlyArray<Meditation>> {
  const [result, setResult] = useState<Async<ReadonlyArray<Meditation>>>(loading);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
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
