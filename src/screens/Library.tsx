// Library — course-first browse
// Ported from becomingone/project/bo-screens-a.jsx::LibraryScreen.

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import type { CoverKind } from '../theme/tokens';
import {
  Chip,
  Cover,
  Eyebrow,
  INTER_FACE,
  MiniPlayer,
  NavBtn,
  ProgressBar,
  Sans,
  Screen,
  Serif,
} from '../theme/primitives';
import { Icon } from '../theme/Icon';

const MINI_PLAYER_LIFT = 8;

const THEME_FILTERS = [
  'All',
  'Grounding',
  'Parts Work',
  'Protectors',
  'Self Energy',
  'Softening',
  'Integration',
] as const;
type ThemeFilter = (typeof THEME_FILTERS)[number];

const THEME_FILTER_KIND: Record<Exclude<ThemeFilter, 'All'>, CoverKind> = {
  Grounding: 'grounding',
  'Parts Work': 'partsWork',
  Protectors: 'protectors',
  'Self Energy': 'selfEnergy',
  Softening: 'softening',
  Integration: 'integration',
};

function matchesThemeFilter(kind: CoverKind, filter: ThemeFilter): boolean {
  if (filter === 'All') return true;
  return kind === THEME_FILTER_KIND[filter];
}

export interface LibraryCourse {
  id: string;
  title: string;
  meta: string;
  kind: CoverKind;
  done: number;
  total: number;
  current?: boolean;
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

const COURSES: ReadonlyArray<Course> = [
  { id: 'foundations', title: 'Foundations', meta: '7 lessons · 62 min', kind: 'grounding', done: 3, total: 7, current: true },
  { id: 'meeting-parts', title: 'Meeting Your Parts', meta: '12 lessons · 2h 14m', kind: 'partsWork', done: 0, total: 12 },
  { id: 'unburdening', title: 'Unburdening', meta: '9 lessons · 1h 38m', kind: 'protectors', done: 0, total: 9 },
  { id: 'self-energy-daily', title: 'Self Energy, Daily', meta: '21 daily practices', kind: 'selfEnergy', done: 0, total: 21 },
];

const SINGLES: ReadonlyArray<SingleMeditation> = [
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
  // Pass `undefined` to render the static sample catalog (default for
  // local dev / preview); pass an array (possibly empty) to render
  // real data from the catalog source.
  courses?: ReadonlyArray<LibraryCourse>;
  singles?: ReadonlyArray<LibrarySingle>;
  // When omitted, the MiniPlayer is hidden. When the global playback
  // store has a recently-played lesson, the route passes its snapshot
  // here.
  nowPlaying?: LibraryNowPlaying;
  onOpenSearch?: () => void;
  onOpenCourse?: (id: string) => void;
  onOpenSingle?: (id: string) => void;
  onOpenMiniPlayer?: () => void;
  onToggleMiniPlayer?: () => void;
}

export function Library({
  courses,
  singles,
  nowPlaying,
  onOpenSearch,
  onOpenCourse,
  onOpenSingle,
  onOpenMiniPlayer,
  onToggleMiniPlayer,
}: LibraryProps) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<ThemeFilter>('All');
  const sourceCourses = courses ?? COURSES;
  const sourceSingles = singles ?? SINGLES;
  const visibleCourses = sourceCourses.filter((course) => matchesThemeFilter(course.kind, filter));
  const visibleSingles = sourceSingles.filter((single) => matchesThemeFilter(single.kind, filter));

  // Reserve scroll-bottom space so the MiniPlayer never covers the last card.
  // Tab scene ends above the tab bar — do not add TAB_BAR_HEIGHT here.
  const scrollBottomPad = insets.bottom + 62 + MINI_PLAYER_LIFT + 24;
  const miniPlayerBottom = insets.bottom + MINI_PLAYER_LIFT;

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: scrollBottomPad }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top nav — serif "Library" left, search right */}
        <View style={styles.nav}>
          <Serif size={22} italic={false} weight="600">
            Library
          </Serif>
          <View style={{ flex: 1 }} />
          <NavBtn name="search" onPress={onOpenSearch} accessibilityLabel="Search" />
        </View>

        {/* Theme chips (horizontal scroll) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {THEME_FILTERS.map((label) => (
            <Chip key={label} active={filter === label} onPress={() => setFilter(label)}>
              {label}
            </Chip>
          ))}
        </ScrollView>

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
                <Pressable
                  key={single.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${single.title}, ${single.duration}`}
                  onPress={() => onOpenSingle?.(single.id)}
                  style={({ pressed }) => [styles.singleCard, { opacity: pressed ? 0.86 : 1 }]}
                >
                  <Cover kind={single.kind} width={138} height={104} radius={13} />
                  <Text style={styles.singleTitle}>{single.title}</Text>
                  <Text style={styles.singleMeta}>{single.duration}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}
      </ScrollView>

      {nowPlaying ? (
        <MiniPlayer
          title={nowPlaying.title}
          meta={nowPlaying.meta}
          coverKind={nowPlaying.coverKind}
          isPlaying={nowPlaying.isPlaying}
          bottom={miniPlayerBottom}
          onPress={onOpenMiniPlayer}
          onTogglePlay={onToggleMiniPlayer}
        />
      ) : null}
    </Screen>
  );
}

// ── CourseRow ────────────────────────────────────────────────────────────

interface CourseRowProps {
  course: Course;
  onPress?: () => void;
}

function CourseRow({ course, onPress }: CourseRowProps) {
  const isCurrent = course.current === true;
  const started = course.done > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${course.title}. ${course.meta}. ${
        started ? `${course.done} of ${course.total} complete` : 'Not started'
      }`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.courseRow,
        {
          backgroundColor: isCurrent ? BO.surface : 'transparent',
          borderWidth: isCurrent ? 0.5 : 1,
          borderColor: BO.line,
          shadowOpacity: isCurrent ? 1 : 0,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <Cover kind={course.kind} width={92} height={92} radius={13} />
      <View style={styles.courseBody}>
        <View>
          <Serif size={19} italic={false} weight="500" color={isCurrent ? BO.text : BO.textSec}>
            {course.title}
          </Serif>
          <Sans size={12.5} color={BO.textTer} style={{ marginTop: 3 }}>
            {course.meta}
          </Sans>
        </View>
        {started ? (
          <View style={styles.courseProgressRow}>
            <ProgressBar value={course.done / course.total} />
            <Text style={styles.courseProgressLabel}>
              {course.done}/{course.total}
            </Text>
          </View>
        ) : (
          <View style={styles.courseLockedRow}>
            <Icon name="lock" size={13} color={BO.locked} strokeWidth={1.6} />
            <Sans size={12} color={BO.textTer}>
              Not started
            </Sans>
          </View>
        )}
      </View>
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
    gap: 12,
  },
  chipRow: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 8,
  },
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
  courseRow: {
    flexDirection: 'row',
    gap: 14,
    padding: 11,
    borderRadius: 18,
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 22,
    elevation: 2,
  },
  courseBody: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  courseProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 10,
  },
  courseProgressLabel: {
    fontFamily: INTER_FACE['600'],
    fontSize: 11.5,
    color: BO.textSec,
  },
  courseLockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  singlesRow: {
    paddingHorizontal: 20,
    paddingTop: 6,
    gap: 14,
  },
  singleCard: {
    width: 138,
  },
  singleTitle: {
    fontFamily: INTER_FACE['600'],
    fontSize: 14,
    color: BO.text,
    marginTop: 8,
  },
  singleMeta: {
    fontFamily: BO.sans,
    fontSize: 12,
    color: BO.textTer,
    marginTop: 2,
  },
});
