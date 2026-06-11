// Back-15 / play-pause / forward-15 row beneath the scrubber.

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Icon } from '../../theme/Icon';
import { TransportSecondary } from './TransportSecondary';

interface TransportControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export function TransportControls({ isPlaying, onTogglePlay }: TransportControlsProps) {
  return (
    <View style={styles.transport}>
      <TransportSecondary name="back15" accessibilityLabel="Skip back 15 seconds" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        onPress={onTogglePlay}
        style={({ pressed }) => [styles.playBtn, { opacity: pressed ? 0.85 : 1 }]}
      >
        <Icon name={isPlaying ? 'pause' : 'play'} size={28} color="#fff" strokeWidth={2} />
      </Pressable>
      <TransportSecondary name="fwd15" accessibilityLabel="Skip forward 15 seconds" />
    </View>
  );
}

const styles = StyleSheet.create({
  transport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
    paddingTop: 22,
  },
  playBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: BO.text,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 22,
    elevation: 10,
  },
});
