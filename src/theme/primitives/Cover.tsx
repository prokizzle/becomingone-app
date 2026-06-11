// Painterly warm gradient placeholder used as the visual anchor for
// every meditation, course, and lesson card.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { COVER_PALETTES, type CoverKind } from '../tokens';

interface CoverProps {
  kind?: CoverKind;
  width?: number | `${number}%`;
  height?: number | `${number}%`;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function Cover({
  kind = 'hero',
  width = '100%',
  height = 150,
  radius = 14,
  style,
  children,
}: CoverProps) {
  const [c0, c1, c2] = COVER_PALETTES[kind];
  const id = React.useId().replaceAll(':', '');

  return (
    <View
      style={[
        { width, height, borderRadius: radius, overflow: 'hidden', position: 'relative' },
        style,
      ]}
    >
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`g-${id}`} cx="28%" cy="22%" rx="120%" ry="110%">
            <Stop offset="0%" stopColor={c0} />
            <Stop offset="48%" stopColor={c1} />
            <Stop offset="100%" stopColor={c2} />
          </RadialGradient>
          <RadialGradient id={`light-${id}`} cx="72%" cy="16%" rx="60%" ry="50%">
            <Stop offset="0%" stopColor="#fff7e8" stopOpacity="0.40" />
            <Stop offset="60%" stopColor="#fff7e8" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={`shadow-${id}`} cx="22%" cy="96%" rx="70%" ry="60%">
            <Stop offset="0%" stopColor="#28180e" stopOpacity="0.55" />
            <Stop offset="62%" stopColor="#28180e" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#g-${id})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#light-${id})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#shadow-${id})`} />
      </Svg>
      {children}
    </View>
  );
}
