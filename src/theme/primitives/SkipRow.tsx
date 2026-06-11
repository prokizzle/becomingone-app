// Top-right "Skip" / "Not now" link used in onboarding flows.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../tokens';
import { INTER_FACE } from '../interFace';

interface SkipRowProps {
  label?: string;
  onPress?: () => void;
}

export function SkipRow({ label = 'Skip', onPress }: SkipRowProps) {
  return (
    <View style={styles.skipRow}>
      <Pressable accessibilityRole="link" onPress={onPress} hitSlop={10}>
        <Text style={styles.skipLabel}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  skipRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
  },
  skipLabel: {
    fontFamily: INTER_FACE['500'],
    fontSize: 13.5,
    color: BO.textTer,
  },
});
