// Reflection — end-of-session bottom-sheet.
//
// Composes the reflection/* sub-components. Renders as a transparent
// modal stacked on the Player; the dim gradient at the top peeks the
// player through, and the sheet itself owns the surface background
// with rounded top corners.

import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Screen } from '../theme/primitives';
import type { Mood } from './reflectionMoods';
import { ReflectionHeading } from './reflection/ReflectionHeading';
import { ReflectionEntryBox } from './reflection/ReflectionEntryBox';
import { ReflectionMoodChips } from './reflection/ReflectionMoodChips';
import { ReflectionActions } from './reflection/ReflectionActions';

interface ReflectionProps {
  lessonId?: string;
  initialBody?: string;
  initialMoods?: readonly Mood[];
  onSave?: (payload: { body: string; moods: readonly Mood[] }) => void;
  onDismiss?: () => void;
}

export function Reflection({
  lessonId,
  initialBody = '',
  initialMoods = [],
  onSave,
  onDismiss,
}: ReflectionProps) {
  void lessonId;
  const insets = useSafeAreaInsets();
  const [body, setBody] = useState(initialBody);
  const [moods, setMoods] = useState<Set<Mood>>(new Set(initialMoods));

  const toggleMood = (mood: Mood) => {
    setMoods((prev) => {
      const next = new Set(prev);
      if (next.has(mood)) next.delete(mood);
      else next.add(mood);
      return next;
    });
  };

  const handleSave = () => {
    onSave?.({ body: body.trim(), moods: [...moods] });
    onDismiss?.();
  };

  return (
    <Screen bg="transparent">
      <LinearGradient
        colors={['rgba(41,31,25,0.10)', 'rgba(41,31,25,0)']}
        style={styles.backdrop}
        pointerEvents="none"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.sheetWrap, { paddingTop: insets.top + 22 }]}
      >
        <View style={styles.sheet}>
          <View style={styles.dragHandle} />
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <ReflectionHeading />
            <ReflectionEntryBox value={body} onChange={setBody} />
            <ReflectionMoodChips selected={moods} onToggle={toggleMood} />
            <ReflectionActions onSave={handleSave} onDismiss={onDismiss} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  sheetWrap: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    backgroundColor: BO.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: 'rgba(41,31,25,0.18)',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 18,
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: BO.surfaceSunk,
    alignSelf: 'center',
    marginTop: 10,
  },
});
