// Single named-part row — role badge + name + meta + caresAbout.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Sans, Serif } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';
import { roleColor } from '../partsRoles';
import type { Part } from '../partsData';

interface PartCardProps {
  part: Part;
  onPress?: () => void;
}

export function PartCard({ part, onPress }: PartCardProps) {
  const color = roleColor(part.role);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${part.name}, ${part.role}, last spoken ${part.lastSpokenLabel}`}
      onPress={onPress}
      style={({ pressed }) => [styles.partCard, { opacity: pressed ? 0.92 : 1 }]}
    >
      <View style={[styles.roleBadge, { backgroundColor: color }]}>
        <Text style={styles.roleInitial}>{part.role.charAt(0)}</Text>
      </View>
      <View style={styles.partBody}>
        <Serif size={18} italic={false} weight="600">{part.name}</Serif>
        <View style={styles.partMetaRow}>
          <Text style={[styles.partRole, { color }]}>{part.role.toUpperCase()}</Text>
          <Text style={styles.partMetaDot}>·</Text>
          <Sans size={12} color={BO.textTer}>{part.lastSpokenLabel}</Sans>
        </View>
        <Sans size={13.5} color={BO.textSec} style={{ marginTop: 8, lineHeight: 13.5 * 1.5 }}>
          {part.caresAbout}
        </Sans>
      </View>
      <Icon name="chevron.right" size={16} color={BO.textTer} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  partCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: BO.surface,
    borderWidth: 0.5,
    borderColor: BO.line,
  },
  roleBadge: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  roleInitial: { fontFamily: BO.serif, fontSize: 20, fontWeight: '600', color: '#fff' },
  partBody: { flex: 1, minWidth: 0 },
  partMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  partRole: { fontFamily: BO.sans, fontSize: 11, fontWeight: '700' },
  partMetaDot: { color: BO.textTer },
});
