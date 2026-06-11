// Library — course-first browse.
//
// Composes the library/* sub-components — top nav, theme chips, course
// stack, and the horizontal singles strip. The persistent MiniPlayer
// lives in app/(tabs)/_layout.tsx; this screen just needs to know
// whether it's visible so the scroll content reserves space for the pill.

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CoverKind } from '../theme/tokens';
import { Eyebrow, Screen } from '../theme/primitives';
import { matchesThemeFilter, type ThemeFilter } from './libraryFilters';
import { CourseRow } from './library/CourseRow';
import { LibraryNav } from './library/LibraryNav';
import { LibraryThemeChips } from './library/LibraryThemeChips';
import { LibrarySingleCard } from './library/LibrarySingleCard';

const MINI_PLAYER_LIFT = 8;

export interface LibraryCourse {
  id: string;
  title: string;
  meta: string;
  kind: CoverKind;
  done: number;
  total: number;
  current?: boolean;
  // Course sits behind the previous one in the sequential progression.
  // The row renders a lock badge and ignores taps.
  locked?: boolean;
}

export interface LibrarySingle {
  id: string;
  title: string;
  duration: string;
  kind: CoverKind;
}

// Aliases kept for in-file readability without changing existing render code.
type Course = LibraryCourse;
type SingleMeditation = LibrarySingle;

const COURSES: readonly Course[] = [
  { id: 'foundations', title: 'Foundations', meta: '7 lessons · 62 min', kind: 'grounding', done: 3, total: 7, current: true },
  { id: 'meeting-parts', title: 'Meeting Your Parts', meta: '12 lessons · 2h 14m', kind: 'partsWork', done: 0, total: 12 },
  { id: 'unburdening', title: 'Unburdening', meta: '9 lessons · 1h 38m', kind: 'protectors', done: 0, total: 9 },
  { id: 'self-energy-daily', title: 'Self Energy, Daily', meta: '21 daily practices', kind: 'selfEnergy', done: 0, total: 21 },
];

const SINGLES: readonly SingleMeditation[] = [
  { id: 'finding-self', title: 'Finding Self', duration: '9 min', kind: 'selfEnergy' },
  { id: 'softening', title: 'Softening', duration: '11 min', kind: 'softening' },
  { id: 'return', title: 'Return', duration: '7 min', kind: 'integration' },
];

export interface LibraryNowPlaying {
  title: string;
  meta: string;
  coverKind: CoverKind;
  isPlaying: boolean;
}

interface LibraryProps {
  courses?: readonly LibraryCourse[];
  singles?: readonly LibrarySingle[];
  nowPlaying?: LibraryNowPlaying;
  onOpenSearch?: () => void;
  onOpenCourse?: (id: string) => void;
  onOpenSingle?: (id: string) => void;
}

export function Library({
  courses,
  singles,
  nowPlaying,
  onOpenSearch,
  onOpenCourse,
  onOpenSingle,
}: LibraryProps) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<ThemeFilter>('All');
  const sourceCourses = courses ?? COURSES;
  const sourceSingles = singles ?? SINGLES;
  const visibleCourses = sourceCourses.filter((course) =>
    matchesThemeFilter(course.kind, filter),
  );
  const visibleSingles = sourceSingles.filter((single) =>
    matchesThemeFilter(single.kind, filter),
  );

  const scrollBottomPad = nowPlaying
    ? insets.bottom + 62 + MINI_PLAYER_LIFT + 24
    : insets.bottom + 24;

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: scrollBottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <LibraryNav onOpenSearch={onOpenSearch} />
        <LibraryThemeChips active={filter} onSelect={setFilter} />

        {visibleCourses.length > 0 ? (
          <>
            <View style={styles.sectionHeading}>
              <Eyebrow>Begin Here</Eyebrow>
            </View>
            <View style={styles.courseStack}>
              {visibleCourses.map((course) => (
                <CourseRow
                  key={course.id}
                  course={course}
                  onPress={() => onOpenCourse?.(course.id)}
                />
              ))}
            </View>
          </>
        ) : null}

        {visibleSingles.length > 0 ? (
          <>
            <View style={[styles.sectionHeading, { paddingTop: visibleCourses.length > 0 ? 26 : 0 }]}>
              <Eyebrow>Single Meditations</Eyebrow>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.singlesRow}
            >
              {visibleSingles.map((single) => (
                <LibrarySingleCard
                  key={single.id}
                  single={single}
                  onPress={() => onOpenSingle?.(single.id)}
                />
              ))}
            </ScrollView>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionHeading: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 6,
  },
  courseStack: {
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 14,
  },
  singlesRow: {
    paddingHorizontal: 20,
    paddingTop: 6,
    gap: 14,
  },
});
