// 5 · Rhythm — daily commitment (time-of-day · reminder time · minutes/day)
// Ported from bo-onboarding.jsx::OnbRhythm.

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../../theme/tokens';
import { Dots, Eyebrow, PrimaryButton, Sans, Screen, Serif, SkipRow } from '../../theme/primitives';
import { Icon, IconName } from '../../theme/Icon';

export interface RhythmShape {
  timeOfDay: string;
  reminderTime: string;
  minutes: number;
}

interface RhythmProps {
  initialRhythm?: RhythmShape | null;
  onContinue: (rhythm: RhythmShape) => void;
  onSkip?: (rhythm: RhythmShape) => void;
}

const TIMES_OF_DAY: Array<[string, IconName]> = [
  ['Morning', 'sun'],
  ['Midday', 'wave'],
  ['Evening', 'moon'],
];
const MINUTES = [5, 10, 15, 20];

export function Rhythm({ initialRhythm, onContinue, onSkip }: RhythmProps) {
  const insets = useSafeAreaInsets();
  const [timeOfDay, setTimeOfDay] = useState(initialRhythm?.timeOfDay ?? 'Morning');
  const [minutes, setMinutes] = useState(initialRhythm?.minutes ?? 5);
  // static placeholder; real picker comes later. Honors prior rhythm if any.
  const reminderTime = initialRhythm?.reminderTime ?? '7:30 AM';

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 22 }]}>
        <SkipRow label="Not now" onPress={() => onSkip?.({ timeOfDay, reminderTime, minutes })} />

        <View style={styles.header}>
          <Eyebrow>A gentle rhythm</Eyebrow>
          <Serif size={28} weight="500" style={{ marginTop: 10, lineHeight: 34 }}>
            When works best for you?
          </Serif>
          <Sans size={14.5} color={BO.textSec} style={{ marginTop: 10 }}>
            We'll send one quiet reminder. You can change it anytime.
          </Sans>
        </View>

        {/* time of day */}
        <View style={styles.timeRow}>
          {TIMES_OF_DAY.map(([label, icon]) => {
            const on = label === timeOfDay;
            return (
              <Pressable
                key={label}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={label}
                onPress={() => setTimeOfDay(label)}
                style={({ pressed }) => [
                  styles.timeChip,
                  on
                    ? { backgroundColor: BO.surface, borderColor: BO.primary, borderWidth: 1.5 }
                    : { borderColor: BO.line, borderWidth: 1 },
                  pressed ? { opacity: 0.85 } : null,
                ]}
              >
                <Icon name={icon} size={24} color={on ? BO.primary : BO.textTer} strokeWidth={1.7} style={{ alignSelf: 'center' }} />
                <Text style={[styles.timeLabel, { color: on ? BO.text : BO.textTer }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* reminder time pill */}
        <View style={styles.reminderRow}>
          <View style={styles.reminderPill}>
            <View style={styles.reminderLeft}>
              <Icon name="clock" size={19} color={BO.textSec} strokeWidth={1.7} />
              <Text style={styles.reminderLabel}>Reminder time</Text>
            </View>
            <Text style={styles.reminderTime}>{reminderTime}</Text>
          </View>
        </View>

        {/* daily minutes */}
        <View style={styles.minutesWrap}>
          <Eyebrow>A few minutes a day</Eyebrow>
          <View style={styles.minutesRow}>
            {MINUTES.map((m) => {
              const on = m === minutes;
              return (
                <Pressable
                  key={m}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${m} minutes`}
                  onPress={() => setMinutes(m)}
                  style={({ pressed }) => [
                    styles.minuteChip,
                    on ? { backgroundColor: BO.primary } : { borderColor: BO.line, borderWidth: 1.5 },
                    pressed ? { opacity: 0.85 } : null,
                  ]}
                >
                  <Text style={[styles.minuteValue, { color: on ? '#fff' : BO.textSec }]}>{m}</Text>
                  <Text style={[styles.minuteUnit, { color: on ? 'rgba(255,255,255,0.8)' : BO.textTer }]}>min</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.footer}>
          <Dots total={6} active={4} />
          <PrimaryButton icon="check" onPress={() => onContinue({ timeOfDay, reminderTime, minutes })} style={{ marginTop: 20 }}>
            Set my rhythm
          </PrimaryButton>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 26, paddingTop: 16 },
  timeRow: { flexDirection: 'row', paddingHorizontal: 22, paddingTop: 22, gap: 10 },
  timeChip: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 6,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(41,31,25,0.07)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 2,
  },
  timeLabel: { fontFamily: BO.sans, fontSize: 13.5, fontWeight: '600', marginTop: 9 },
  reminderRow: { paddingHorizontal: 22, paddingTop: 14 },
  reminderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: BO.surface,
    borderWidth: 0.5,
    borderColor: BO.line,
  },
  reminderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reminderLabel: { fontFamily: BO.sans, fontSize: 15, fontWeight: '500', color: BO.text },
  reminderTime: { fontFamily: BO.serif, fontSize: 18, fontWeight: '600', color: BO.text, fontVariant: ['tabular-nums'] },
  minutesWrap: { paddingHorizontal: 26, paddingTop: 24 },
  minutesRow: { flexDirection: 'row', gap: 9, marginTop: 12 },
  minuteChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minuteValue: { fontFamily: BO.serif, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  minuteUnit: { fontFamily: BO.sans, fontSize: 11, marginTop: 2 },
  footer: { paddingHorizontal: 22 },
});
