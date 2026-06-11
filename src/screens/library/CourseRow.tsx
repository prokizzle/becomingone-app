// Single course row rendered inside the Library tab.
//
// Lifted out of Library.tsx so the screen file stays a single component.
// Owns its own StyleSheet for the row layout, progress chip, and locked
// chip so Library.tsx doesn't have to thread shared style objects.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import {
  Cover,
  INTER_FACE,
  ProgressBar,
  Sans,
  Serif,
} from '../../theme/primitives';
import { Icon } from '../../theme/Icon';
import type { LibraryCourse } from '../Library';

interface CourseRowProps {
  course: LibraryCourse;
  onPress?: () => void;
}

export function CourseRow({ course, onPress }: CourseRowProps) {
  const isCurrent = course.current === true;
  const isLocked = course.locked === true;
  const started = !isLocked && course.done > 0;

  const statusLabel = isLocked
    ? 'Locked. Complete the previous course to unlock.'
    : (started
      ? `${course.done} of ${course.total} complete`
      : 'Not started');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${course.title}. ${course.meta}. ${statusLabel}`}
      accessibilityState={{ disabled: isLocked }}
      onPress={onPress}
      disabled={isLocked}
      style={({ pressed }) => [
        styles.courseRow,
        {
          backgroundColor: isCurrent ? BO.surface : 'transparent',
          borderWidth: isCurrent ? 0.5 : 1,
          borderColor: BO.line,
          shadowOpacity: isCurrent ? 1 : 0,
          opacity: isLocked ? 0.55 : (pressed ? 0.92 : 1),
        },
      ]}
    >
      <Cover kind={course.kind} width={92} height={92} radius={13} />
      <View style={styles.courseBody}>
        <View>
          <Serif size={19} italic={false} weight="500" color={isCurrent ? BO.text : BO.textSec}>
            {course.title}
          </Serif>
          <Sans size={12.5} color={BO.textTer} style={{ marginTop: 3 }}>
            {course.meta}
          </Sans>
        </View>
        {isLocked ? (
          <View style={styles.courseLockedRow}>
            <Icon name="lock" size={13} color={BO.locked} strokeWidth={1.6} />
            <Sans size={12} color={BO.textTer}>
              Locked
            </Sans>
          </View>
        ) : (started ? (
          <View style={styles.courseProgressRow}>
            <ProgressBar value={course.done / course.total} />
            <Text style={styles.courseProgressLabel}>
              {course.done}/{course.total}
            </Text>
          </View>
        ) : (
          <View style={styles.courseLockedRow}>
            <Icon name="lock" size={13} color={BO.locked} strokeWidth={1.6} />
            <Sans size={12} color={BO.textTer}>
              Not started
            </Sans>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  courseRow: {
    flexDirection: 'row',
    gap: 14,
    padding: 11,
    borderRadius: 18,
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 22,
    elevation: 2,
  },
  courseBody: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  courseProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 10,
  },
  courseProgressLabel: {
    fontFamily: INTER_FACE['600'],
    fontSize: 11.5,
    color: BO.textSec,
  },
  courseLockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
});
