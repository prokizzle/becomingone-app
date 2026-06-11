// Letter-spaced uppercase label used above every section heading.

import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { StyleSheet, Text } from 'react-native';
import { BO } from '../tokens';
import { INTER_FACE } from '../interFace';
import { plainTextFromChildren } from '../plainText';

interface EyebrowProps {
  children: ReactNode;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Eyebrow({ children, color = BO.textTer, style }: EyebrowProps) {
  const label = plainTextFromChildren(children);
  if (label.length > 0) {
    return (
      <Text style={[styles.eyebrow, { color }, style]}>
        {label.toUpperCase()}
      </Text>
    );
  }
  return (
    <Text style={[styles.eyebrow, { color, textTransform: 'uppercase' }, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: INTER_FACE['700'],
    fontSize: 11,
    letterSpacing: 1.5,
  },
});
