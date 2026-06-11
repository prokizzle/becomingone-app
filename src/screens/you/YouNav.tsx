// Top nav row of the You / Profile tab — settings on the left, add on
// the right.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavBtn } from '../../theme/primitives';

interface YouNavProps {
  onOpenSettings?: () => void;
  onAdd?: () => void;
}

export function YouNav({ onOpenSettings, onAdd }: YouNavProps) {
  return (
    <View style={styles.nav}>
      <NavBtn name="gear" onPress={onOpenSettings} accessibilityLabel="Settings" />
      <View style={{ flex: 1 }} />
      <NavBtn name="plus" onPress={onAdd} accessibilityLabel="Add a new session" />
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    minHeight: 48,
  },
});
