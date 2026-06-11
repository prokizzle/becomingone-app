// Home / Today — daily entry point.
//
// Composes the home/* sub-components — top nav, greeting, today card,
// continue row, and the editorial note. Each sub-component owns its
// own StyleSheet.

import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { CoverKind } from '../theme/tokens';
import { Screen } from '../theme/primitives';
import { HomeTopNav } from './home/HomeTopNav';
import { HomeGreeting } from './home/HomeGreeting';
import { HomeTodayCard } from './home/HomeTodayCard';
import { HomeContinueRow } from './home/HomeContinueRow';
import { HomeNoteCard } from './home/HomeNoteCard';

export interface HomeContinueLesson {
  title: string;
  meta: string;
  coverKind: CoverKind;
}

/**
 * Data for the Today's Practice card. The route computes this from the
 * Firestore catalog + the current user's reflections; the screen stays
 * presentational.
 */
export interface HomeTodayPractice {
  title: string;
  durationLabel: string;
  coverKind: CoverKind;
  courseTitle: string;
  /** 0-based index of this lesson inside the course's lesson list. */
  lessonIndex: number;
  /** Total lessons in the course. */
  lessonsTotal: number;
  /** Count of meditations completed in this course. */
  lessonsDone: number;
}

interface HomeProps {
  // Display name for the greeting; omitted = name-less greeting.
  displayName?: string;
  // 1-based day number in the user's practice journey. Defaults to 1
  // until the streak service exists.
  dayNumber?: number;
  todayPractice?: HomeTodayPractice;
  continueLesson?: HomeContinueLesson;
  // True when the global MiniPlayerHost is rendering a pill above the
  // tab bar — the scroll view extends its bottom padding so the last
  // card isn't covered.
  miniPlayerVisible?: boolean;
  onOpenSettings?: () => void;
  onOpenProfile?: () => void;
  onBeginSession?: () => void;
  onResumeContinue?: () => void;
}

// Roughly matches MiniPlayerHost (TAB_BAR_HEIGHT + LIFT + pill). Kept
// in sync by visual inspection — the tab layout owns the pill so the
// screen can't measure it directly.
const MINI_PLAYER_RESERVE = 88;

export function Home({
  displayName,
  dayNumber = 1,
  todayPractice,
  continueLesson,
  miniPlayerVisible = false,
  onOpenSettings,
  onOpenProfile,
  onBeginSession,
  onResumeContinue,
}: HomeProps) {
  const insets = useSafeAreaInsets();
  const paddingBottom = insets.bottom + 12 + (miniPlayerVisible ? MINI_PLAYER_RESERVE : 0);

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom }}
        showsVerticalScrollIndicator={false}
      >
        <HomeTopNav onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
        <HomeGreeting name={displayName} dayNumber={dayNumber} />
        <HomeTodayCard practice={todayPractice} onBeginSession={onBeginSession} />
        <HomeContinueRow lesson={continueLesson} onResume={onResumeContinue} />
        <HomeNoteCard />
        <View style={{ flex: 1 }} />
      </ScrollView>
    </Screen>
  );
}
