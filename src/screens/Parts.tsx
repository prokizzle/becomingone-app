// Parts — "Your Parts" library tab.

import React from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../theme/primitives';
import { SAMPLE_PARTS, type Part } from './partsData';
import { PartsNav } from './parts/PartsNav';
import { SystemCard } from './parts/SystemCard';
import { PartsList } from './parts/PartsList';
import { PartsFooterHint } from './parts/PartsFooterHint';

interface PartsProps {
  parts?: readonly Part[];
  onOpenPart?: (partId: string) => void;
  onOpenSystem?: () => void;
}

export function Parts({ parts = SAMPLE_PARTS, onOpenPart, onOpenSystem }: PartsProps) {
  const insets = useSafeAreaInsets();
  const isEmpty = parts.length === 0;
  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <PartsNav />
        <SystemCard onOpenSystem={onOpenSystem} />
        <PartsList parts={parts} onOpenPart={onOpenPart} />
        {isEmpty ? null : <PartsFooterHint />}
      </ScrollView>
    </Screen>
  );
}
