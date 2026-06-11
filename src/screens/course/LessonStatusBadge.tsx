// 34pt circular badge shown next to each lesson row in the Course screen.
//
// Lifted out of Course.tsx so the screen file stays a single component.
// Renders one of three states:
//   - done    → filled BO.success circle with a check icon
//   - current → filled BO.primary circle with a play icon
//   - lock    → outline circle with the 1-based lesson number

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Icon } from '../../theme/Icon';
import type { LessonStatus } from '../Course';

interface LessonStatusBadgeProps {
  status: LessonStatus;
  /** 0-based index — used to render the lesson number on locked rows. */
  index: number;
}

export function LessonStatusBadge({ status, index }: LessonStatusBadgeProps) {
  if (status === 'done') {
    return (
      <View style={[styles.badge, { backgroundColor: BO.success }]}>
        <Icon name="check" size={16} color="#fff" strokeWidth={2.2} />
      </View>
    );
  }
  if (status === 'current') {
    return (
      <View style={[styles.badge, { backgroundColor: BO.primary }]}>
        <Icon name="play" size={13} color="#fff" strokeWidth={2} />
      </View>
    );
  }
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: BO.line,
        },
      ]}
    >
      <Text style={styles.badgeLockedNumber}>{index + 1}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLockedNumber: {
    fontFamily: BO.sans,
    fontSize: 13,
    fontWeight: '600',
    color: BO.locked,
  },
});
