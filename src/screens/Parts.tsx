// Parts — "Your Parts" library tab

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Eyebrow, Sans, Screen, Serif } from '../theme/primitives';
import { Icon } from '../theme/Icon';
import { roleColor } from './partsRoles';
import { SAMPLE_PARTS, SYSTEM_STATS, type Part, type SystemStat } from './partsData';

interface PartsProps {
  parts?: ReadonlyArray<Part>;
  onOpenPart?: (partId: string) => void;
  onOpenSystem?: () => void;
}

export function Parts({ parts = SAMPLE_PARTS, onOpenPart, onOpenSystem }: PartsProps) {
  const insets = useSafeAreaInsets();
  const isEmpty = parts.length === 0;

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.nav}>
          <Serif size={22} italic={false} weight="600">
            Your Parts
          </Serif>
        </View>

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

        <View style={styles.sectionHeading}>
          <Eyebrow>Named Parts</Eyebrow>
        </View>

        {isEmpty ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyBadge}>
              <Icon name="sparkle" size={22} color={BO.primary} strokeWidth={1.6} />
            </View>
            <Serif size={20} italic={false} weight="500" style={{ textAlign: 'center', marginTop: 14 }}>
              Your system is here.
            </Serif>
            <Sans size={14} color={BO.textSec} style={styles.emptyBody}>
              Parts emerge as you sit with them. Stay curious — there is no rush.
            </Sans>
          </View>
        ) : (
          <View style={styles.partsList}>
            {parts.map((part) => (
              <PartCard key={part.id} part={part} onPress={() => onOpenPart?.(part.id)} />
            ))}
          </View>
        )}

        {!isEmpty ? (
          <View style={styles.footerHint}>
            <Icon name="leaf" size={14} color={BO.textTer} strokeWidth={1.6} />
            <Sans size={12.5} color={BO.textTer} style={{ flex: 1 }}>
              Names emerge in sessions. New parts will appear here as you meet them.
            </Sans>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

interface PartCardProps { part: Part; onPress?: () => void }

function PartCard({ part, onPress }: PartCardProps) {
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
        <Sans size={13.5} color={BO.textSec} style={{ marginTop: 8, lineHeight: 13.5 * 1.5 }}>{part.caresAbout}</Sans>
      </View>
      <Icon name="chevron.right" size={16} color={BO.textTer} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 10, minHeight: 48 },
  systemCard: { marginHorizontal: 16, marginTop: 4, padding: 18, borderRadius: 20, backgroundColor: BO.surface, borderWidth: 0.5, borderColor: BO.line, shadowColor: 'rgba(41,31,25,0.08)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 1, shadowRadius: 22, elevation: 4 },
  systemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statRow: { flexDirection: 'row', marginTop: 18 },
  statTileWrap: { flex: 1, flexDirection: 'row', alignItems: 'stretch' },
  statTile: { flex: 1, alignItems: 'center' },
  statDivider: { width: 0.5, backgroundColor: BO.lineSoft },
  statValue: { fontFamily: BO.serif, fontSize: 28, fontWeight: '600', color: BO.text, fontVariant: ['tabular-nums'] },
  statLabel: { fontFamily: BO.sans, fontSize: 10.5, fontWeight: '600', color: BO.textTer, marginTop: 2 },
  sectionHeading: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10 },
  partsList: { paddingHorizontal: 16, gap: 10 },
  partCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16, backgroundColor: BO.surface, borderWidth: 0.5, borderColor: BO.line },
  roleBadge: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  roleInitial: { fontFamily: BO.serif, fontSize: 20, fontWeight: '600', color: '#fff' },
  partBody: { flex: 1, minWidth: 0 },
  partMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  partRole: { fontFamily: BO.sans, fontSize: 11, fontWeight: '700' },
  partMetaDot: { color: BO.textTer },
  emptyWrap: { paddingHorizontal: 20, paddingTop: 16, alignItems: 'center' },
  emptyBadge: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(160,114,89,0.10)', alignItems: 'center', justifyContent: 'center' },
  emptyBody: { textAlign: 'center', paddingHorizontal: 20, marginTop: 10 },
  footerHint: { paddingHorizontal: 22, paddingTop: 20, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
});
