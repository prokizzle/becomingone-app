// Picks the next lessonId the user hasn't reflected on yet.
//
// Walks courses in library order so the Home CTA always points at the
// next playable lesson without leaking into a locked course.
//
// Reflections are read via onSnapshot so the answer stays live — after
// the user finishes a lesson and writes a reflection, this hook
// re-emits with the next unplayed id without a tab remount. The course
// catalog is fetched once on mount (it doesn't change at runtime).

import { useEffect, useState } from 'react';
import firestore from '@react-native-firebase/firestore';
import { ensureAnonymousAuth } from './auth';
import { coursesCollection, type Course } from './firestore';
import { courseFromDoc } from './courseFromDoc';
import { pickNextUnplayedLessonId } from './nextLesson';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { listCourses } from '../supabase/content';
import { subscribePlayedLessons } from '../supabase/reflections';

export function useNextUnplayedMeditation(): Async<string | undefined> {
  const [result, setResult] = useState<Async<string | undefined>>(loading);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;
    let courses: readonly Course[] = [];

    (async () => {
      try {
        if (USE_SUPABASE) {
          const supaCourses = await listCourses();
          if (cancelled) return;
          courses = supaCourses;
          const unsub = await subscribePlayedLessons((played) => {
            if (!cancelled) setResult(ready(pickNextUnplayedLessonId(courses, played)));
          });
          if (cancelled) { unsub(); return; }
          unsubscribe = unsub;
          return;
        }
        const user = await ensureAnonymousAuth();
        if (cancelled) return;
        const coursesSnap = await coursesCollection().get();
        if (cancelled) return;
        courses = coursesSnap.docs
          .map(courseFromDoc)
          .filter((course): course is Course => course != null);

        const query = firestore()
          .collection('users')
          .doc(user.uid)
          .collection('reflections');
        unsubscribe = query.onSnapshot(
          (snap) => {
            if (cancelled) return;
            const played = new Set<string>();
            for (const doc of snap.docs) {
              const lessonId = (doc.data() as { lessonId?: string }).lessonId;
              if (typeof lessonId === 'string' && lessonId.length > 0) played.add(lessonId);
            }
            setResult(ready(pickNextUnplayedLessonId(courses, played)));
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
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return result;
}
