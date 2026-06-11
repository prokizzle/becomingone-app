// Theme filter pill used in scrollable rows.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BO } from '../tokens';
import { INTER_FACE } from '../interFace';

interface ChipProps {
  children: ReactNode;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Chip({ children, active = false, onPress, style }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? BO.primary : 'transparent',
          borderColor: active ? 'transparent' : BO.line,
          opacity: pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.chipLabel, { color: active ? '#fff' : BO.textSec }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 999,
    borderWidth: 1.5,
    alignSelf: 'flex-start',
  },
  chipLabel: {
    fontFamily: INTER_FACE['600'],
    fontSize: 13.5,
  },
});
