// Skip-back/skip-forward icon in the Player transport row.

import React from 'react';
import { Pressable } from 'react-native';
import { BO } from '../../theme/tokens';
import { Icon } from '../../theme/Icon';

interface TransportSecondaryProps {
  name: 'back15' | 'fwd15';
  accessibilityLabel: string;
  onPress?: () => void;
}

export function TransportSecondary({
  name,
  accessibilityLabel,
  onPress,
}: TransportSecondaryProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      <Icon name={name} size={30} color={BO.textSec} strokeWidth={1.6} />
    </Pressable>
  );
}
