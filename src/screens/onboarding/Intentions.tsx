// 4 · Intentions — multi-select grid (6 intentions, 2×3)
// Ported from bo-onboarding.jsx::OnbIntentions.

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../../theme/tokens';
import { Dots, PrimaryButton, Sans, Screen, Serif } from '../../theme/primitives';
import { Icon, IconName } from '../../theme/Icon';

interface IntentionsProps {
  initialSelected?: string[];
  // Distinguishes "user has interacted before" (touched, possibly empty) from
  // "first ever visit". Without this, FIRST_RUN_SAMPLE would silently re-seed
  // an intentionally cleared selection on back-nav.
  hasBeenTouched?: boolean;
  onContinue: (selectedIds: string[]) => void;
  onSkip?: (selectedIds: string[]) => void;
}

interface Intention {
  id: string;
  label: string;
  icon: IconName;
}

const INTENTIONS: Intention[] = [
  { id: 'quiet-critic', label: 'Quiet the inner critic', icon: 'flame' },
  { id: 'meet-part', label: "Meet a part that's stuck", icon: 'parts' },
  { id: 'daily-practice', label: 'Build a daily practice', icon: 'sun' },
  { id: 'sleep', label: 'Sleep more easily', icon: 'moon' },
  { id: 'heal', label: 'Heal something old', icon: 'heart' },
  { id: 'curious', label: 'Just curious', icon: 'sparkle' },
];

// Hardcoded sample-selection — only used the very first time the screen
// is shown (hasBeenTouched=false) so the UI demonstrates a populated state.
// Once the user has interacted at all (even clearing everything), respect
// their selection as-is.
const FIRST_RUN_SAMPLE: string[] = ['quiet-critic', 'meet-part'];

export function Intentions({ initialSelected, hasBeenTouched, onContinue, onSkip }: IntentionsProps) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(hasBeenTouched ? (initialSelected ?? []) : FIRST_RUN_SAMPLE),
  );

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 22 }]}>
        <View style={styles.topBar}>
          <Text style={styles.step}>Step 4 of 6</Text>
          <Pressable accessibilityRole="link" onPress={() => onSkip?.(Array.from(selected))}>
            <Text style={styles.skipLabel}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.header}>
          <Serif size={28} weight="500" style={{ lineHeight: 34 }}>
            What brings you here?
          </Serif>
          <Sans size={14.5} color={BO.textSec} style={{ marginTop: 10 }}>
            Pick any. We'll shape your library to match.
          </Sans>
        </View>

        <View style={styles.grid}>
          {INTENTIONS.map((item) => {
            const on = selected.has(item.id);
            return (
              <Pressable
                key={item.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={item.label}
                onPress={() => toggle(item.id)}
                style={({ pressed }) => [
                  styles.tile,
                  on
                    ? { backgroundColor: 'rgba(160,114,89,0.10)', borderColor: BO.primary, borderWidth: 1.5 }
                    : { backgroundColor: BO.surface, borderColor: BO.line, borderWidth: 0.5 },
                  pressed ? { opacity: 0.85 } : null,
                ]}
              >
                <Icon name={item.icon} size={22} color={on ? BO.primary : BO.textSec} strokeWidth={1.7} />
                <Text style={[styles.tileLabel, { color: on ? BO.text : BO.textSec }]}>{item.label}</Text>
                {on ? (
                  <View style={styles.checkBadge}>
                    <Icon name="check" size={12} color="#fff" strokeWidth={2.6} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={{ paddingHorizontal: 26, paddingTop: 16 }}>
          <Text style={styles.selectedCount}>{selected.size} SELECTED</Text>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.footer}>
          <Dots total={6} active={3} />
          <PrimaryButton onPress={() => onContinue(Array.from(selected))} style={{ marginTop: 20 }}>
            Continue
          </PrimaryButton>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
  },
  step: {
    fontFamily: BO.sans,
    fontSize: 12.5,
    fontWeight: '600',
    color: BO.textTer,
  },
  skipLabel: {
    fontFamily: BO.sans,
    fontSize: 13.5,
    fontWeight: '500',
    color: BO.textTer,
  },
  header: { paddingHorizontal: 26, paddingTop: 16 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 11,
  },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 104,
    padding: 15,
    borderRadius: 16,
    justifyContent: 'space-between',
    position: 'relative',
    shadowColor: 'rgba(41,31,25,0.05)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 2,
  },
  tileLabel: {
    fontFamily: BO.sans,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  checkBadge: {
    position: 'absolute',
    top: 11,
    right: 11,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: BO.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCount: {
    fontFamily: BO.sans,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: BO.primary,
  },
  footer: { paddingHorizontal: 22 },
});
