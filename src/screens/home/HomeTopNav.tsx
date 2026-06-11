// Settings + Profile top-nav row at the top of the Home / Today tab.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavBtn } from '../../theme/primitives';

interface HomeTopNavProps {
  onOpenSettings?: () => void;
  onOpenProfile?: () => void;
}

export function HomeTopNav({ onOpenSettings, onOpenProfile }: HomeTopNavProps) {
  return (
    <View style={styles.nav}>
      <NavBtn name="gear" onPress={onOpenSettings} accessibilityLabel="Settings" />
      <View style={{ flex: 1 }} />
      <NavBtn name="person" onPress={onOpenProfile} accessibilityLabel="Profile" />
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
