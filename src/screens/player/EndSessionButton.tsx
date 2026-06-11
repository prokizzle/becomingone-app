// "End session" link at the bottom of the Player.
//
// Distinct from the chevron-down nav button which just dismisses the
// modal but keeps audio playing in the background — this explicitly
// stops the session.

import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BO } from '../../theme/tokens';

interface EndSessionButtonProps {
  onPress: () => void;
}

export function EndSessionButton({ onPress }: EndSessionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="End this session"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.endSessionBtn, { opacity: pressed ? 0.55 : 1 }]}
    >
      <Text style={styles.endSessionLabel}>End session</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  endSessionBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  endSessionLabel: {
    fontFamily: BO.sans,
    fontSize: 13.5,
    fontWeight: '500',
    color: BO.textTer,
  },
});
