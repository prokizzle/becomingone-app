// Filled CTA button — dark espresso or terracotta with white label.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BO } from '../tokens';
import type { IconName } from '../Icon';
import { Icon } from '../Icon';
import { INTER_FACE } from '../interFace';

interface PrimaryButtonProps {
  children: ReactNode;
  icon?: IconName;
  dark?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({
  children,
  icon,
  dark = true,
  onPress,
  style,
}: PrimaryButtonProps) {
  const enabled = Boolean(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !enabled }}
      onPress={onPress}
      disabled={!enabled}
      style={({ pressed }) => [
        styles.primaryButton,
        {
          backgroundColor: dark ? BO.text : BO.primary,
          shadowColor: dark ? 'rgba(41,31,25,0.22)' : 'rgba(160,114,89,0.30)',
          opacity: enabled ? (pressed ? 0.86 : 1) : 0.45,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={18} color="#fff" strokeWidth={2} /> : null}
      <Text style={styles.primaryButtonLabel}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 6,
  },
  primaryButtonLabel: {
    color: '#fff',
    fontFamily: INTER_FACE['600'],
    fontSize: 16.5,
  },
});
