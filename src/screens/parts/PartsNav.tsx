// Top nav row of the Parts tab — heading-only.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Serif } from '../../theme/primitives';

export function PartsNav() {
  return (
    <View style={styles.nav}>
      <Serif size={22} italic={false} weight="600">
        Your Parts
      </Serif>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 10,
    minHeight: 48,
  },
});
