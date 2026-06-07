// Home / Today — daily entry point
// Ported from becomingone/project/bo-screens-a.jsx::HomeScreen.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import type { CoverKind } from '../theme/tokens';
import { Cover, Eyebrow, INTER_FACE, PrimaryButton, Sans, Screen, Serif } from '../theme/primitives';
import { Icon } from '../theme/Icon';

export interface HomeContinueLesson {
  title: string;
  meta: string;
  coverKind: CoverKind;
}

interface HomeProps {
  // Display name for the greeting; defaults to a placeholder so the screen
  // renders something coherent before auth is wired up.
  displayName?: string;
  // Day number in the user's practice journey. Hardcoded today; wires to
  // the streak service when it exists.
  dayNumber?: number;
  // When omitted, the Continue row is hidden. When the global playback
  // store has a recently-played lesson, the route passes its snapshot.
  continueLesson?: HomeContinueLesson;
  onOpenSettings?: () => void;
  onOpenProfile?: () => void;
  onBeginSession?: () => void;
  onResumeContinue?: () => void;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const COURSE_TOTAL = 7;
const COURSE_DONE = 3;
const COURSE_CURRENT = 3; // index of "now"

function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Home({
  displayName,
  dayNumber = 12,
  continueLesson,
  onOpenSettings,
  onOpenProfile,
  onBeginSession,
  onResumeContinue,
}: HomeProps) {
  const insets = useSafeAreaInsets();
  const now = new Date();
  const weekday = WEEKDAYS[now.getDay()];
  const greeting = greetingFor(now.getHours());
  const name = displayName?.trim();

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 12 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top nav — gear + profile, no center title */}
        <View style={styles.nav}>
          <NavIconButton name="gear" onPress={onOpenSettings} accessibilityLabel="Settings" />
          <View style={{ flex: 1 }} />
          <NavIconButton name="person" onPress={onOpenProfile} accessibilityLabel="Profile" />
        </View>

        {/* Greeting block */}
        <View style={styles.greeting}>
          <Eyebrow>{weekday} · Day {dayNumber}</Eyebrow>
          <Serif size={30} style={{ marginTop: 10 }}>
            {name ? `${greeting},\n${name}.` : `${greeting}.`}
          </Serif>
          <Sans size={15} color={BO.textSec} style={{ marginTop: 12 }}>
            A little stillness is waiting. Take it slowly — there's nothing to get to.
          </Sans>
        </View>

        {/* Today's practice card */}
        <View style={styles.card}>
          <View style={styles.cardHero}>
            <Cover kind="partsWork" width="100%" height={172} radius={0} />
            <LinearGradient
              colors={['rgba(40,24,14,0.28)', 'transparent', 'transparent', 'rgba(40,24,14,0.32)']}
              locations={[0, 0.38, 0.64, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.cardTopLabel}>
              <Text style={styles.cardEyebrow}>TODAY'S PRACTICE</Text>
            </View>
            <View style={styles.cardBottom}>
              <Serif size={22} color="#fff" style={styles.cardTitle}>
                Meeting a Protector
              </Serif>
              <Text style={styles.cardDuration}>14 min</Text>
            </View>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.cardSubMeta}>FOUNDATIONS · LESSON {COURSE_CURRENT + 1} OF {COURSE_TOTAL}</Text>
            {/* Segmented progress bar */}
            <View style={styles.segmentRow}>
              {Array.from({ length: COURSE_TOTAL }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.segment,
                    {
                      backgroundColor:
                        i === COURSE_CURRENT
                          ? BO.primary
                          : i < COURSE_DONE
                            ? BO.success
                            : BO.surfaceSunk,
                    },
                  ]}
                />
              ))}
            </View>
            <View style={{ marginTop: 16 }}>
              <PrimaryButton icon="play" onPress={onBeginSession}>
                Begin session
              </PrimaryButton>
            </View>
          </View>
        </View>

        {/* Continue row — hidden until the user has played something */}
        {continueLesson ? (
          <View style={styles.continueWrap}>
            <Eyebrow>Continue</Eyebrow>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Resume ${continueLesson.title}`}
              onPress={onResumeContinue}
              disabled={!onResumeContinue}
              accessibilityState={{ disabled: !onResumeContinue }}
              style={({ pressed }) => [
                styles.continueRow,
                { opacity: !onResumeContinue ? 0.45 : pressed ? 0.85 : 1 },
              ]}
            >
              <Cover kind={continueLesson.coverKind} width={52} height={52} radius={12} />
              <View style={styles.continueText}>
                <Text style={styles.continueTitle}>{continueLesson.title}</Text>
                <Text style={styles.continueMeta}>{continueLesson.meta}</Text>
              </View>
              <Icon name="play.circle" size={30} color={BO.primary} strokeWidth={1.6} />
            </Pressable>
          </View>
        ) : null}

        {/* Note from your parts */}
        <View style={styles.noteWrap}>
          <View style={styles.noteCard}>
            <View style={styles.noteIcon}>
              <Icon name="sparkle" size={18} color={BO.primary} />
            </View>
            <View style={styles.noteBody}>
              <Eyebrow color={BO.primary}>From your system</Eyebrow>
              <Sans size={13.5} color={BO.textSec} style={{ marginTop: 5 }}>
                Your Manager has been working hard this week. A softening practice might help.
              </Sans>
            </View>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

// ── helpers ────────────────────────────────────────────────────────────

function NavIconButton({
  name,
  onPress,
  accessibilityLabel,
}: {
  name: 'gear' | 'person';
  onPress?: () => void;
  accessibilityLabel: string;
}) {
  const enabled = onPress != null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !enabled }}
      onPress={onPress}
      disabled={!enabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.navBtn,
        {
          backgroundColor: 'rgba(160,114,89,0.10)',
          opacity: !enabled ? 0.45 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <Icon name={name} size={20} color={BO.textSec} strokeWidth={1.7} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    minHeight: 48,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: { paddingHorizontal: 20, paddingTop: 14 },
  card: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: BO.surface,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: BO.line,
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 6,
  },
  cardHero: {
    position: 'relative',
    overflow: 'hidden',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  cardTopLabel: { position: 'absolute', top: 14, left: 16 },
  cardEyebrow: {
    fontFamily: INTER_FACE['700'],
    fontSize: 11,
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.92)',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardBottom: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 13,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitle: {
    maxWidth: 230,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  cardDuration: {
    fontFamily: INTER_FACE['600'],
    fontSize: 12,
    color: 'rgba(255,255,255,0.92)',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardBody: { padding: 16 },
  cardSubMeta: {
    fontFamily: INTER_FACE['600'],
    fontSize: 11.5,
    letterSpacing: 0.7,
    color: BO.textTer,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 12,
  },
  segment: { height: 6, flex: 1, borderRadius: 3 },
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
  noteWrap: { paddingHorizontal: 16, paddingTop: 22 },
  noteCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 15,
    borderRadius: 16,
    backgroundColor: 'rgba(160,114,89,0.07)',
    borderWidth: 1,
    borderColor: BO.line,
  },
  noteIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(160,114,89,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteBody: { flex: 1 },
});
