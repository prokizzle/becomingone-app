// "From your system" card — small editorial nudge at the bottom of
// Home. Static copy today; will be wired to the parts engine later.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Sans } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';

export function HomeNoteCard() {
  return (
    <View style={styles.noteWrap}>
      <View style={styles.noteCard}>
        <View style={styles.noteIcon}>
          <Icon name="sparkle" size={18} color={BO.primary} />
        </View>
        <View style={styles.noteBody}>
          <Eyebrow color={BO.primary}>From your system</Eyebrow>
          <Sans size={13.5} color={BO.textSec} style={{ marginTop: 5 }}>
            Your Manager has been working hard this week. A softening practice might help.
          </Sans>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  noteWrap: { paddingHorizontal: 16, paddingTop: 22 },
  noteCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 15,
    borderRadius: 16,
    backgroundColor: 'rgba(160,114,89,0.07)',
    borderWidth: 1,
    borderColor: BO.line,
  },
  noteIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(160,114,89,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteBody: { flex: 1 },
});
