// Fetches every meditation in the catalog.
//
// One-shot — screens that need a lookup table across both course
// lessons and standalone singles read this once at mount.

import { useEffect, useState } from 'react';
import { ensureAnonymousAuth } from './auth';
import { meditationsCollection, type Meditation } from './firestore';
import { failed, loading, ready, type Async } from './asyncResult';

export function useMeditations(): Async<readonly Meditation[]> {
  const [result, setResult] = useState<Async<readonly Meditation[]>>(loading);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await ensureAnonymousAuth();
        const snap = await meditationsCollection().get();
        if (cancelled) return;
        const meditations = snap.docs.map((doc) => ({
          ...(doc.data() as Meditation),
          id: doc.id,
        }));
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
