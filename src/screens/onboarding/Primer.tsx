// 3 · IFS Primer — three role orbs + Self at center
// Ported from bo-onboarding.jsx::OnbPrimer.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../../theme/tokens';
import { Dots, Eyebrow, PrimaryButton, Sans, Screen, Serif, SkipRow } from '../../theme/primitives';

interface PrimerProps {
  onContinue: () => void;
  onSkip?: () => void;
}

interface Role {
  name: string;
  sub: string;
  color: string;
}

const ROLES: Role[] = [
  { name: 'Manager', sub: 'plans · controls', color: BO.manager },
  { name: 'Firefighter', sub: 'distracts · soothes', color: BO.firefighter },
  { name: 'Exile', sub: 'young · tender', color: BO.exile },
];

const ROLE_POSITIONS: Array<[number, number]> = [
  [74, 58],
  [180, 44],
  [286, 58],
];

export function Primer({ onContinue, onSkip }: PrimerProps) {
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 22 }]}>
        <SkipRow onPress={onSkip} />

        <View style={styles.header}>
          <Eyebrow>IFS, gently</Eyebrow>
          <Serif size={28} weight="500" style={{ marginTop: 10 }}>
            The roles you'll meet.
          </Serif>
        </View>

        {/* Diagram */}
        <View style={styles.diagram}>
          {/* preserveAspectRatio="none" so the SVG stretches with the container
              instead of letterboxing. Otherwise on narrow viewports the lines
              compress while the absolute-positioned role orbs (laid out as % of
              the container, not the viewBox) drift off the line endpoints. */}
          <Svg width="100%" height={188} viewBox="0 0 360 188" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
            <Line x1={180} y1={150} x2={74} y2={58} stroke={BO.line} strokeWidth={1.5} />
            <Line x1={180} y1={150} x2={180} y2={44} stroke={BO.line} strokeWidth={1.5} />
            <Line x1={180} y1={150} x2={286} y2={58} stroke={BO.line} strokeWidth={1.5} />
          </Svg>

          {/* Self (anchor of the triangle, bottom-center) */}
          <View style={[styles.selfNode, { left: '50%', top: 150, marginLeft: -35, marginTop: -35 }]}>
            <Text style={styles.selfLabel}>Self</Text>
          </View>

          {/* Role orbs */}
          {ROLES.map((role, i) => {
            const [x, y] = ROLE_POSITIONS[i];
            // The SVG viewBox is 360 wide; rendered as 100% width — approximate to absolute % positioning.
            const leftPct = (x / 360) * 100;
            return (
              <View
                key={role.name}
                style={[
                  styles.roleOrb,
                  {
                    backgroundColor: role.color,
                    left: `${leftPct}%`,
                    top: y,
                    marginLeft: -23,
                    marginTop: -23,
                  },
                ]}
              >
                <Text style={styles.roleInitial}>{role.name[0]}</Text>
              </View>
            );
          })}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {ROLES.map((role) => (
            <View key={role.name} style={styles.legendRow}>
              <View style={[styles.legendSwatch, { backgroundColor: role.color }]} />
              <Text style={styles.legendName}>{role.name}</Text>
              <Text style={styles.legendSub}>{role.sub}</Text>
            </View>
          ))}
        </View>

        <View style={styles.note}>
          <Sans size={14.5} color={BO.textSec}>
            None of them are bad. Each is part of you.{' '}
            <Text style={{ fontFamily: BO.serifItalic, fontStyle: 'italic', color: BO.success }}>Self</Text> is the calm center that listens to them all.
          </Sans>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.footer}>
          <Dots total={6} active={2} />
          <PrimaryButton onPress={onContinue} style={{ marginTop: 20 }}>
            I'm ready
          </PrimaryButton>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 26, paddingTop: 14 },
  diagram: {
    height: 188,
    marginTop: 20,
    position: 'relative',
  },
  selfNode: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(107,143,91,0.16)',
    borderWidth: 2,
    borderColor: BO.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfLabel: {
    fontFamily: BO.serifItalic,
    fontStyle: 'italic',
    fontSize: 17,
    color: BO.success,
  },
  roleOrb: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(41,31,25,0.18)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 6,
  },
  roleInitial: {
    fontFamily: BO.serif,
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  legend: {
    paddingHorizontal: 22,
    paddingTop: 8,
    gap: 10,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendSwatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendName: {
    fontFamily: BO.sans,
    fontSize: 15,
    fontWeight: '600',
    color: BO.text,
    width: 96,
  },
  legendSub: {
    fontFamily: BO.sans,
    fontSize: 13,
    color: BO.textTer,
  },
  note: {
    paddingHorizontal: 26,
    paddingTop: 20,
  },
  footer: { paddingHorizontal: 22 },
});
