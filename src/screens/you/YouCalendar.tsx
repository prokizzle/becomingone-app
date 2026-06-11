// "Last 5 weeks" calendar — weekday labels + grid of CalendarCells.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Sans } from '../../theme/primitives';
import { buildCalendar, WEEKDAY_LABELS } from '../youData';
import { CalendarCell } from './CalendarCell';

interface YouCalendarProps {
  totalSessions: number;
}

export function YouCalendar({ totalSessions }: YouCalendarProps) {
  const weeks = buildCalendar();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Eyebrow>Last 5 weeks</Eyebrow>
        <Sans size={11.5} color={BO.textTer}>
          {totalSessions} sessions
        </Sans>
      </View>
      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((d, i) => (
          <Text key={`${d}-${i}`} style={styles.weekdayLabel}>
            {d}
          </Text>
        ))}
      </View>
      <View style={styles.weekStack}>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.weekRow}>
            {week.map((cell, di) => (
              <CalendarCell key={di} cell={cell} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  weekdayRow: { flexDirection: 'row', gap: 7, marginBottom: 8 },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: BO.sans,
    fontSize: 10.5,
    fontWeight: '600',
    color: BO.textTer,
  },
  weekStack: { gap: 7 },
  weekRow: { flexDirection: 'row', gap: 7 },
});
