// Real-time set of lessonIds the current user has reflected on.
//
// Drives course completion + lock state + MiniPlayer visibility +
// Today/Continue card visibility across the app. Implemented as an
// onSnapshot subscription so the moment a reflection write lands every
// surface re-renders without a tab remount.

import { useEffect, useState } from 'react';
import firestore from '@react-native-firebase/firestore';
import { ensureAnonymousAuth } from './auth';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { subscribePlayedLessons } from '../supabase/reflections';

export function usePlayedLessonIds(): Async<ReadonlySet<string>> {
  const [result, setResult] = useState<Async<ReadonlySet<string>>>(loading);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    (async () => {
      try {
        if (USE_SUPABASE) {
          const unsub = await subscribePlayedLessons((played) => {
            if (!cancelled) setResult(ready(played));
          });
          // If the effect was cancelled while subscribePlayedLessons was
          // resolving, the cleanup already ran and saw a null unsubscribe.
          // Tear down the subscription we just created.
          if (cancelled) { unsub(); return; }
          unsubscribe = unsub;
          return;
        }
        const user = await ensureAnonymousAuth();
        if (cancelled) return;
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
            setResult(ready(played));
          },
          (err) => {
            if (!cancelled) setResult(failed(err));
          },
        );
        // If the effect was cancelled while ensureAnonymousAuth was
        // resolving, the cleanup function already ran and saw a null
        // unsubscribe. Tear down the listener we just created.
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
