// "Your inner system" overview card — tappable, stat tiles inside.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Serif } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';
import { SYSTEM_STATS } from '../partsData';

interface SystemCardProps {
  onOpenSystem?: () => void;
}

export function SystemCard({ onOpenSystem }: SystemCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open inner system overview"
      onPress={onOpenSystem}
      style={({ pressed }) => [styles.systemCard, { opacity: pressed ? 0.92 : 1 }]}
    >
      <View style={styles.systemHeader}>
        <Eyebrow color={BO.primary}>Your inner system</Eyebrow>
        <Icon name="chevron.right" size={16} color={BO.textTer} strokeWidth={1.8} />
      </View>
      <Serif size={18} italic={false} weight="500" style={{ marginTop: 8 }}>
        A small village, learning to listen to itself.
      </Serif>
      <View style={styles.statRow}>
        {SYSTEM_STATS.map((stat, i) => (
          <View key={stat.label} style={styles.statTileWrap}>
            <View style={styles.statTile}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label.toUpperCase()}</Text>
            </View>
            {i < SYSTEM_STATS.length - 1 ? <View style={styles.statDivider} /> : null}
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  systemCard: {
    marginHorizontal: 16,
    marginTop: 4,
    padding: 18,
    borderRadius: 20,
    backgroundColor: BO.surface,
    borderWidth: 0.5,
    borderColor: BO.line,
    shadowColor: 'rgba(41,31,25,0.08)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 4,
  },
  systemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statRow: { flexDirection: 'row', marginTop: 18 },
  statTileWrap: { flex: 1, flexDirection: 'row', alignItems: 'stretch' },
  statTile: { flex: 1, alignItems: 'center' },
  statDivider: { width: 0.5, backgroundColor: BO.lineSoft },
  statValue: {
    fontFamily: BO.serif,
    fontSize: 28,
    fontWeight: '600',
    color: BO.text,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontFamily: BO.sans,
    fontSize: 10.5,
    fontWeight: '600',
    color: BO.textTer,
    marginTop: 2,
  },
});
