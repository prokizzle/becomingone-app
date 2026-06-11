// Player — full-screen lesson playback.
//
// Composes the sub-components in src/screens/player/ — the screen
// itself is the data orchestrator (pulls together lesson + playback
// + ambient props) and the layout shell; each visual section lives in
// its own file.

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CoverKind } from '../theme/tokens';
import { Screen } from '../theme/primitives';
import { PlayerNav } from './player/PlayerNav';
import { PlayerHero } from './player/PlayerHero';
import { AmbientToggle } from './player/AmbientToggle';
import { Scrubber } from './player/Scrubber';
import { TransportControls } from './player/TransportControls';
import { ChunksRow } from './player/ChunksRow';
import { EndSessionButton } from './player/EndSessionButton';

export type ChunkState = 'done' | 'current' | 'upcoming';

export interface ChunkSegment {
  id: string;
  label: string;
  state: ChunkState;
}

export interface LessonContent {
  id: string;
  eyebrow: string;
  title: string;
  author: string;
  course: string;
  coverKind: CoverKind;
  // Optional — sheet hides the mantra card when empty.
  mantra: string;
  elapsedSeconds: number;
  totalSeconds: number;
  chunks: readonly ChunkSegment[];
}

// Static Foundations · Lesson 4 content per design. Real lookup via lessonId
// when the content layer ships.
const LESSON_FALLBACK: LessonContent = {
  id: 'meeting-protector',
  eyebrow: 'Now Playing · Lesson 4',
  title: 'Meeting a Protector',
  author: 'BecomingOne',
  course: 'Foundations',
  coverKind: 'partsWork',
  mantra:
    '“Behind every protector is a part that’s been working hard to keep you safe.”',
  elapsedSeconds: 4 * 60 + 48,
  totalSeconds: 14 * 60,
  chunks: [
    { id: 'intro', label: 'Intro', state: 'done' },
    { id: 'settle', label: 'Settle', state: 'done' },
    { id: 'silence', label: 'Silence', state: 'current' },
    { id: 'guide', label: 'Guide', state: 'upcoming' },
    { id: 'close', label: 'Close', state: 'upcoming' },
  ],
};

export interface PlayerPlaybackController {
  isPlaying: boolean;
  // 0..1
  progress: number;
  onTogglePlay: () => void;
  // Optional. When omitted, the scrubber is read-only.
  onSeek?: (fraction: number) => void;
}

export interface PlayerAmbientController {
  isOn: boolean;
  // User-facing label for the ambient layer (e.g. "Rain", "River").
  label: string;
  onToggle: () => void;
}

interface PlayerProps {
  lessonId?: string;
  // Pass `undefined` to render the static "Meeting a Protector" sample
  // (default for previews); pass real data to render that.
  lesson?: LessonContent;
  // When provided, the Player is fully controlled. When omitted, the
  // screen falls back to local visual-only state seeded from the
  // lesson's elapsedSeconds.
  playback?: PlayerPlaybackController;
  // Optional ambient layer toggle. Omitted = no ambient pill rendered.
  ambient?: PlayerAmbientController;
  onClose?: () => void;
  onFavorite?: () => void;
  onMore?: () => void;
  // Optional explicit "End session". When omitted the link is hidden.
  onEndSession?: () => void;
}

export function Player({
  lessonId,
  lesson: lessonProp,
  playback,
  ambient,
  onClose,
  onFavorite,
  onMore,
  onEndSession,
}: PlayerProps) {
  void lessonId;
  const insets = useSafeAreaInsets();
  const lesson = lessonProp ?? LESSON_FALLBACK;

  const [localIsPlaying, setLocalIsPlaying] = useState(true);
  const isPlaying = playback?.isPlaying ?? localIsPlaying;
  const livePosition = playback?.progress ?? lesson.elapsedSeconds / lesson.totalSeconds;
  const handleTogglePlay =
    playback?.onTogglePlay ?? (() => setLocalIsPlaying((v) => !v));

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
        <PlayerNav onClose={onClose} onFavorite={onFavorite} onMore={onMore} />

        <PlayerHero
          eyebrow={lesson.eyebrow}
          title={lesson.title}
          author={lesson.author}
          course={lesson.course}
          coverKind={lesson.coverKind}
          mantra={lesson.mantra}
        />

        {ambient ? (
          <AmbientToggle label={ambient.label} isOn={ambient.isOn} onToggle={ambient.onToggle} />
        ) : null}

        <Scrubber
          livePosition={livePosition}
          totalSeconds={lesson.totalSeconds}
          onSeek={playback?.onSeek}
        />

        <TransportControls isPlaying={isPlaying} onTogglePlay={handleTogglePlay} />

        <ChunksRow chunks={lesson.chunks} />

        <View style={{ flex: 1 }} />

        {onEndSession ? <EndSessionButton onPress={onEndSession} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
