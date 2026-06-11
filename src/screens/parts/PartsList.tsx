// "Named Parts" section — heading + list of PartCards, or empty state.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Eyebrow } from '../../theme/primitives';
import type { Part } from '../partsData';
import { PartCard } from './PartCard';
import { PartsEmptyState } from './PartsEmptyState';

interface PartsListProps {
  parts: readonly Part[];
  onOpenPart?: (partId: string) => void;
}

export function PartsList({ parts, onOpenPart }: PartsListProps) {
  return (
    <>
      <View style={styles.sectionHeading}>
        <Eyebrow>Named Parts</Eyebrow>
      </View>
      {parts.length === 0 ? (
        <PartsEmptyState />
      ) : (
        <View style={styles.partsList}>
          {parts.map((part) => (
            <PartCard key={part.id} part={part} onPress={() => onOpenPart?.(part.id)} />
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeading: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10 },
  partsList: { paddingHorizontal: 16, gap: 10 },
});
