// Quiet footer line — "Names emerge in sessions…".

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Sans } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';

export function PartsFooterHint() {
  return (
    <View style={styles.footerHint}>
      <Icon name="leaf" size={14} color={BO.textTer} strokeWidth={1.6} />
      <Sans size={12.5} color={BO.textTer} style={{ flex: 1 }}>
        Names emerge in sessions. New parts will appear here as you meet them.
      </Sans>
    </View>
  );
}

const styles = StyleSheet.create({
  footerHint: {
    paddingHorizontal: 22,
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
});
