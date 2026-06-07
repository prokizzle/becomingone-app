// Stub renderer for tabs that haven't been built yet.
// Lifted into a shared component so each placeholder route stays a single import.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Eyebrow, Sans, Screen, Serif } from '../theme/primitives';

interface ComingSoonProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function ComingSoon({ eyebrow, title, subtitle }: ComingSoonProps) {
  const insets = useSafeAreaInsets();
  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Serif size={32} weight="500" style={{ marginTop: 14, textAlign: 'center' }}>
          {title}
        </Serif>
        {subtitle ? (
          <Sans size={15} color={BO.textSec} style={{ marginTop: 14, textAlign: 'center', paddingHorizontal: 12 }}>
            {subtitle}
          </Sans>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
});
