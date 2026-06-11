// Top nav of the Library tab — serif title on the left, search icon
// on the right.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavBtn, Serif } from '../../theme/primitives';

interface LibraryNavProps {
  onOpenSearch?: () => void;
}

export function LibraryNav({ onOpenSearch }: LibraryNavProps) {
  return (
    <View style={styles.nav}>
      <Serif size={22} italic={false} weight="600">
        Library
      </Serif>
      <View style={{ flex: 1 }} />
      <NavBtn name="search" onPress={onOpenSearch} accessibilityLabel="Search" />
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
    gap: 12,
  },
});
