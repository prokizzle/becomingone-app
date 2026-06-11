// "Today's Practice" card — cover hero with title + duration, course
// label + segmented progress bar, and the Begin Session CTA.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BO } from '../../theme/tokens';
import { Cover, INTER_FACE, PrimaryButton, Serif } from '../../theme/primitives';
import type { HomeTodayPractice } from '../Home';

interface HomeTodayCardProps {
  practice?: HomeTodayPractice;
  onBeginSession?: () => void;
}

function segmentColor(index: number, done: number, current: number): string {
  if (index < done) return BO.success;
  if (index === current) return BO.primary;
  return BO.surfaceSunk;
}

export function HomeTodayCard({ practice, onBeginSession }: HomeTodayCardProps) {
  const courseTotal = practice?.lessonsTotal ?? 0;
  const courseDone = practice?.lessonsDone ?? 0;
  const courseCurrent = practice?.lessonIndex ?? 0;

  return (
    <View style={styles.card}>
      <View style={styles.cardHero}>
        <Cover kind={practice?.coverKind ?? 'grounding'} width="100%" height={172} radius={0} />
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
            {practice?.title ?? '…'}
          </Serif>
          <Text style={styles.cardDuration}>{practice?.durationLabel ?? ''}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardSubMeta}>
          {practice
            ? `${practice.courseTitle.toUpperCase()} · LESSON ${courseCurrent + 1} OF ${courseTotal}`
            : ' '}
        </Text>
        {courseTotal > 0 ? (
          <View style={styles.segmentRow}>
            {Array.from({ length: courseTotal }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.segment,
                  { backgroundColor: segmentColor(i, courseDone, courseCurrent) },
                ]}
              />
            ))}
          </View>
        ) : null}
        <View style={{ marginTop: 16 }}>
          <PrimaryButton icon="play" onPress={onBeginSession}>
            Begin session
          </PrimaryButton>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
