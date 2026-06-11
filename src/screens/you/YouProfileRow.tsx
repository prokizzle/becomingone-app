// Avatar + name + "On BecomingOne since X" line.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Cover, Sans, Serif } from '../../theme/primitives';

interface YouProfileRowProps {
  displayName: string;
  joinedSince: string;
}

export function YouProfileRow({ displayName, joinedSince }: YouProfileRowProps) {
  return (
    <View style={styles.profileRow}>
      <Cover kind="selfEnergy" width={58} height={58} radius={29} />
      <View style={{ flex: 1 }}>
        <Serif size={26} italic={false} weight="600">
          {displayName}
        </Serif>
        <Sans size={12.5} weight="500" color={BO.textTer} style={{ marginTop: 2 }}>
          On BecomingOne since {joinedSince}
        </Sans>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    paddingHorizontal: 20,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
});
