// One standalone-meditation card in the horizontal "Single Meditations"
// row of the Library.

import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BO } from '../../theme/tokens';
import { Cover, INTER_FACE } from '../../theme/primitives';
import type { LibrarySingle } from '../Library';

interface LibrarySingleCardProps {
  single: LibrarySingle;
  onPress?: () => void;
}

export function LibrarySingleCard({ single, onPress }: LibrarySingleCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${single.title}, ${single.duration}`}
      onPress={onPress}
      style={({ pressed }) => [styles.singleCard, { opacity: pressed ? 0.86 : 1 }]}
    >
      <Cover kind={single.kind} width={138} height={104} radius={13} />
      <Text style={styles.singleTitle}>{single.title}</Text>
      <Text style={styles.singleMeta}>{single.duration}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  singleCard: {
    width: 138,
  },
  singleTitle: {
    fontFamily: INTER_FACE['600'],
    fontSize: 14,
    color: BO.text,
    marginTop: 8,
  },
  singleMeta: {
    fontFamily: BO.sans,
    fontSize: 12,
    color: BO.textTer,
    marginTop: 2,
  },
});
