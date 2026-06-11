import * as Sentry from '@sentry/react-native';
import { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ChunkSpec } from '@feelingmindful/meditation-audio';
import {
  Player,
  type ChunkSegment,
  type ChunkState,
  type LessonContent,
  type PlayerAmbientController,
  type PlayerPlaybackController,
} from '../../src/screens/Player';
import { useMeditationDetail, getDownloadURL } from '../../src/firebase';
import type { Chunk, ChunkFunction, Meditation } from '../../src/firebase';
import { playbackManager } from '../../src/playback/manager';
import { playbackLog } from '../../src/playback/log';
import { usePlaybackStore } from '../../src/playback/store';
import {
  selectAmbientAvailable,
  selectAmbientOn,
  selectIsPlaying,
  selectProgress,
} from '../../src/playback/selectors';
import {
  claimReflectionNavigation,
  releaseReflectionNavigation,
} from '../../src/navigation/reflectionGuard';
import type { CoverKind } from '../../src/theme/tokens';

const THEME_TO_COVER: Record<string, CoverKind> = {
  grounding: 'grounding',
  'self-energy': 'selfEnergy',
  selfEnergy: 'selfEnergy',
  'parts-work': 'partsWork',
  partsWork: 'partsWork',
  protectors: 'protectors',
  integration: 'integration',
  softening: 'softening',
  dusk: 'dusk',
};

const THEME_TO_LABEL: Record<string, string> = {
  grounding: 'Grounding',
  'self-energy': 'Self Energy',
  selfEnergy: 'Self Energy',
  'parts-work': 'Parts Work',
  partsWork: 'Parts Work',
  protectors: 'Protectors',
  integration: 'Integration',
  softening: 'Softening',
  dusk: 'Dusk',
};

const FUNCTION_LABEL: Record<ChunkFunction, string> = {
  intro: 'Intro',
  body: 'Body',
  rescue: 'Rescue',
  closing: 'Close',
};

const DEFAULT_TARGET_DURATION_MS = 10 * 60 * 1000;

const DEFAULT_AMBIENT_PATH: string | undefined = 'ambient/rain-loop.mp3';
const DEFAULT_AMBIENT_LABEL = 'Rain';

function coverKindFor(theme: string | undefined): CoverKind {
  if (!theme) return 'grounding';
  return THEME_TO_COVER[theme] ?? 'grounding';
}

function themeLabelFor(theme: string | undefined): string {
  if (!theme) return 'Meditation';
  return THEME_TO_LABEL[theme] ?? theme.replaceAll(/[-_]/g, ' ');
}

function chunkToSegment(chunk: Chunk, state: ChunkState): ChunkSegment {
  return {
    id: chunk.id,
    label: FUNCTION_LABEL[chunk.function],
    state,
  };
}

function mapToLesson(
  meditation: Meditation,
  chunks: readonly Chunk[],
  targetDurationMs: number,
): LessonContent {
  const segments: readonly ChunkSegment[] = chunks.map((c, i) =>
    chunkToSegment(c, i === 0 ? 'current' : 'upcoming'),
  );

  return {
    id: meditation.id,
    eyebrow: 'Now Playing',
    title: meditation.title,
    author: meditation.author ?? 'BecomingOne',
    course: themeLabelFor(meditation.theme),
    coverKind: coverKindFor(meditation.theme),
    mantra: meditation.mantra ?? '',
    elapsedSeconds: 0,
    totalSeconds: Math.max(1, Math.round(targetDurationMs / 1000)),
    chunks: segments,
  };
}

// Chunks in Firestore may store either:
//   (a) a signed Firebase Storage download URL  → firebasestorage.googleapis.com/...?token=...
//   (b) a raw GCS URL                           → storage.googleapis.com/<bucket>/<path>
//   (c) a bare storage path                     → meditations/chunks/...
// Raw GCS URLs return 403 — they must be routed through the Firebase SDK to get a signed URL.
const GCS_BUCKET_PREFIX = 'https://storage.googleapis.com/your-firebase-project.firebasestorage.app/';

