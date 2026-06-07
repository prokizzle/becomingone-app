// Parts — "Your Parts" library tab
// No direct design source. Built within the WarmEarthTheme + existing
// primitives, following IFS terminology (Manager / Exile / Firefighter /
// Self) and the BO content voice (quiet, contemplative).
//
// Sample data for now. Real lookup and "name a new part" flow ship with
// the content/dialogue layer.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Eyebrow, Sans, Screen, Serif } from '../theme/primitives';
import { Icon } from '../theme/Icon';

type IFSRole = 'Manager' | 'Exile' | 'Firefighter' | 'Self';

interface Part {
  id: string;
  name: string;
  role: IFSRole;
  caresAbout: string;
  lastSpokenLabel: string;
}

interface SystemStat {
  label: string;
  value: string;
}

const SAMPLE_PARTS: ReadonlyArray<Part> = [
  {
    id: 'pushes',
    name: 'The one that pushes',
    role: 'Manager',
    caresAbout: 'Wants nothing to fall through. Has been carrying a lot lately.',
    lastSpokenLabel: '3 days ago',
  },
  {
    id: 'hides',
    name: 'The one that hides',
    role: 'Exile',
    caresAbout: 'Holds tenderness from earlier. Soft, watchful.',
    lastSpokenLabel: '1 week ago',
  },
  {
    id: 'fire-alarm',
    name: 'The fire alarm',
    role: 'Firefighter',
    caresAbout: 'Steps in fast when things feel too much. Means to protect.',
    lastSpokenLabel: 'Yesterday',
  },
  {
    id: 'quiet-center',
    name: 'Quiet center',
    role: 'Self',
    caresAbout: "What's left when the others rest. Already whole.",
    lastSpokenLabel: 'Today',
  },
];

const SYSTEM_STATS: ReadonlyArray<SystemStat> = [
  { label: 'Named', value: '4' },
  { label: 'Sessions', value: '12' },
  { label: 'Days', value: '47' },
];

function roleColor(role: IFSRole): string {
  switch (role) {
    case 'Manager':
      return BO.manager;
    case 'Exile':
      return BO.exile;
    case 'Firefighter':
      return BO.firefighter;
    case 'Self':
      return BO.self;
  }
}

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
        {/* Top nav — serif "Your Parts" */}
        <View style={styles.nav}>
          <Serif size={22} italic={false} weight="600">
            Your Parts
          </Serif>
        </View>

        {/* System overview */}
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

        {/* Named Parts */}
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

        {/* Footer hint */}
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

// ── PartCard ─────────────────────────────────────────────────────────────

interface PartCardProps {
  part: Part;
  onPress?: () => void;
}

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
        <Serif size={18} italic={false} weight="600">
          {part.name}
        </Serif>
        <View style={styles.partMetaRow}>
          <Text style={[styles.partRole, { color }]}>{part.role.toUpperCase()}</Text>
          <Text style={styles.partMetaDot}>·</Text>
          <Sans size={12} color={BO.textTer}>
            {part.lastSpokenLabel}
          </Sans>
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
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 10,
    minHeight: 48,
  },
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
  systemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statRow: {
    flexDirection: 'row',
    marginTop: 18,
  },
  statTileWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 0.5,
    backgroundColor: BO.line,
    marginVertical: 4,
  },
  statValue: {
    fontFamily: BO.serif,
    fontWeight: '600',
    fontSize: 26,
    color: BO.text,
  },
  statLabel: {
    fontFamily: BO.sans,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: BO.textTer,
    marginTop: 4,
  },
  sectionHeading: {
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 8,
  },
  partsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  partCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: BO.surface,
    borderWidth: 0.5,
    borderColor: BO.line,
    shadowColor: 'rgba(41,31,25,0.06)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 2,
  },
  roleBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInitial: {
    fontFamily: BO.serif,
    fontWeight: '600',
    fontSize: 20,
    color: '#fff',
  },
  partBody: { flex: 1 },
  partMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  partRole: {
    fontFamily: BO.sans,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  partMetaDot: {
    fontFamily: BO.sans,
    fontSize: 11,
    color: BO.textTer,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingHorizontal: 36,
    paddingTop: 24,
  },
  emptyBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(160,114,89,0.12)',
  },
  emptyBody: {
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 14 * 1.5,
  },
  footerHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 22,
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(160,114,89,0.06)',
  },
});
