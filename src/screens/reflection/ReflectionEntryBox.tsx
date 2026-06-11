// Multi-line journal entry input box.

import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { BO } from '../../theme/tokens';

interface ReflectionEntryBoxProps {
  value: string;
  onChange: (next: string) => void;
}

export function ReflectionEntryBox({ value, onChange }: ReflectionEntryBoxProps) {
  return (
    <View style={styles.entryBox}>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        placeholder="I noticed…"
        placeholderTextColor={BO.textTer}
        style={styles.entryInput}
        accessibilityLabel="Reflection entry"
        selectionColor={BO.primary}
        textAlignVertical="top"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  entryBox: {
    marginHorizontal: 18,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: BO.bg,
    borderWidth: 1,
    borderColor: BO.line,
    minHeight: 120,
  },
  entryInput: {
    fontFamily: BO.serif,
    fontSize: 15.5,
    lineHeight: 15.5 * 1.6,
    color: BO.text,
    minHeight: 88,
    padding: 0,
  },
});
