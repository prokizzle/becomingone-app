// Mood chip row — multi-select pills for the reflection sheet.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Eyebrow } from '../../theme/primitives';
import { MOOD_OPTIONS, type Mood } from '../reflectionMoods';

interface ReflectionMoodChipsProps {
  selected: ReadonlySet<Mood>;
  onToggle: (mood: Mood) => void;
}

export function ReflectionMoodChips({ selected, onToggle }: ReflectionMoodChipsProps) {
  return (
    <View style={styles.moodSection}>
      <Eyebrow>How do you feel now?</Eyebrow>
      <View style={styles.moodRow}>
        {MOOD_OPTIONS.map((mood) => (
          <Chip key={mood} active={selected.has(mood)} onPress={() => onToggle(mood)}>
            {mood}
          </Chip>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  moodSection: {
    paddingHorizontal: 22,
    paddingTop: 20,
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginTop: 12,
  },
});
