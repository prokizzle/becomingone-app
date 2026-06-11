// "Chunks" section showing one pill per audio segment.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Sans } from '../../theme/primitives';
import { ChunkPill } from './ChunkPill';
import type { ChunkSegment } from '../Player';

interface ChunksRowProps {
  chunks: readonly ChunkSegment[];
}

export function ChunksRow({ chunks }: ChunksRowProps) {
  return (
    <View style={styles.chunkSection}>
      <View style={styles.chunkHeader}>
        <Eyebrow>Chunks</Eyebrow>
        <Sans size={11.5} color={BO.textTer}>
          Silence is part of the practice
        </Sans>
      </View>
      <View style={styles.chunkRow}>
        {chunks.map((chunk) => (
          <ChunkPill key={chunk.id} chunk={chunk} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
