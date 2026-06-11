// Reflection sheet heading — "After the meditation" eyebrow + question
// + standing copy.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Sans, Serif } from '../../theme/primitives';

export function ReflectionHeading() {
  return (
    <View style={styles.heading}>
      <Eyebrow>After the meditation</Eyebrow>
      <Serif size={28} italic={false} weight="500" style={{ marginTop: 10 }}>
        What came up for you?
      </Serif>
      <Sans size={14} color={BO.textSec} style={{ marginTop: 10, lineHeight: 14 * 1.5 }}>
        There's no wrong answer. A few words is plenty. This stays just for you.
      </Sans>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
});
