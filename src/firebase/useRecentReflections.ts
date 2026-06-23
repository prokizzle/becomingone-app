// Live feed of the current user's most recent reflections.

import { useEffect, useState } from 'react';
import firestore from '@react-native-firebase/firestore';
import { ensureAnonymousAuth } from './auth';
import type { ReflectionRecord } from './reflections';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { subscribeRecentReflections } from '../supabase/reflections';

/**
 * Subscribes to the current user's most recent reflections, ordered
 * newest-first. Real-time so the journal feed updates the instant a
 * reflection lands — matches the in-app journal feel.
 */
export function useRecentReflections(limit = 5): Async<readonly ReflectionRecord[]> {
  const [result, setResult] = useState<Async<readonly ReflectionRecord[]>>(loading);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    (async () => {
      try {
        if (USE_SUPABASE) {
          const unsub = await subscribeRecentReflections(limit, (records) => {
            if (!cancelled) setResult(ready(records));
          });
          // Cancelled while resolving → cleanup already saw a null
          // unsubscribe; tear down the subscription we just created.
          if (cancelled) { unsub(); return; }
          unsubscribe = unsub;
          return;
        }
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
