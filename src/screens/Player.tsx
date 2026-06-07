// Player — full-screen lesson playback
// Ported from becomingone/project/bo-screens-b.jsx::PlayerScreen.
//
// Visual-only for now. Real audio + chunk-state wiring lands in a follow-up
// PR once the @feelingmindful/meditation-audio bridge is mounted here.

import React, { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import type { CoverKind } from '../theme/tokens';
import { Cover, Eyebrow, NavBtn, Sans, Screen, Serif } from '../theme/primitives';
import { Icon } from '../theme/Icon';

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
  chunks: ReadonlyArray<ChunkSegment>;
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
  // When provided, the Player is fully controlled — scrubber position
  // and play/pause state come from this object. When omitted, the
  // Player uses local visual-only state seeded from lesson.elapsedSeconds.
  playback?: PlayerPlaybackController;
  // Optional ambient layer toggle. Omitted = no ambient pill rendered.
  ambient?: PlayerAmbientController;
  onClose?: () => void;
  onFavorite?: () => void;
  onMore?: () => void;
  // Optional explicit "End session" — stops the SDK + tears down
  // engine state. Distinct from `onClose`, which keeps audio playing.
  // When omitted, the End session link is hidden.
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
  const [favorited, setFavorited] = useState(false);

  const isPlaying = playback?.isPlaying ?? localIsPlaying;
  const livePosition = playback?.progress ?? lesson.elapsedSeconds / lesson.totalSeconds;
  const handleTogglePlay =
    playback?.onTogglePlay ?? (() => setLocalIsPlaying((v) => !v));

  // Scrubber drag — the user's finger position takes precedence over the
  // live SDK position until they release. `dragFraction` is null when
  // not dragging. trackWidthRef captures the measured width once.
  // `dragFraction` drives the visible scrubber position during a drag.
  // `dragFractionRef` is the synchronous source of truth read by the
  // release handler so a fast drag can't release with a stale state
  // value before React commits the latest Move update.
  const [dragFraction, setDragFraction] = useState<number | null>(null);
  const dragFractionRef = useRef<number | null>(null);
  const trackWidthRef = useRef(0);
  const dragStartFractionRef = useRef(0);
  const onSeekRef = useRef(playback?.onSeek);
  onSeekRef.current = playback?.onSeek;
  const onScrubLayout = (e: LayoutChangeEvent) => {
    trackWidthRef.current = e.nativeEvent.layout.width;
  };
  const seekEnabled = Boolean(playback?.onSeek);
  const updateDrag = (next: number | null) => {
    dragFractionRef.current = next;
    setDragFraction(next);
  };
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => seekEnabled,
        onMoveShouldSetPanResponder: () => seekEnabled,
        onPanResponderGrant: (evt) => {
          if (!seekEnabled || trackWidthRef.current === 0) return;
          const x = evt.nativeEvent.locationX;
          const f = clamp01(x / trackWidthRef.current);
          dragStartFractionRef.current = f;
          updateDrag(f);
        },
        onPanResponderMove: (_evt, gesture) => {
          if (!seekEnabled || trackWidthRef.current === 0) return;
          const startX = dragStartFractionRef.current * trackWidthRef.current;
          const next = clamp01((startX + gesture.dx) / trackWidthRef.current);
          updateDrag(next);
        },
        onPanResponderRelease: () => {
          // Read from the ref, not state, so the seek target reflects
          // the latest Move event even if React hasn't committed it.
          const target = dragFractionRef.current;
          updateDrag(null);
          if (seekEnabled && target != null) onSeekRef.current?.(target);
        },
        onPanResponderTerminate: () => {
          updateDrag(null);
        },
      }),
    // PanResponder identity stays stable across drags so React never
    // tears down the gesture mid-gesture. Live closures (onSeek + drag
    // value) flow through refs above.
    [seekEnabled],
  );

  const progress = dragFraction ?? livePosition;
  const elapsedSeconds = Math.round(progress * lesson.totalSeconds);
  const remaining = Math.max(0, lesson.totalSeconds - elapsedSeconds);

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
        {/* Top nav — close left, heart + ellipsis right */}
        <View style={styles.nav}>
          <NavBtn name="chevron.down" onPress={onClose} accessibilityLabel="Close player" />
          <View style={{ flex: 1 }} />
          <NavBtn
            name={favorited ? 'heart.fill' : 'heart'}
            onPress={() => {
              setFavorited((v) => !v);
              onFavorite?.();
            }}
            accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
          />
          <View style={{ width: 8 }} />
          <NavBtn name="ellipsis" onPress={onMore} accessibilityLabel="More options" />
        </View>

        {/* Eyebrow */}
        <Eyebrow style={styles.eyebrowCenter}>{lesson.eyebrow}</Eyebrow>

        {/* Cover */}
        <View style={styles.coverWrap}>
          <Cover kind={lesson.coverKind} width={262} height={262} radius={22} style={styles.coverShadow} />
        </View>

        {/* Title + meta */}
        <View style={styles.titleBlock}>
          <Serif size={26} italic={false} weight="500" style={{ textAlign: 'center' }}>
            {lesson.title}
          </Serif>
          <Sans size={13} weight="500" color={BO.textTer} style={{ textAlign: 'center', marginTop: 7 }}>
            {lesson.author} · {lesson.course}
          </Sans>
        </View>

        {/* Mantra card — hidden when the lesson doesn't carry one */}
        {lesson.mantra ? (
          <View style={styles.mantraCard}>
            <Serif size={16} italic color={BO.textSec} style={{ lineHeight: 16 * 1.45 }}>
              {lesson.mantra}
            </Serif>
          </View>
        ) : null}

        {/* Ambient nature-sound pill */}
        {ambient ? (
          <View style={styles.ambientWrap}>
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: ambient.isOn }}
              accessibilityLabel={`${ambient.label} ambient sound`}
              onPress={ambient.onToggle}
              style={({ pressed }) => [
                styles.ambientPill,
                {
                  backgroundColor: ambient.isOn ? 'rgba(160,114,89,0.14)' : 'transparent',
                  borderColor: ambient.isOn ? BO.primary : BO.line,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Icon
                name="wave"
                size={15}
                color={ambient.isOn ? BO.primary : BO.textTer}
                strokeWidth={1.7}
              />
              <Text
                style={[
                  styles.ambientLabel,
                  { color: ambient.isOn ? BO.text : BO.textSec },
                ]}
              >
                {ambient.label}
              </Text>
              <View
                style={[
                  styles.ambientDot,
                  { backgroundColor: ambient.isOn ? BO.success : BO.surfaceSunk },
                ]}
              />
            </Pressable>
          </View>
        ) : null}

        {/* Scrubber — drag-to-seek when playback.onSeek is wired */}
        <View style={styles.scrubberWrap}>
          <View
            style={styles.scrubHitArea}
            onLayout={onScrubLayout}
            {...panResponder.panHandlers}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Session progress"
            accessibilityValue={{
              min: 0,
              max: lesson.totalSeconds,
              now: elapsedSeconds,
            }}
          >
            <View style={styles.scrubTrack}>
              <View style={[styles.scrubFill, { width: `${progress * 100}%` }]} />
              <View
                style={[
                  styles.scrubThumb,
                  {
                    left: `${progress * 100}%`,
                    transform: [{ scale: dragFraction != null ? 1.25 : 1 }],
                  },
                ]}
                // Negative margin centers a 15pt thumb on the progress point.
              />
            </View>
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatClock(elapsedSeconds)}</Text>
            <Text style={styles.timeText}>-{formatClock(remaining)}</Text>
          </View>
        </View>

        {/* Transport */}
        <View style={styles.transport}>
          <TransportSecondary name="back15" accessibilityLabel="Skip back 15 seconds" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
            onPress={handleTogglePlay}
            style={({ pressed }) => [styles.playBtn, { opacity: pressed ? 0.85 : 1 }]}
          >
            <Icon name={isPlaying ? 'pause' : 'play'} size={28} color="#fff" strokeWidth={2} />
          </Pressable>
          <TransportSecondary name="fwd15" accessibilityLabel="Skip forward 15 seconds" />
        </View>

        {/* Chunk row */}
        <View style={styles.chunkSection}>
          <View style={styles.chunkHeader}>
            <Eyebrow>Chunks</Eyebrow>
            <Sans size={11.5} color={BO.textTer}>
              Silence is part of the practice
            </Sans>
          </View>
          <View style={styles.chunkRow}>
            {lesson.chunks.map((chunk) => (
              <ChunkPill key={chunk.id} chunk={chunk} />
            ))}
          </View>
        </View>

        <View style={{ flex: 1 }} />

        {/* End session — explicit stop, separate from chevron.down which
            just closes the player and keeps audio playing in background. */}
        {onEndSession ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="End this session"
            onPress={onEndSession}
            hitSlop={8}
            style={({ pressed }) => [styles.endSessionBtn, { opacity: pressed ? 0.55 : 1 }]}
          >
            <Text style={styles.endSessionLabel}>End session</Text>
          </Pressable>
        ) : null}
      </View>
    </Screen>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function TransportSecondary({
  name,
  accessibilityLabel,
}: {
  name: 'back15' | 'fwd15';
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={10}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      <Icon name={name} size={30} color={BO.textSec} strokeWidth={1.6} />
    </Pressable>
  );
}

