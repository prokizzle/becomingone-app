// Drag-to-seek scrubber + time labels.
//
// Owns its own PanResponder so the parent screen doesn't have to thread
// drag state through React.

import React, { useMemo, useRef, useState } from 'react';
import type {
  LayoutChangeEvent} from 'react-native';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BO } from '../../theme/tokens';
import { clampProgress, formatClock } from '../../playback/store';

interface ScrubberProps {
  /** Live position from the audio engine (0..1). Used when the user isn't dragging. */
  livePosition: number;
  /** Total session duration in seconds — used to render the time labels. */
  totalSeconds: number;
  /** Pass `undefined` to disable drag-to-seek. */
  onSeek?: (fraction: number) => void;
}

const SCRUB_THUMB_SIZE = 15;

export function Scrubber({ livePosition, totalSeconds, onSeek }: ScrubberProps) {
  const [dragFraction, setDragFraction] = useState<number | null>(null);
  const dragFractionRef = useRef<number | null>(null);
  const trackWidthRef = useRef(0);
  const dragStartFractionRef = useRef(0);
  // Keep the latest onSeek without re-creating the PanResponder closure.
  const onSeekRef = useRef(onSeek);
  onSeekRef.current = onSeek;
  const seekEnabled = Boolean(onSeek);

  const updateDrag = (next: number | null) => {
    dragFractionRef.current = next;
    setDragFraction(next);
  };

  const onScrubLayout = (e: LayoutChangeEvent) => {
    trackWidthRef.current = e.nativeEvent.layout.width;
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => seekEnabled,
        onMoveShouldSetPanResponder: () => seekEnabled,
        onPanResponderGrant: (evt) => {
          if (!seekEnabled || trackWidthRef.current === 0) return;
          const x = evt.nativeEvent.locationX;
          const f = clampProgress(x / trackWidthRef.current);
          dragStartFractionRef.current = f;
          updateDrag(f);
        },
        onPanResponderMove: (_evt, gesture) => {
          if (!seekEnabled || trackWidthRef.current === 0) return;
          const startX = dragStartFractionRef.current * trackWidthRef.current;
          const next = clampProgress((startX + gesture.dx) / trackWidthRef.current);
          updateDrag(next);
        },
        onPanResponderRelease: () => {
          const target = dragFractionRef.current;
          updateDrag(null);
          if (seekEnabled && target != null) onSeekRef.current?.(target);
        },
        onPanResponderTerminate: () => {
          updateDrag(null);
        },
      }),
    [seekEnabled],
  );

  const progress = dragFraction ?? livePosition;
  const elapsedSeconds = Math.round(progress * totalSeconds);
  const remaining = Math.max(0, totalSeconds - elapsedSeconds);

  return (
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
          max: totalSeconds,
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
                transform: [{ scale: dragFraction == null ? 1 : 1.25 }],
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.timeRow}>
        <Text style={styles.timeText}>{formatClock(elapsedSeconds)}</Text>
        <Text style={styles.timeText}>-{formatClock(remaining)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrubberWrap: {
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  scrubHitArea: {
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
});
