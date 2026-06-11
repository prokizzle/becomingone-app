// Plain background wrapper used as the root of every screen.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { BO } from '../tokens';

interface ScreenProps {
  bg?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Screen({ bg = BO.bg, children, style }: ScreenProps) {
  return <View style={[{ flex: 1, backgroundColor: bg }, style]}>{children}</View>;
}
