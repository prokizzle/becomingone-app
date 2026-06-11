// You / Profile — calendar + streak + recent reflections.
//
// Composes the you/* sub-components. Each section owns its own
// StyleSheet so the screen file stays a thin orchestrator.

import React from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../theme/primitives';
import { RECENT_REFLECTIONS, type Reflection } from './youData';
import { YouNav } from './you/YouNav';
import { YouProfileRow } from './you/YouProfileRow';
import { YouStatsRow } from './you/YouStatsRow';
import { YouCalendar } from './you/YouCalendar';
import { YouRecentReflections } from './you/YouRecentReflections';



interface YouProps {
  displayName?: string;
  joinedSince?: string;
  totalSessions?: number;
  recentReflections?: readonly Reflection[];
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
  const reflections = recentReflections ?? RECENT_REFLECTIONS;

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 28 }}
        showsVerticalScrollIndicator={false}
      >
        <YouNav onOpenSettings={onOpenSettings} onAdd={onAdd} />
        <YouProfileRow displayName={displayName} joinedSince={joinedSince} />
        <YouStatsRow />
        <YouCalendar totalSessions={totalSessions} />
        <YouRecentReflections
          reflections={reflections}
          onOpenReflection={onOpenReflection}
        />
      </ScrollView>
    </Screen>
  );
}

export {type Reflection} from './youData';