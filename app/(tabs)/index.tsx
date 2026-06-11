import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import {
  Home,
  type HomeContinueLesson,
  type HomeTodayPractice,
} from '../../src/screens/Home';
import { usePlaybackStore } from '../../src/playback/store';
import {
  selectHasActiveSession,
  selectNowPlaying,
  selectSessionMeta,
} from '../../src/playback/selectors';
import {
  pickTodayCardData,
  useCourses,
  useMeditations,
  usePlayedLessonIdsCtx,
} from '../../src/firebase';
import type { Meditation } from '../../src/firebase';
import { coverKindForTheme } from '../../src/theme/coverFromTheme';

const noop = () => {};

export default function TodayRoute() {
  const router = useRouter();
  const openPlayer = (lessonId: string) => router.push(`/player/${lessonId}`);

  const nowPlaying = usePlaybackStore(selectNowPlaying);
  // `selectHasActiveSession` composes hydrated + nowPlaying so each
  // surface doesn't have to repeat that guard separately.
  const hasActiveSession = usePlaybackStore(selectHasActiveSession);
  // `selectSessionMeta` composes nowPlaying.meta + remainingLabel;
  // re-runs only when either slice changes, not on every render.
  const sessionMeta = usePlaybackStore(selectSessionMeta);

  const coursesResult = useCourses();
  const meditationsResult = useMeditations();
  const playedResult = usePlayedLessonIdsCtx();

  const meditationsById = useMemo(() => {
    const map = new Map<string, Meditation>();
    if (meditationsResult.status === 'ready') {
      for (const m of meditationsResult.data) map.set(m.id, m);
    }
    return map;
  }, [meditationsResult]);

  const playedLessonIds = useMemo<ReadonlySet<string>>(
    () => (playedResult.status === 'ready' ? playedResult.data : new Set<string>()),
    [playedResult],
  );

  // pickTodayCardData walks library-ordered courses + computes the
  // segmented progress for the Today card. Same source of truth as
  // useNextUnplayedMeditation, just returns the surrounding context
  // (course title, lesson index, done count) the card needs to render.
  //
  // Wait for the played-set subscription to leave the loading state
  // before computing — an empty-set fallback during load would let
  // pickTodayCardData surface stale lessons on cold start. If the
  // reflections query errors, we degrade gracefully with an empty set
  // rather than disabling the Today CTA entirely.
  const todayCard = useMemo(() => {
    if (
      coursesResult.status !== 'ready' ||
      meditationsResult.status !== 'ready' ||
      playedResult.status === 'loading'
    ) {
      return undefined;
    }
    return pickTodayCardData(coursesResult.data, meditationsById, playedLessonIds);
  }, [coursesResult, meditationsResult, meditationsById, playedResult, playedLessonIds]);

  const todayPractice = useMemo<HomeTodayPractice | undefined>(() => {
    if (!todayCard) return undefined;
    return {
      title: todayCard.title,
      durationLabel: `${todayCard.durationMin} min`,
      coverKind: coverKindForTheme(todayCard.theme),
      courseTitle: todayCard.courseTitle,
      lessonIndex: todayCard.lessonIndex,
      lessonsTotal: todayCard.lessonsTotal,
      lessonsDone: todayCard.lessonsDone,
    };
  }, [todayCard]);

  const continueLesson = useMemo<HomeContinueLesson | undefined>(() => {
    if (!hasActiveSession || !nowPlaying) return undefined;
    // Wait for the reflections subscription before deciding whether to
    // show the Continue card — the empty-set fallback during loading
    // would otherwise briefly resurrect a completed lesson on cold
    // launch. Hide Continue once the user has reflected on the lesson
    // (reflection is the implicit completion event).
    if (playedResult.status !== 'ready') return undefined;
    if (playedResult.data.has(nowPlaying.lessonId)) return undefined;
    return {
      title: nowPlaying.title,
      meta: sessionMeta,
      coverKind: nowPlaying.coverKind,
    };
  }, [hasActiveSession, nowPlaying, sessionMeta, playedResult]);

  // Begin Session is disabled until the catalog read resolves to a real
  // lessonId. The hardcoded 'meeting-protector' slug the route used to
  // push was a placeholder that no Firestore doc matched.
  const onBeginSession = todayCard ? () => openPlayer(todayCard.lessonId) : undefined;

  // Match the MiniPlayerHost's render condition so the scroll view
  // reserves bottom space exactly when the pill is on screen.
  const miniPlayerVisible =
    hasActiveSession &&
    nowPlaying != null &&
    playedResult.status === 'ready' &&
    !playedResult.data.has(nowPlaying.lessonId);

  return (
    <Home
      onOpenSettings={noop}
      onOpenProfile={noop}
      todayPractice={todayPractice}
      continueLesson={continueLesson}
      miniPlayerVisible={miniPlayerVisible}
      onBeginSession={onBeginSession}
      onResumeContinue={
        miniPlayerVisible && nowPlaying
          ? () => openPlayer(nowPlaying.lessonId)
          : undefined
      }
    />
  );
}
