import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Home, type HomeContinueLesson } from '../../src/screens/Home';
import { remainingLabel, usePlaybackStore } from '../../src/playback/store';

const noop = () => {};

export default function TodayRoute() {
  const router = useRouter();
  const openPlayer = (lessonId: string) => router.push(`/player/${lessonId}`);

  const nowPlaying = usePlaybackStore((s) => s.nowPlaying);
  const playbackHydrated = usePlaybackStore((s) => s.hasHydrated);
  const lastProgress = usePlaybackStore((s) => s.lastProgress);

  const continueLesson = useMemo<HomeContinueLesson | undefined>(() => {
    if (!playbackHydrated || !nowPlaying) return undefined;
    const meta =
      lastProgress > 0
        ? `${nowPlaying.meta} · ${remainingLabel(lastProgress, nowPlaying.totalSeconds)}`
        : nowPlaying.meta;
    return {
      title: nowPlaying.title,
      meta,
      coverKind: nowPlaying.coverKind,
    };
  }, [playbackHydrated, nowPlaying, lastProgress]);

  return (
    <Home
      onOpenSettings={noop}
      onOpenProfile={noop}
      continueLesson={continueLesson}
      onBeginSession={() => openPlayer('meeting-protector')}
      onResumeContinue={
        playbackHydrated && nowPlaying ? () => openPlayer(nowPlaying.lessonId) : undefined
      }
    />
  );
}
