// Horizontal-scrolling theme-filter chip row in the Library.

import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from '../../theme/primitives';
import { THEME_FILTERS, type ThemeFilter } from '../libraryFilters';

interface LibraryThemeChipsProps {
  active: ThemeFilter;
  onSelect: (filter: ThemeFilter) => void;
}

export function LibraryThemeChips({ active, onSelect }: LibraryThemeChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRow}
    >
      {THEME_FILTERS.map((label) => (
        <Chip key={label} active={active === label} onPress={() => onSelect(label)}>
          {label}
        </Chip>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 8,
  },
});
