// Thin filled track used in course rows + onboarding meters.

import React from 'react';
import { View } from 'react-native';
import { BO } from '../tokens';

interface ProgressBarProps {
  // 0..1
  value: number;
  track?: string;
  fill?: string;
  height?: number;
}

export function ProgressBar({
  value,
  track = BO.surfaceSunk,
  fill = BO.primary,
  height = 5,
}: ProgressBarProps) {
  // Math.max/min pass NaN + Infinity through. Guard before clamping so a
  // 0/0 or otherwise non-finite caller doesn't render width: NaN%.
  const safe = Number.isFinite(value) ? value : 0;
  const clamped = Math.max(0, Math.min(1, safe));
  return (
    <View
      style={{
        flex: 1,
        height,
        borderRadius: height / 2,
        backgroundColor: track,
        overflow: 'hidden',
      }}
    >
      <View style={{ width: `${clamped * 100}%`, height: '100%', backgroundColor: fill }} />
    </View>
  );
}
