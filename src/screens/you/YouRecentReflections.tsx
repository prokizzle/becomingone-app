// "Recent Reflections" section — pressable list of past journal entries.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Serif } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';
import type { Reflection } from '../youData';

interface YouRecentReflectionsProps {
  reflections: readonly Reflection[];
  onOpenReflection?: (id: string) => void;
}

export function YouRecentReflections({ reflections, onOpenReflection }: YouRecentReflectionsProps) {
  if (reflections.length === 0) return null;
  return (
    <View style={styles.section}>
      <Eyebrow>Recent Reflections</Eyebrow>
      <View style={styles.reflectionList}>
        {reflections.map((r, i) => {
          const isLast = i === reflections.length - 1;
          return (
            <Pressable
              key={r.id}
              accessibilityRole="button"
              accessibilityLabel={`${r.weekday} reflection: ${r.body}`}
              onPress={() => onOpenReflection?.(r.id)}
              style={({ pressed }) => [
                styles.reflectionRow,
                isLast ? null : styles.reflectionDivider,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={styles.reflectionWeekday}>{r.weekday.toUpperCase()}</Text>
              <Serif size={14.5} italic color={BO.textSec} style={{ flex: 1 }}>
                “{r.body}”
              </Serif>
              <Icon name="chevron.right" size={16} color={BO.locked} strokeWidth={1.6} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20, paddingTop: 24 },
  reflectionList: { marginTop: 10 },
  reflectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
  },
  reflectionDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BO.line,
  },
  reflectionWeekday: {
    width: 38,
    fontFamily: BO.sans,
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: BO.textTer,
  },
});
