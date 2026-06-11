// One pill in the chunk row at the bottom of the Player.
//
// Visual state mirrors the playback engine's per-chunk state:
//   - current → terracotta-filled
//   - done    → muted terracotta wash
//   - other   → outlined

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import type { ChunkSegment } from '../Player';

interface ChunkPillProps {
  chunk: ChunkSegment;
}

export function ChunkPill({ chunk }: ChunkPillProps) {
  const bg =
    chunk.state === 'current'
      ? BO.primary
      : (chunk.state === 'done'
        ? 'rgba(160,114,89,0.10)'
        : 'transparent');
  const labelColor =
    chunk.state === 'current' ? '#fff' : (chunk.state === 'done' ? BO.textSec : BO.textTer);
  const border = chunk.state === 'current' ? 'transparent' : BO.line;

  return (
    <View
      accessibilityLabel={`${chunk.label}, ${chunk.state === 'current' ? 'playing' : chunk.state}`}
      style={[styles.chunkPill, { backgroundColor: bg, borderColor: border }]}
    >
      <Text style={[styles.chunkLabel, { color: labelColor }]}>{chunk.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
