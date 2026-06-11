// Single lesson row in the Course lesson list — badge + title + duration
// + status indicator (UP NEXT / lock icon).

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Icon } from '../../theme/Icon';
import { LessonStatusBadge } from './LessonStatusBadge';
import type { Lesson } from '../Course';

interface CourseLessonRowProps {
  lesson: Lesson;
  /** 0-based — used for the badge label and the divider rule. */
  index: number;
  isLast: boolean;
  onOpen?: (lessonId: string) => void;
}

export function CourseLessonRow({ lesson, index, isLast, onOpen }: CourseLessonRowProps) {
  const isLocked = lesson.status === 'lock';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Lesson ${index + 1}, ${lesson.title}, ${lesson.duration}, ${
        lesson.status === 'done' ? 'completed' : (lesson.status === 'current' ? 'up next' : 'locked')
      }`}
      accessibilityState={{ disabled: isLocked }}
      disabled={isLocked}
      onPress={() => onOpen?.(lesson.id)}
      style={({ pressed }) => [
        styles.lessonRow,
        isLast ? null : styles.lessonRowDivider,
        { opacity: pressed && !isLocked ? 0.7 : 1 },
      ]}
    >
      <LessonStatusBadge status={lesson.status} index={index} />
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.lessonTitle,
            {
              color: isLocked ? BO.textTer : BO.text,
              fontWeight: isLocked ? '500' : '600',
            },
          ]}
        >
          {lesson.title}
        </Text>
        <Text style={styles.lessonDuration}>{lesson.duration}</Text>
      </View>
      {lesson.status === 'current' ? <Text style={styles.upNextLabel}>UP NEXT</Text> : null}
      {lesson.status === 'lock' ? (
        <Icon name="lock" size={15} color={BO.locked} strokeWidth={1.6} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
  },
  lessonRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: BO.line,
  },
  lessonTitle: {
    fontFamily: BO.sans,
    fontSize: 15.5,
  },
  lessonDuration: {
    fontFamily: BO.sans,
    fontSize: 12.5,
    color: BO.textTer,
    marginTop: 1,
  },
  upNextLabel: {
    fontFamily: BO.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.66,
    color: BO.primary,
  },
});
