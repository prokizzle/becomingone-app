// Course detail — hero + lesson list
// Ported from becomingone/project/bo-screens-a.jsx::CourseScreen.

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import type { CoverKind } from '../theme/tokens';
import {
  Cover,
  GlassButton,
  ProgressBar,
  Sans,
  Screen,
  Serif,
} from '../theme/primitives';
import { Icon } from '../theme/Icon';

export type LessonStatus = 'done' | 'current' | 'lock';

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  status: LessonStatus;
}

export interface CourseData {
  id: string;
  eyebrow: string;
  title: string;
  author: string;
  totalLessons: number;
  totalMinutes: number;
  description: string;
  coverKind: CoverKind;
  lessons: ReadonlyArray<Lesson>;
}

// Static Foundations data per design. Real lookup wires later via course id.
const FOUNDATIONS: CourseData = {
  id: 'foundations',
  eyebrow: 'Course 1 · Foundations',
  title: 'Settle in.',
  author: 'BecomingOne',
  totalLessons: 7,
  totalMinutes: 62,
  description:
    'A gentle first course in meeting your inner system — learning to notice the parts that carry you, and to sit with them from a place of calm.',
  coverKind: 'grounding',
  lessons: [
    { id: 'settle-in', title: 'Settle In', duration: '7 min', status: 'done' },
    { id: 'body-breath', title: 'Body & Breath', duration: '9 min', status: 'done' },
    { id: 'first-part', title: 'A First Part', duration: '11 min', status: 'done' },
    { id: 'meeting-protector', title: 'Meeting a Protector', duration: '14 min', status: 'current' },
    { id: 'witness-not-fix', title: 'Witness, Not Fix', duration: '12 min', status: 'lock' },
    { id: 'softening', title: 'Softening', duration: '11 min', status: 'lock' },
    { id: 'return', title: 'Return', duration: '7 min', status: 'lock' },
  ],
};

interface CourseProps {
  courseId?: string;
  // Pass `undefined` to render the static Foundations sample (default
  // for previews); pass real data to render that.
  course?: CourseData;
  onBack?: () => void;
  onOpenLesson?: (lessonId: string) => void;
}

export function Course({ courseId, course: courseProp, onBack, onOpenLesson }: CourseProps) {
  void courseId;
  const course = courseProp ?? FOUNDATIONS;

  const insets = useSafeAreaInsets();
  const [favorited, setFavorited] = useState(false);

  const doneCount = course.lessons.filter((l) => l.status === 'done').length;
  const progress = doneCount / course.totalLessons;

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Cover kind={course.coverKind} width="100%" height={300} radius={0} />
          <LinearGradient
            colors={[
              'rgba(40,24,14,0.32)',
              'transparent',
              'transparent',
              `${BO.bg}cc`,
              BO.bg,
            ]}
            locations={[0, 0.34, 0.52, 0.86, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Top action row */}
          <View
            style={[
              styles.heroTopRow,
              { top: insets.top + 4 },
            ]}
            pointerEvents="box-none"
          >
            <GlassButton name="chevron.left" onPress={onBack} accessibilityLabel="Back" />
            <GlassButton
              name={favorited ? 'heart.fill' : 'heart'}
              onPress={() => setFavorited((v) => !v)}
              accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
            />
          </View>

          {/* Hero text */}
          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>{course.eyebrow.toUpperCase()}</Text>
            <Serif size={34} weight="500" color="#fff" style={styles.heroTitle}>
              {course.title}
            </Serif>
            <Text style={styles.heroMeta}>
              {course.author.toUpperCase()} · {course.totalLessons} LESSONS · {course.totalMinutes} MIN
            </Text>
          </View>
        </View>

        {/* Description + progress */}
        <View style={styles.body}>
          <Sans size={14.5} color={BO.textSec} style={{ lineHeight: 14.5 * 1.55 }}>
            {course.description}
          </Sans>
          <View style={styles.progressRow}>
            <ProgressBar value={progress} />
            <Text style={styles.progressLabel}>
              {doneCount} of {course.totalLessons}
            </Text>
          </View>
        </View>

        {/* Lessons */}
        <View style={styles.lessonList}>
          {course.lessons.map((lesson, i) => {
            const isLast = i === course.lessons.length - 1;
            const isLocked = lesson.status === 'lock';
            return (
              <Pressable
                key={lesson.id}
                accessibilityRole="button"
                accessibilityLabel={`Lesson ${i + 1}, ${lesson.title}, ${lesson.duration}, ${lesson.status === 'done' ? 'completed' : lesson.status === 'current' ? 'up next' : 'locked'}`}
                accessibilityState={{ disabled: isLocked }}
                disabled={isLocked}
                onPress={() => onOpenLesson?.(lesson.id)}
                style={({ pressed }) => [
                  styles.lessonRow,
                  isLast ? null : styles.lessonRowDivider,
                  { opacity: pressed && !isLocked ? 0.7 : 1 },
                ]}
              >
                <LessonStatusBadge status={lesson.status} index={i} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.lessonTitle,
                      {
                        color: isLocked ? BO.textTer : BO.text,
                        fontWeight: isLocked ? '500' : '600',
                      },
                    ]}
                  >
                    {lesson.title}
                  </Text>
                  <Text style={styles.lessonDuration}>{lesson.duration}</Text>
                </View>
                {lesson.status === 'current' ? (
                  <Text style={styles.upNextLabel}>UP NEXT</Text>
                ) : null}
                {lesson.status === 'lock' ? (
                  <Icon name="lock" size={15} color={BO.locked} strokeWidth={1.6} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

// ── LessonStatusBadge ────────────────────────────────────────────────────

interface LessonStatusBadgeProps {
  status: LessonStatus;
  index: number;
}

function LessonStatusBadge({ status, index }: LessonStatusBadgeProps) {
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
  hero: { position: 'relative' },
  heroTopRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroText: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 22,
  },
  heroEyebrow: {
    fontFamily: BO.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.92)',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroTitle: {
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroMeta: {
    fontFamily: BO.sans,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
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
  lessonList: { paddingHorizontal: 20, paddingTop: 18 },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
  },
  lessonRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: BO.line,
  },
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
  lessonTitle: {
    fontFamily: BO.sans,
    fontSize: 15.5,
  },
  lessonDuration: {
    fontFamily: BO.sans,
    fontSize: 12.5,
    color: BO.textTer,
    marginTop: 1,
  },
  upNextLabel: {
    fontFamily: BO.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.66,
    color: BO.primary,
  },
});
