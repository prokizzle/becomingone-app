import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import {
  Library,
  type LibraryCourse,
  type LibraryNowPlaying,
  type LibrarySingle,
} from '../../src/screens/Library';
import { useCourses, useMeditations, useSingleMeditations } from '../../src/firebase';
import type { Course, Meditation } from '../../src/firebase';
import { playbackManager } from '../../src/playback/manager';
import { remainingLabel, usePlaybackStore } from '../../src/playback/store';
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

function coverKindFor(theme: string | undefined): CoverKind {
  if (!theme) return 'grounding';
  return THEME_TO_COVER[theme] ?? 'grounding';
}

function courseToLibrary(course: Course, meditationsById: Map<string, Meditation>): LibraryCourse {
  const total = course.meditationIds.length;
  const firstMeditation = course.meditationIds.length > 0
    ? meditationsById.get(course.meditationIds[0])
    : undefined;
  const kind = coverKindFor(firstMeditation?.theme ?? course.id);
  return {
    id: course.id,
    title: course.title,
    meta: `${total} lesson${total === 1 ? '' : 's'}`,
    kind,
    done: 0,
    total,
  };
}

function singleToLibrary(m: Meditation): LibrarySingle {
  const minutes = Math.max(1, Math.round(m.duration / 60));
  return {
    id: m.id,
    title: m.title,
    duration: `${minutes} min`,
    kind: coverKindFor(m.theme),
  };
}

export default function LibraryRoute() {
  const router = useRouter();
  const openPlayer = (id: string) => router.push(`/player/${id}`);

  const coursesResult = useCourses();
  const meditationsResult = useMeditations();
  const singlesResult = useSingleMeditations();

  const meditationsById = useMemo(() => {
    const map = new Map<string, Meditation>();
    if (meditationsResult.status === 'ready') {
      for (const m of meditationsResult.data) map.set(m.id, m);
    }
    return map;
  }, [meditationsResult]);

  // Gate the live catalog uniformly on courses + meditations + singles
  // all being ready. Until then, both surfaces fall through to the
  // sample catalog so the screen never displays a half-real, half-sample
  // mix that would let the user tap a sample id and confuse the player.
  const liveCatalogReady =
    coursesResult.status === 'ready' &&
    meditationsResult.status === 'ready' &&
    singlesResult.status === 'ready';

  const libraryCourses = useMemo(() => {
    // Cover-kind derivation reads each course's first meditation theme
    // via `meditationsById`; gating on the full catalog being ready
    // avoids both an empty-map fallback flash and a real/sample mix.
    if (!liveCatalogReady || coursesResult.data.length === 0) {
      return undefined;
    }
    return coursesResult.data.map((c) => courseToLibrary(c, meditationsById));
  }, [liveCatalogReady, coursesResult, meditationsById]);

  const librarySingles = useMemo(() => {
    if (!liveCatalogReady || singlesResult.status !== 'ready') {
      return undefined;
    }
    return singlesResult.data.map(singleToLibrary);
  }, [liveCatalogReady, singlesResult]);

  const nowPlayingSnapshot = usePlaybackStore((s) => s.nowPlaying);
  const isStoreIsPlaying = usePlaybackStore((s) => s.isPlaying);
  const playbackHydrated = usePlaybackStore((s) => s.hasHydrated);
  const lastProgress = usePlaybackStore((s) => s.lastProgress);

  const nowPlaying: LibraryNowPlaying | undefined = useMemo(() => {
    if (!playbackHydrated || !nowPlayingSnapshot) return undefined;
    const meta =
      lastProgress > 0
        ? `${nowPlayingSnapshot.meta} · ${remainingLabel(lastProgress, nowPlayingSnapshot.totalSeconds)}`
        : nowPlayingSnapshot.meta;
    return {
      title: nowPlayingSnapshot.title,
      meta,
      coverKind: nowPlayingSnapshot.coverKind,
      isPlaying: isStoreIsPlaying,
    };
  }, [playbackHydrated, nowPlayingSnapshot, isStoreIsPlaying, lastProgress]);

  return (
    <Library
      courses={libraryCourses}
      singles={librarySingles}
      nowPlaying={nowPlaying}
      onOpenCourse={(id) => router.push(`/course/${id}`)}
      onOpenSingle={openPlayer}
      onOpenMiniPlayer={() => {
        if (playbackHydrated && nowPlayingSnapshot) openPlayer(nowPlayingSnapshot.lessonId);
      }}
      onToggleMiniPlayer={() => {
        if (!playbackHydrated || !nowPlayingSnapshot) return;
        if (playbackManager.currentLesson === nowPlayingSnapshot.lessonId) {
          void playbackManager.toggle();
        } else {
          openPlayer(nowPlayingSnapshot.lessonId);
        }
      }}
    />
  );
}
