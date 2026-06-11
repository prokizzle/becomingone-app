// Description + thin progress bar beneath the course hero.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { ProgressBar, Sans } from '../../theme/primitives';

interface CourseProgressProps {
  description: string;
  doneCount: number;
  totalLessons: number;
}

export function CourseProgress({ description, doneCount, totalLessons }: CourseProgressProps) {
  const progress = totalLessons > 0 ? doneCount / totalLessons : 0;
  return (
    <View style={styles.body}>
      <Sans size={14.5} color={BO.textSec} style={{ lineHeight: 14.5 * 1.55 }}>
        {description}
      </Sans>
      <View style={styles.progressRow}>
        <ProgressBar value={progress} />
        <Text style={styles.progressLabel}>
          {doneCount} of {totalLessons}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 4 },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 18,
  },
  progressLabel: {
    fontFamily: BO.sans,
    fontSize: 12,
    fontWeight: '600',
    color: BO.textSec,
  },
});
