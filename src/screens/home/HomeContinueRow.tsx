// Resume-in-progress row on the Home screen. Hidden whenever the
// playback store has no in-flight lesson — the parent passes
// `undefined` for `lesson` in that case.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Cover, Eyebrow, INTER_FACE } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';
import type { HomeContinueLesson } from '../Home';

interface HomeContinueRowProps {
  lesson?: HomeContinueLesson;
  onResume?: () => void;
}

export function HomeContinueRow({ lesson, onResume }: HomeContinueRowProps) {
  if (!lesson) return null;

  return (
    <View style={styles.continueWrap}>
      <Eyebrow>Continue</Eyebrow>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Resume ${lesson.title}`}
        onPress={onResume}
        disabled={!onResume}
        accessibilityState={{ disabled: !onResume }}
        style={({ pressed }) => [
          styles.continueRow,
          { opacity: onResume ? (pressed ? 0.85 : 1) : 0.45 },
        ]}
      >
        <Cover kind={lesson.coverKind} width={52} height={52} radius={12} />
        <View style={styles.continueText}>
          <Text style={styles.continueTitle}>{lesson.title}</Text>
          <Text style={styles.continueMeta}>{lesson.meta}</Text>
        </View>
        <Icon name="play.circle" size={30} color={BO.primary} strokeWidth={1.6} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  continueWrap: { paddingHorizontal: 20, paddingTop: 24 },
  continueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginTop: 12,
  },
  continueText: { flex: 1 },
  continueTitle: {
    fontFamily: INTER_FACE['600'],
    fontSize: 15,
    color: BO.text,
  },
  continueMeta: {
    fontFamily: INTER_FACE['400'],
    fontSize: 12.5,
    color: BO.textTer,
    marginTop: 2,
  },
});
