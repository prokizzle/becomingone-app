// "Your system is here" — empty state when no parts have been named.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Sans, Serif } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';

export function PartsEmptyState() {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyBadge}>
        <Icon name="sparkle" size={22} color={BO.primary} strokeWidth={1.6} />
      </View>
      <Serif size={20} italic={false} weight="500" style={{ textAlign: 'center', marginTop: 14 }}>
        Your system is here.
      </Serif>
      <Sans size={14} color={BO.textSec} style={styles.emptyBody}>
        Parts emerge as you sit with them. Stay curious — there is no rush.
      </Sans>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { paddingHorizontal: 20, paddingTop: 16, alignItems: 'center' },
  emptyBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(160,114,89,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBody: { textAlign: 'center', paddingHorizontal: 20, marginTop: 10 },
});
