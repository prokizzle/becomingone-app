// Ambient sound pill — rain / river / etc layered under the meditation.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Icon } from '../../theme/Icon';

interface AmbientToggleProps {
  label: string;
  isOn: boolean;
  onToggle: () => void;
}

export function AmbientToggle({ label, isOn, onToggle }: AmbientToggleProps) {
  return (
    <View style={styles.ambientWrap}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: isOn }}
        accessibilityLabel={`${label} ambient sound`}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.ambientPill,
          {
            backgroundColor: isOn ? 'rgba(160,114,89,0.14)' : 'transparent',
            borderColor: isOn ? BO.primary : BO.line,
            opacity: pressed ? 0.78 : 1,
          },
        ]}
      >
        <Icon name="wave" size={15} color={isOn ? BO.primary : BO.textTer} strokeWidth={1.7} />
        <Text style={[styles.ambientLabel, { color: isOn ? BO.text : BO.textSec }]}>{label}</Text>
        <View
          style={[
            styles.ambientDot,
            { backgroundColor: isOn ? BO.success : BO.surfaceSunk },
          ]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  ambientWrap: {
    paddingHorizontal: 22,
    paddingTop: 14,
    alignItems: 'flex-start',
  },
  ambientPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  ambientLabel: {
    fontFamily: BO.sans,
    fontSize: 12.5,
    fontWeight: '600',
  },
  ambientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
