// Reflection — end-of-session bottom-sheet
// Ported from becomingone/project/bo-screens-b.jsx::ReflectionScreen.
//
// Designed as a transparent modal stacked on top of the Player. The dimmed
// gradient at the top "peeks" the player through, the sheet itself owns the
// surface background with rounded top corners.

import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Chip, Eyebrow, PrimaryButton, Sans, Screen, Serif } from '../theme/primitives';

const MOOD_OPTIONS = [
  'Tender',
  'Clearer',
  'Tired',
  'Settled',
  'Curious',
  'Spacious',
] as const;
type Mood = (typeof MOOD_OPTIONS)[number];

interface ReflectionProps {
  lessonId?: string;
  initialBody?: string;
  initialMoods?: ReadonlyArray<Mood>;
  onSave?: (payload: { body: string; moods: ReadonlyArray<Mood> }) => void;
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
      if (next.has(mood)) {
        next.delete(mood);
      } else {
        next.add(mood);
      }
      return next;
    });
  };

  const handleSave = () => {
    onSave?.({ body: body.trim(), moods: Array.from(moods) });
    onDismiss?.();
  };

  return (
    <Screen bg="transparent">
      {/* Dim peek of the player behind the sheet */}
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
            {/* Heading */}
            <View style={styles.heading}>
              <Eyebrow>After the meditation</Eyebrow>
              <Serif size={28} italic={false} weight="500" style={{ marginTop: 10 }}>
                What came up for you?
              </Serif>
              <Sans size={14} color={BO.textSec} style={{ marginTop: 10, lineHeight: 14 * 1.5 }}>
                There's no wrong answer. A few words is plenty. This stays just for you.
              </Sans>
            </View>

            {/* Entry box */}
            <View style={styles.entryBox}>
              <TextInput
                value={body}
                onChangeText={setBody}
                multiline
                placeholder="I noticed…"
                placeholderTextColor={BO.textTer}
                style={styles.entryInput}
                accessibilityLabel="Reflection entry"
                selectionColor={BO.primary}
                textAlignVertical="top"
              />
            </View>

            {/* Mood chips */}
            <View style={styles.moodSection}>
              <Eyebrow>How do you feel now?</Eyebrow>
              <View style={styles.moodRow}>
                {MOOD_OPTIONS.map((mood) => (
                  <Chip key={mood} active={moods.has(mood)} onPress={() => toggleMood(mood)}>
                    {mood}
                  </Chip>
                ))}
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <PrimaryButton onPress={handleSave}>Save reflection</PrimaryButton>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Dismiss without saving"
                onPress={onDismiss}
                hitSlop={8}
                style={({ pressed }) => [styles.dismissBtn, { opacity: pressed ? 0.6 : 1 }]}
              >
                <Text style={styles.dismissLabel}>Dismiss</Text>
              </Pressable>
            </View>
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
  heading: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  entryBox: {
    marginHorizontal: 18,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: BO.bg,
    borderWidth: 1,
    borderColor: BO.line,
    minHeight: 120,
  },
  entryInput: {
    fontFamily: BO.serif,
    fontSize: 15.5,
    lineHeight: 15.5 * 1.6,
    color: BO.text,
    minHeight: 88,
    padding: 0,
  },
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
  actions: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  dismissBtn: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  dismissLabel: {
    fontFamily: BO.sans,
    fontSize: 15,
    fontWeight: '500',
    color: BO.textTer,
  },
});
