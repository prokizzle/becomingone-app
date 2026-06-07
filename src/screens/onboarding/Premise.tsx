// 2 · The Premise — "You are not just one self." + Self constellation
// Ported from bo-onboarding.jsx::OnbPremise.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../../theme/tokens';
import { Cover, Dots, Eyebrow, PrimaryButton, Sans, Screen, Serif, SkipRow } from '../../theme/primitives';

interface PremiseProps {
  onContinue: () => void;
  onSkip?: () => void;
}

export function Premise({ onContinue, onSkip }: PremiseProps) {
  const insets = useSafeAreaInsets();
  // outer dots + 4 satellite parts radiating from the centered Self
  const orbits: Array<[number, number, number]> = [
    [124, 50, 16],
    [196, 110, 13],
    [80, 180, 13],
    [170, 188, 13],
  ];

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 22 }]}>
        <SkipRow onPress={onSkip} />

        <View style={styles.constellationWrap}>
          <Cover kind="dusk" width={248} height={248} radius={124} style={styles.cover} />
          <Svg width={248} height={248} viewBox="0 0 248 248" style={StyleSheet.absoluteFill}>
            <Circle cx={124} cy={124} r={118} fill="none" stroke="rgba(246,233,214,0.35)" strokeWidth={1} strokeDasharray="3 5" />
            <Circle cx={124} cy={124} r={30} fill="rgba(246,233,214,0.20)" stroke="rgba(246,233,214,0.7)" strokeWidth={1.4} />
            {orbits.map(([x, y, r], i) => (
              <React.Fragment key={i}>
                <Line x1={124} y1={124} x2={x} y2={y} stroke="rgba(246,233,214,0.3)" strokeWidth={1} />
                <Circle cx={x} cy={y} r={r} fill="rgba(40,24,14,0.25)" stroke="rgba(246,233,214,0.6)" strokeWidth={1.3} />
              </React.Fragment>
            ))}
            <SvgText x={124} y={128} textAnchor="middle" fontFamily={BO.serifItalic} fontStyle="italic" fontSize={15} fill="#f6e9d6">
              Self
            </SvgText>
          </Svg>
        </View>

        <View style={styles.copy}>
          <Eyebrow>The premise</Eyebrow>
          <Serif size={33} weight="500" style={{ marginTop: 12 }}>
            You are not{'\n'}just one self.
          </Serif>
          <Sans size={16} color={BO.textSec} style={{ marginTop: 16 }}>
            Inside, there are many parts. A pusher. A quiet one. A protector. Each is trying, in its own way, to help you.
          </Sans>
        </View>

        <View style={styles.footer}>
          <Dots total={6} active={1} />
          <PrimaryButton onPress={onContinue} style={{ marginTop: 20 }}>
            Continue
          </PrimaryButton>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  constellationWrap: {
    width: 248,
    height: 248,
    marginTop: 20,
    alignSelf: 'center',
  },
  cover: {
    shadowColor: 'rgba(41,31,25,0.22)',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 1,
    shadowRadius: 50,
    elevation: 14,
  },
  copy: { paddingHorizontal: 26, paddingTop: 34, flex: 1 },
  footer: { paddingHorizontal: 22 },
});
