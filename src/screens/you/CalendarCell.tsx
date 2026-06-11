// Single 1x1 square in the "Last 5 weeks" calendar grid.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import type { DayCell } from '../youData';

interface CalendarCellProps {
  cell: DayCell;
}

function backgroundFor(cell: DayCell): string {
  if (cell.today) return 'transparent';
  if (cell.done) return BO.primary;
  if (cell.future) return 'transparent';
  return BO.surfaceSunk;
}

function borderWidthFor(cell: DayCell): number {
  if (cell.today) return 2;
  if (cell.future) return 1;
  return 0;
}

export function CalendarCell({ cell }: CalendarCellProps) {
  const bg = backgroundFor(cell);
  const borderWidth = borderWidthFor(cell);
  const borderColor = cell.today ? BO.text : BO.line;
  return (
    <View
      style={[
        styles.calendarCell,
        { backgroundColor: bg, borderWidth, borderColor },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  calendarCell: { flex: 1, aspectRatio: 1, borderRadius: 8 },
});
