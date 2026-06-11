// RN fallback for GlassButton. Used on Android (and Web) where @expo/ui's
// SwiftUI bridge is not available. Semi-opaque white + hairline border —
// no real backdrop blur (RN ships none in core).

import { Pressable, StyleSheet } from 'react-native';
import type { IconName } from './Icon';
import { Icon } from './Icon';

export interface GlassButtonProps {
  name: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  iconColor?: string;
}

export function GlassButton({
  name,
  onPress,
  accessibilityLabel,
  size = 38,
  iconSize = 18,
  iconColor = '#fff',
}: GlassButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.glassButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <Icon name={name} size={iconSize} color={iconColor} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  glassButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: 'rgba(40,24,14,0.18)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 3,
  },
});