function ChunkPill({ chunk }: { chunk: ChunkSegment }) {
  const bg =
    chunk.state === 'current'
      ? BO.primary
      : chunk.state === 'done'
        ? 'rgba(160,114,89,0.10)'
        : 'transparent';
  const labelColor =
    chunk.state === 'current' ? '#fff' : chunk.state === 'done' ? BO.textSec : BO.textTer;
  const border = chunk.state === 'current' ? 'transparent' : BO.line;
  return (
    <View
      accessibilityLabel={`${chunk.label}, ${chunk.state === 'current' ? 'playing' : chunk.state}`}
      style={[
        styles.chunkPill,
        { backgroundColor: bg, borderColor: border },
      ]}
    >
      <Text style={[styles.chunkLabel, { color: labelColor }]}>{chunk.label}</Text>
    </View>
  );
}

const SCRUB_THUMB_SIZE = 15;

const styles = StyleSheet.create({
  root: { flex: 1 },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    minHeight: 48,
  },
  eyebrowCenter: {
    textAlign: 'center',
    paddingHorizontal: 22,
    paddingTop: 2,
  },
  coverWrap: {
    paddingHorizontal: 40,
    paddingTop: 18,
    alignItems: 'center',
  },
  coverShadow: {
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 44,
    elevation: 12,
  },
  titleBlock: {
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  mantraCard: {
    marginHorizontal: 22,
    marginTop: 20,
    padding: 15,
    paddingLeft: 18,
    borderRadius: 14,
    backgroundColor: 'rgba(160,114,89,0.08)',
    borderLeftWidth: 3,
    borderLeftColor: BO.primary,
  },
  ambientWrap: {
    paddingHorizontal: 22,
    paddingTop: 14,
    alignItems: 'flex-start',
  },
  ambientPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  ambientLabel: {
    fontFamily: BO.sans,
    fontSize: 12.5,
    fontWeight: '600',
  },
  ambientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  scrubberWrap: {
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  scrubHitArea: {
    // Vertical padding gives the finger a larger target than the 5pt
    // track without changing the visual height.
    paddingVertical: 12,
    marginVertical: -12,
  },
  scrubTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: BO.surfaceSunk,
    position: 'relative',
  },
  scrubFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: BO.primary,
    borderRadius: 3,
  },
  scrubThumb: {
    position: 'absolute',
    top: 2.5 - SCRUB_THUMB_SIZE / 2,
    width: SCRUB_THUMB_SIZE,
    height: SCRUB_THUMB_SIZE,
    marginLeft: -SCRUB_THUMB_SIZE / 2,
    borderRadius: SCRUB_THUMB_SIZE / 2,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: BO.primary,
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    fontFamily: BO.sans,
    fontSize: 11.5,
    fontWeight: '500',
    color: BO.textTer,
    fontVariant: ['tabular-nums'],
  },
  transport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
    paddingTop: 22,
  },
  playBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: BO.text,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 22,
    elevation: 10,
  },
  chunkSection: {
    paddingHorizontal: 20,
    paddingTop: 26,
  },
  chunkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 11,
  },
  chunkRow: {
    flexDirection: 'row',
    gap: 7,
  },
  chunkPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  chunkLabel: {
    fontFamily: BO.sans,
    fontSize: 12,
    fontWeight: '600',
  },
  endSessionBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  endSessionLabel: {
    fontFamily: BO.sans,
    fontSize: 13.5,
    fontWeight: '500',
    color: BO.textTer,
  },
});
