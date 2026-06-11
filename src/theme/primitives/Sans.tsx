// Inter body / label text.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { Text } from 'react-native';
import { BO } from '../tokens';
import { INTER_FACE } from '../interFace';

interface SansProps {
  children: ReactNode;
  size?: number;
  weight?: '400' | '500' | '600' | '700';
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Sans({
  children,
  size = 15,
  weight = '400',
  color = BO.text,
  style,
}: SansProps) {
  return (
    <Text
      style={[
        {
          fontFamily: INTER_FACE[weight],
          fontSize: size,
          lineHeight: size * 1.4,
          color,
          letterSpacing: -0.1,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
