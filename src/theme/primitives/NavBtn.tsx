// Round icon button used in screen top-nav rows.

import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { BO } from '../tokens';
import type { IconName } from '../Icon';
import { Icon } from '../Icon';

interface NavBtnProps {
  name: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
}

export function NavBtn({ name, onPress, accessibilityLabel }: NavBtnProps) {
  const enabled = onPress != null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !enabled }}
      onPress={onPress}
      disabled={!enabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.navBtn,
        {
          backgroundColor: 'rgba(160,114,89,0.10)',
          opacity: enabled ? (pressed ? 0.7 : 1) : 0.45,
        },
      ]}
    >
      <Icon name={name} size={20} color={BO.textSec} strokeWidth={1.7} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
