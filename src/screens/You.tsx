// You / Profile — calendar + streak + recent reflections
// Ported from becomingone/project/bo-screens-c.jsx::ProfileScreen.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Cover, Eyebrow, NavBtn, Sans, Screen, Serif } from '../theme/primitives';
import { Icon } from '../theme/Icon';
import { buildCalendar, RECENT_REFLECTIONS, STATS, WEEKDAY_LABELS, type DayCell, type Reflection } from './youData';

export type { Reflection };

interface YouProps {
  displayName?: string;
  joinedSince?: string;
  totalSessions?: number;
  recentReflections?: ReadonlyArray<Reflection>;
  onOpenSettings?: () => void;
  onAdd?: () => void;
  onOpenReflection?: (id: string) => void;
}

export function You({
  recentReflections,
  displayName = 'Friend',
  joinedSince = 'March',
  totalSessions = 21,
  onOpenSettings,
  onAdd,
  onOpenReflection,
}: YouProps) {
  const insets = useSafeAreaInsets();
  const weeks = buildCalendar();

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 28 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.nav}>
          <NavBtn name="gear" onPress={onOpenSettings} accessibilityLabel="Settings" />
          <View style={{ flex: 1 }} />
          <NavBtn name="plus" onPress={onAdd} accessibilityLabel="Add a new session" />
        </View>

        <View style={styles.profileRow}>
          <Cover kind="selfEnergy" width={58} height={58} radius={29} />
          <View style={{ flex: 1 }}>
            <Serif size={26} italic={false} weight="600">
              {displayName}
            </Serif>
            <Sans size={12.5} weight="500" color={BO.textTer} style={{ marginTop: 2 }}>
              On BecomingOne since {joinedSince}
            </Sans>
          </View>
        </View>

        <View style={styles.statRow}>
          {STATS.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Icon name={stat.icon} size={19} color={BO.primary} strokeWidth={1.7} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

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

        {(() => {
          const source = recentReflections ?? RECENT_REFLECTIONS;
          if (source.length === 0) return null;
          return (
        <View style={styles.section}>
          <Eyebrow>Recent Reflections</Eyebrow>
          <View style={styles.reflectionList}>
            {source.map((r, i) => {
              const isLast = i === source.length - 1;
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
        })()}
      </ScrollView>
    </Screen>
  );
}

function CalendarCell({ cell }: { cell: DayCell }) {
  const bg = cell.today ? 'transparent' : cell.done ? BO.primary : cell.future ? 'transparent' : BO.surfaceSunk;
  const borderWidth = cell.today ? 2 : cell.future ? 1 : 0;
  const borderColor = cell.today ? BO.text : BO.line;
  return (
    <View
      style={[
        styles.calendarCell,
        {
          backgroundColor: bg,
          borderWidth,
          borderColor,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 6, minHeight: 48 },
  profileRow: { paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', alignItems: 'center', gap: 14 },
  statRow: { paddingHorizontal: 16, paddingTop: 22, flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, paddingVertical: 15, paddingHorizontal: 8, borderRadius: 16, backgroundColor: BO.surface, borderWidth: 0.5, borderColor: BO.line, alignItems: 'center', shadowColor: 'rgba(41,31,25,0.06)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 2 },
  statValue: { fontFamily: BO.serif, fontSize: 26, fontWeight: '600', color: BO.text, marginTop: 7, fontVariant: ['tabular-nums'] },
  statLabel: { fontFamily: BO.sans, fontSize: 11, color: BO.textTer, marginTop: 2 },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
  weekdayRow: { flexDirection: 'row', gap: 7, marginBottom: 8 },
  weekdayLabel: { flex: 1, textAlign: 'center', fontFamily: BO.sans, fontSize: 10.5, fontWeight: '600', color: BO.textTer },
  weekStack: { gap: 7 },
  weekRow: { flexDirection: 'row', gap: 7 },
  calendarCell: { flex: 1, aspectRatio: 1, borderRadius: 8 },
  reflectionList: { marginTop: 10 },
  reflectionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  reflectionDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: BO.line },
  reflectionWeekday: { width: 38, fontFamily: BO.sans, fontSize: 11.5, fontWeight: '700', letterSpacing: 0.7, color: BO.textTer },
});
