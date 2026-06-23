// Fetches a meditation + its chunks.

import { useEffect, useState } from 'react';
import { ensureAnonymousAuth } from './auth';
import {
  getChunksForMeditation,
  getMeditation,
  type Chunk,
  type Meditation,
} from './firestore';
import { failed, loading, ready, type Async } from './asyncResult';
import { USE_SUPABASE } from '../supabase/config';
import { getMeditation as sbGetMeditation, getChunksForMeditation as sbGetChunks } from '../supabase/content';

export interface MeditationDetail {
  meditation: Meditation;
  chunks: readonly Chunk[];
}

/**
 * Fetches a meditation by id along with its chunks. Chunks come from
 * the existing `getChunksForMeditation` helper which queries on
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
        if (USE_SUPABASE) {
          const [meditation, chunks] = await Promise.all([
            sbGetMeditation(meditationId),
            sbGetChunks(meditationId),
          ]);
          if (cancelled) return;
          if (!meditation) {
            setResult(failed(new Error(`Meditation not found: ${meditationId}`)));
            return;
          }
          setResult(ready({ meditation, chunks }));
          return;
        }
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
