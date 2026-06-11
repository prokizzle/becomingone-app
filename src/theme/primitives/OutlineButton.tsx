// Outline variant of PrimaryButton — used for secondary actions.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BO } from '../tokens';
import { INTER_FACE } from '../interFace';

interface OutlineButtonProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function OutlineButton({ children, onPress, style }: OutlineButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.outlineButton, { opacity: pressed ? 0.86 : 1 }, style]}
    >
      <Text style={styles.outlineButtonLabel}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outlineButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: BO.primary,
  },
  outlineButtonLabel: {
    color: BO.text,
    fontFamily: INTER_FACE['600'],
    fontSize: 16.5,
  },
});
