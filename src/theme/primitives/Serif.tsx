// Lora display / mantra text. Italic by default for the marketing-style
// hero / mantra rows; pass `italic={false}` for headings.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { Text } from 'react-native';
import { BO } from '../tokens';

interface SerifProps {
  children: ReactNode;
  size?: number;
  italic?: boolean;
  weight?: '400' | '500' | '600' | '700';
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Serif({
  children,
  size = 26,
  italic = true,
  weight = '500',
  color = BO.text,
  style,
}: SerifProps) {
  return (
    <Text
      style={[
        {
          fontFamily: italic ? BO.serifItalic : BO.serif,
          fontWeight: weight,
          fontSize: size,
          lineHeight: size * 1.18,
          color,
          letterSpacing: 0.13,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
