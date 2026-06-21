// 6 · Sign in — Continue with Apple / email + explore-first escape
// Ported from bo-onboarding.jsx::OnbAuth.

import React from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../../theme/tokens';
import { OutlineButton, Sans, Screen, Serif } from '../../theme/primitives';
import { Icon } from '../../theme/Icon';

interface AuthProps {
  onApple: () => void;
  onGoogle: () => void;
  onExplore: () => void;
  onBack: () => void;
}

export function Auth({ onApple, onGoogle, onExplore, onBack }: AuthProps) {
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.backRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={onBack}
            hitSlop={8}
            style={({ pressed }) => [
              { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Icon name="chevron.left" size={20} color={BO.textSec} strokeWidth={1.7} />
          </Pressable>
        </View>

        <View style={styles.header}>
          <Image source={require('../../../assets/images/icon.png')} style={styles.icon} />
          <Serif size={27} weight="500" style={{ marginTop: 20, lineHeight: 33, textAlign: 'center' }}>
            Keep your practice{'\n'}with you.
          </Serif>
          <Sans size={14.5} color={BO.textSec} style={{ marginTop: 12, paddingHorizontal: 4, textAlign: 'center' }}>
            Save your progress, reflections, and the parts you meet — across every device.
          </Sans>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.ctas}>
          {/* Sign in with Apple is iOS-only (expo-apple-authentication). */}
          {Platform.OS === 'ios' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Continue with Apple"
              onPress={onApple}
              style={({ pressed }) => [styles.appleBtn, { opacity: pressed ? 0.86 : 1 }]}
            >
              <Svg width={18} height={18} viewBox="0 0 18 18">
                <Path
                  fill="#fff"
                  d="M12.6 9.6c0-1.9 1.5-2.8 1.6-2.9-.9-1.3-2.2-1.4-2.7-1.5-1.1-.1-2.2.7-2.8.7-.6 0-1.5-.7-2.4-.6-1.2 0-2.4.7-3 1.8-1.3 2.2-.3 5.5.9 7.3.6.9 1.3 1.9 2.2 1.8.9 0 1.2-.6 2.3-.6 1.1 0 1.3.6 2.3.6 1 0 1.6-.9 2.2-1.8.7-1 1-2 1-2-.1 0-1.9-.7-1.9-2.6zM10.9 4.1c.5-.6.8-1.4.7-2.3-.7 0-1.6.5-2.1 1.1-.5.5-.9 1.4-.7 2.2.8.1 1.6-.4 2.1-1z"
                />
              </Svg>
              <Text style={styles.appleLabel}>Continue with Apple</Text>
            </Pressable>
          ) : null}

          <OutlineButton onPress={onGoogle}>Continue with Google</OutlineButton>

          <Pressable accessibilityRole="link" onPress={onExplore}>
            <Text style={styles.explore}>Maybe later — explore first</Text>
          </Pressable>

          <Text style={styles.terms}>
            By continuing you agree to our Terms & Privacy Policy.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  backRow: { paddingHorizontal: 16, flexDirection: 'row' },
  header: { paddingHorizontal: 26, paddingTop: 12, alignItems: 'center' },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    shadowColor: 'rgba(41,31,25,0.18)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 6,
  },
  ctas: { paddingHorizontal: 22, gap: 11 },
  appleBtn: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: BO.text,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  appleLabel: {
    color: '#fff',
    fontFamily: BO.sans,
    fontSize: 16.5,
    fontWeight: '600',
  },
  explore: {
    textAlign: 'center',
    paddingTop: 10,
    fontFamily: BO.sans,
    fontSize: 14,
    fontWeight: '500',
    color: BO.textTer,
  },
  terms: {
    textAlign: 'center',
    fontFamily: BO.sans,
    fontSize: 11.5,
    lineHeight: 17,
    color: BO.textTer,
    marginTop: 4,
    paddingHorizontal: 14,
  },
});
