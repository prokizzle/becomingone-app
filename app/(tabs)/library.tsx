import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import {
  Library,
  type LibraryCourse,
  type LibraryNowPlaying,
  type LibrarySingle,
} from '../../src/screens/Library';
import {
  computeCourseLocks,
  countDoneInCourse,
  sortCoursesForLibrary,
  useCourses,
  useMeditations,
  usePlayedLessonIdsCtx,
  useSingleMeditations,
} from '../../src/firebase';
import type { Course, Meditation } from '../../src/firebase';
import { usePlaybackStore } from '../../src/playback/store';
import {
  selectHasActiveSession,
  selectIsPlaying,
  selectNowPlaying,
  selectSessionMeta,
} from '../../src/playback/selectors';
import { coverKindForTheme } from '../../src/theme/coverFromTheme';

function courseToLibrary(
  course: Course,
  meditationsById: Map<string, Meditation>,
  playedLessonIds: ReadonlySet<string>,
  locked: boolean,
): LibraryCourse {
  const total = course.meditationIds.length;
  const firstMeditation = course.meditationIds.length > 0
    ? meditationsById.get(course.meditationIds[0])
    : undefined;
  const kind = coverKindForTheme(firstMeditation?.theme ?? course.id);
  return {
    id: course.id,
    title: course.title,
    meta: `${total} lesson${total === 1 ? '' : 's'}`,
    kind,
    done: countDoneInCourse(course.meditationIds, playedLessonIds),
    total,
    locked,
  };
}

function singleToLibrary(m: Meditation): LibrarySingle {
  const minutes = Math.max(1, Math.round(m.duration / 60));
  return {
    id: m.id,
    title: m.title,
    duration: `${minutes} min`,
    kind: coverKindForTheme(m.theme),
  };
}

export default function LibraryRoute() {
  const router = useRouter();
  const openPlayer = (id: string) => router.push(`/player/${id}`);

  const coursesResult = useCourses();
  const meditationsResult = useMeditations();
  const singlesResult = useSingleMeditations();
  const playedResult = usePlayedLessonIdsCtx();
  const playedLessonIds = useMemo<ReadonlySet<string>>(
    () => (playedResult.status === 'ready' ? playedResult.data : new Set<string>()),
    [playedResult],
  );

  const meditationsById = useMemo(() => {
    const map = new Map<string, Meditation>();
    if (meditationsResult.status === 'ready') {
      for (const m of meditationsResult.data) map.set(m.id, m);
    }
    return map;
  }, [meditationsResult]);

  // Gate the live catalog uniformly on courses + meditations + singles +
  // the user's played-set being available. Until then, surfaces fall
  // through to the sample catalog so the screen never displays a
  // half-real, half-sample mix that would let the user tap a sample id
  // and confuse the player. If the reflections query errors, we still
  // proceed with an empty played set so browsing remains usable.
  const liveCatalogReady =
    coursesResult.status === 'ready' &&
    meditationsResult.status === 'ready' &&
    singlesResult.status === 'ready' &&
    playedResult.status !== 'loading';

  const libraryCourses = useMemo(() => {
    // Cover-kind derivation reads each course's first meditation theme
    // via `meditationsById`; gating on the full catalog being ready
    // avoids both an empty-map fallback flash and a real/sample mix.
    if (!liveCatalogReady || coursesResult.data.length === 0) {
      return undefined;
    }
    // Editorial `order` first (Foundations is order=0), publishedAt as
    // tiebreak. Lets the content team curate the sequence explicitly
    // without depending on the order docs were created in Firestore.
    const ordered = sortCoursesForLibrary(coursesResult.data);
    // Sequential progression — each course locks until the previous one
    // is fully reflected on. computeCourseLocks returns a parallel
    // boolean[] in the same order.
    const locks = computeCourseLocks(ordered, playedLessonIds);
    return ordered.map((c, i) =>
      courseToLibrary(c, meditationsById, playedLessonIds, locks[i]),
    );
  }, [liveCatalogReady, coursesResult, meditationsById, playedLessonIds]);

  const librarySingles = useMemo(() => {
    if (!liveCatalogReady || singlesResult.status !== 'ready') {
      return undefined;
    }
    return singlesResult.data.map(singleToLibrary);
  }, [liveCatalogReady, singlesResult]);

  const nowPlayingSnapshot = usePlaybackStore(selectNowPlaying);
  const isStoreIsPlaying = usePlaybackStore(selectIsPlaying);
  const hasActiveSession = usePlaybackStore(selectHasActiveSession);
  const sessionMeta = usePlaybackStore(selectSessionMeta);

  const nowPlaying: LibraryNowPlaying | undefined = useMemo(() => {
    if (!hasActiveSession || !nowPlayingSnapshot) return undefined;
    // Wait for the played-set subscription before deciding whether to
    // reserve scroll-bottom space — the empty-set fallback would
    // otherwise cause a layout shift on cold start when the lesson
    // turns out to be already reflected on. Mirrors MiniPlayerHost.
    if (playedResult.status === 'loading') return undefined;
    if (playedLessonIds.has(nowPlayingSnapshot.lessonId)) return undefined;
    return {
      title: nowPlayingSnapshot.title,
      meta: sessionMeta,
      coverKind: nowPlayingSnapshot.coverKind,
      isPlaying: isStoreIsPlaying,
    };
  }, [hasActiveSession, nowPlayingSnapshot, isStoreIsPlaying, sessionMeta, playedResult, playedLessonIds]);

  return (
    <Library
      courses={libraryCourses}
      singles={librarySingles}
      nowPlaying={nowPlaying}
      onOpenCourse={(id) => router.push(`/course/${id}`)}
      onOpenSingle={openPlayer}
    />
  );
}
