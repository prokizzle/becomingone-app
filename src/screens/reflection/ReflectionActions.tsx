// "Save reflection" + "Dismiss" actions at the bottom of the sheet.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { PrimaryButton } from '../../theme/primitives';

interface ReflectionActionsProps {
  onSave: () => void;
  onDismiss?: () => void;
}

export function ReflectionActions({ onSave, onDismiss }: ReflectionActionsProps) {
  return (
    <View style={styles.actions}>
      <PrimaryButton onPress={onSave}>Save reflection</PrimaryButton>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss without saving"
        onPress={onDismiss}
        hitSlop={8}
        style={({ pressed }) => [styles.dismissBtn, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text style={styles.dismissLabel}>Dismiss</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  dismissBtn: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  dismissLabel: {
    fontFamily: BO.sans,
    fontSize: 15,
    fontWeight: '500',
    color: BO.textTer,
  },
});