// Redact a URL for safe logging — strips query string + fragment so a
// signed-download URL's access token never reaches device logs or any
// remote log collector. Returns just origin + path.
function redact(url: string): string {
  const stripped = url.split(/[?#]/, 1)[0] ?? '';
  return stripped || '[redacted]';
}

async function resolveChunkUrl(audioUrl: string): Promise<string> {
  // Already a signed download URL — use as-is.
  if (/firebasestorage\.googleapis\.com/i.test(audioUrl)) {
    playbackLog('info', 'resolveChunkUrl: passthrough signed (token redacted)');
    return audioUrl;
  }
  // Raw GCS URL — extract the storage path and sign it.
  if (audioUrl.startsWith(GCS_BUCKET_PREFIX)) {
    const path = audioUrl.slice(GCS_BUCKET_PREFIX.length);
    playbackLog('info', 'resolveChunkUrl: GCS→sign', { path });
    try {
      const signed = await getDownloadURL(path);
      playbackLog('info', 'resolveChunkUrl: GCS→signed OK', { url: redact(signed) });
      return signed;
    } catch (err) {
      playbackLog('error', 'resolveChunkUrl: GCS→sign FAILED', {
        path,
        error: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }
  // Bare storage path (or any other non-http value).
  // Ambient assets often hit this path with paths that may not exist yet
  // (e.g. ambient/rain-loop.mp3). The ambient effect catches and hides the toggle.
  playbackLog('info', 'resolveChunkUrl: bare path→sign', { audioUrl });
  try {
    const signed = await getDownloadURL(audioUrl);
    playbackLog('info', 'resolveChunkUrl: bare→signed OK', { url: redact(signed) });
    return signed;
  } catch (err) {
    playbackLog('info', 'resolveChunkUrl: bare→sign FAILED (ok if ambient)', {
      audioUrl,
      error: String(err),
    });
    throw err;
  }
}

function isUsableChunk(c: Chunk): boolean {
  return typeof c.audioUrl === 'string' && c.audioUrl.length > 0;
}

async function toChunkSpecs(chunks: readonly Chunk[]): Promise<ChunkSpec[]> {
  // Drop chunks that are missing required fields OR whose audio URL
  // fails to resolve. Without per-chunk try/catch, a single malformed
  // Firestore doc or a Storage path that no longer exists would reject
  // the whole Promise.all and abort prepare() — the user would fall
  // back to the static demo for the entire session instead of just
  // missing that one chunk.
  const usable = chunks.filter(isUsableChunk);
  playbackLog('info', 'toChunkSpecs: input', { total: chunks.length, usable: usable.length });
  const specs = await Promise.all(
    usable.map(async (c): Promise<ChunkSpec | null> => {
      try {
        const url = await resolveChunkUrl(c.audioUrl);
        Sentry.addBreadcrumb({
          category: 'playback',
          message: 'chunk:resolved',
          data: { chunkId: c.id, order: c.order, function: c.function },
        });
        return {
          id: c.id,
          url,
          durationMs: Math.round(c.duration * 1000),
          function: c.function,
        };
      } catch (err) {
        playbackLog('error', 'toChunkSpecs: dropped chunk', {
          chunkId: c.id,
          error: err instanceof Error ? err.message : String(err),
        });
        Sentry.captureException(err, {
          tags: { area: 'playback', stage: 'resolve-chunk-url' },
          extra: { chunkId: c.id, audioUrl: c.audioUrl, meditationId: c.meditationId },
        });
        return null;
      }
    }),
  );
  return specs.filter((s): s is ChunkSpec => s !== null);
}

export default function PlayerRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const detail = useMeditationDetail(id);

  const [chunkSpecs, setChunkSpecs] = useState<readonly ChunkSpec[]>([]);

  // Use the global navigation guard (also called by the root layout's
  // finished-listener) as the single source of truth — when the user
  // dismisses the reflection sheet, the pathname effect in _layout.tsx
  // releases the flag, re-enabling the manual tap. No local ref
  // needed, no stale-flag-on-return edge case.
  const openReflection = () => {
    if (!claimReflectionNavigation()) return;
    try {
      router.push(`/reflection/${id}`);
    } catch (err) {
      // router.push doesn't normally throw, but if it does the global
      // guard would otherwise stay claimed permanently and block every
      // subsequent reflection open.
      releaseReflectionNavigation();
      throw err;
    }
  };

  useEffect(() => {
    playbackLog('info', 'detail effect', { id, status: detail.status });
    // Drop stale specs whenever the lesson id changes.
    setChunkSpecs([]);
    if (detail.status !== 'ready') {
      playbackLog('info', 'detail: not ready, returning');
      return;
    }
    // useMeditationDetail keeps the prior meditation in `detail.data`
    // until the next fetch resolves. Skip running toChunkSpecs on the
    // outgoing meditation — it would just be wasted async work that we
    // immediately discard once the fresh data lands.
    if (detail.data.meditation.id !== id) {
      playbackLog('info', 'detail: id mismatch', {
        routeId: id,
        detailId: detail.data.meditation.id,
      });
      return;
    }
    playbackLog('info', 'detail: ready', {
      chunks: detail.data.chunks.length,
      meditationId: detail.data.meditation.id,
    });
    let cancelled = false;
    (async () => {
      try {
        const specs = await toChunkSpecs(detail.data.chunks);
        playbackLog('info', 'toChunkSpecs: done', { specs: specs.length });
        if (!cancelled) setChunkSpecs(specs);
      } catch (err) {
        playbackLog('error', 'toChunkSpecs: threw', {
          error: err instanceof Error ? err.message : String(err),
        });
        if (!cancelled) setChunkSpecs([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, detail]);

  const targetDurationMs = DEFAULT_TARGET_DURATION_MS;

  const [ambientResolvedUrl, setAmbientResolvedUrl] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!DEFAULT_AMBIENT_PATH) {
      setAmbientResolvedUrl(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const url = await resolveChunkUrl(DEFAULT_AMBIENT_PATH);
        if (!cancelled) setAmbientResolvedUrl(url);
      } catch {
        if (!cancelled) setAmbientResolvedUrl(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Push the ambient URL into the manager whenever it resolves; the
  // manager hides it from the UI until the URL is set. Include `id` so
  // a reused Player route re-publishes after loadSession swaps lessons
  // (ambient resolve effect only ran once when deps were []).
  useEffect(() => {
    if (ambientResolvedUrl !== undefined) {
      playbackManager.setAmbientUrl(ambientResolvedUrl);
    }
  }, [ambientResolvedUrl, id]);

  const lesson = useMemo<LessonContent | undefined>(() => {
    if (detail.status !== 'ready') return undefined;
    if (detail.data.meditation.id !== id) return undefined;
    // Derive display segments from the chunkSpecs the SDK will actually
    // play (post URL-resolution filtering), not the raw Firestore list.
    // Otherwise the Chunks row can show pills that the SDK dropped
    // because their Storage URL failed to resolve.
    const specIds = new Set(chunkSpecs.map((s) => s.id));
    const displayChunks =
      chunkSpecs.length > 0
        ? detail.data.chunks.filter((c) => specIds.has(c.id))
        : detail.data.chunks.filter(isUsableChunk);
    return mapToLesson(detail.data.meditation, displayChunks, targetDurationMs);
  }, [id, detail, chunkSpecs, targetDurationMs]);

  const sessionMetadata = useMemo(
    () => ({
      title: detail.status === 'ready' ? detail.data.meditation.title : 'BecomingOne',
      artist:
        detail.status === 'ready'
          ? (detail.data.meditation.author ?? 'BecomingOne')
          : 'BecomingOne',
    }),
    [detail],
  );

  // Ask the user for HealthKit permission the first time the Player
  // opens. iOS only shows the system sheet on the first call per
  // install; subsequent calls resolve with the cached status. Failure
  // is silent — HK is opt-in and the SDK no-ops the mindful write
  // when access is denied.
  useEffect(() => {
    void playbackManager.requestHealthKitAuthorization();
  }, []);

  // Bind the route to whatever lesson it's pointing at. The manager
  // no-ops if the SDK already has this lessonId loaded — relaunches +
  // re-opens via MiniPlayer reuse the same engine state.
  useEffect(() => {
    playbackLog('info', 'loadSession gate', { hasId: !!id, hasLesson: !!lesson, specs: chunkSpecs.length });
    if (!id || !lesson || chunkSpecs.length === 0) return;
    void playbackManager.loadSession({
      lessonId: lesson.id,
      snapshot: {
        lessonId: lesson.id,
        title: lesson.title,
        meta: `${lesson.author}${lesson.course ? ` · ${lesson.course}` : ''}`,
        coverKind: lesson.coverKind,
        totalSeconds: lesson.totalSeconds,
      },
      chunks: chunkSpecs,
      targetDurationMs,
      metadata: sessionMetadata,
    });
    // NB: no cleanup. Audio survives this route unmounting so the user
    // can keep listening while browsing Library / Home.
  }, [id, lesson, chunkSpecs, targetDurationMs, sessionMetadata]);

  // Mirror live SDK state into the UI by reading the store the manager
  // writes to.
  const isPlaying = usePlaybackStore(selectIsPlaying);
  const progress = usePlaybackStore(selectProgress);
  const ambientAvailable = usePlaybackStore(selectAmbientAvailable);
  const ambientOn = usePlaybackStore(selectAmbientOn);

  const playback: PlayerPlaybackController | undefined =
    chunkSpecs.length > 0
      ? {
          isPlaying,
          progress,
          onTogglePlay: () => {
            void playbackManager.toggle();
          },
          onSeek: (fraction: number) => {
            playbackManager.seek(fraction);
          },
        }
      : undefined;

  const ambient: PlayerAmbientController | undefined = ambientAvailable
    ? {
        isOn: ambientOn,
        label: DEFAULT_AMBIENT_LABEL,
        onToggle: () => {
          void playbackManager.ambientToggle();
        },
      }
    : undefined;

  return (
    <Player
      lessonId={id}
      lesson={lesson}
      playback={playback}
      ambient={ambient}
      onClose={() => router.back()}
      onMore={openReflection}
      onEndSession={async () => {
        await playbackManager.stop();
        router.back();
      }}
    />
  );
}
