// Onboarding progress dots — active = wide pill, inactive = small circle.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../tokens';

interface DotsProps {
  total?: number;
  active?: number;
}

export function Dots({ total = 6, active = 0 }: DotsProps) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === active ? 22 : 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: i === active ? BO.primary : BO.surfaceSunk,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
  },
});
