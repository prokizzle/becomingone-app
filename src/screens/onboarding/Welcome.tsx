// 1 · Welcome — brand splash over warm hero
// Ported from bo-onboarding.jsx::OnbWelcome.

import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../../theme/tokens';
import { Cover, Screen, Serif } from '../../theme/primitives';

interface WelcomeProps {
  onBegin: () => void;
  onHaveAccount: () => void;
}

export function Welcome({ onBegin, onHaveAccount }: WelcomeProps) {
  const insets = useSafeAreaInsets();

  return (
    <Screen bg={BO.text}>
      {/* Painterly hero behind everything */}
      <View style={StyleSheet.absoluteFill}>
        <Cover kind="dusk" width="100%" height="100%" radius={0} />
        <LinearGradient
          colors={['rgba(41,31,25,0.15)', 'transparent', 'rgba(41,31,25,0.45)', 'rgba(41,31,25,0.82)']}
          locations={[0, 0.30, 0.72, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View style={[styles.content, { paddingTop: insets.top + 70, paddingBottom: insets.bottom + 20 }]}>
        {/* App icon placeholder (replace with becomingone-icon.png when copied from BO assets) */}
        <View style={styles.iconBox}>
          <Image
            source={require('../../../assets/images/icon.png')}
            style={styles.icon}
          />
        </View>

        <Text style={styles.brand}>BecomingOne</Text>
        <Text style={styles.tagline}>GUIDED MEDITATION</Text>

        <View style={{ flex: 1 }} />

        <View style={styles.mantraWrap}>
          <Serif size={25} color="#f6e9d6" style={{ lineHeight: 33, textAlign: 'center' }}>
            Meet the parts of you —{'\n'}and the calm beneath them.
          </Serif>
        </View>

        <View style={styles.footer}>
          {/* Cream pill with dark text — inverse of the standard PrimaryButton. */}
          <Pressable
            accessibilityRole="button"
            onPress={onBegin}
            style={({ pressed }) => [styles.beginButton, { opacity: pressed ? 0.86 : 1 }]}
          >
            <Text style={styles.beginLabel}>Begin</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={onHaveAccount}>
            <Text style={styles.haveAccount}>I already have an account</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 22 },
  iconBox: {
    width: 92,
    height: 92,
    borderRadius: 22,
    backgroundColor: BO.bgWarm,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0,0,0,0.4)',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 18,
  },
  icon: { width: 92, height: 92, borderRadius: 22 },
  brand: {
    fontFamily: BO.serif,
    fontSize: 34,
    fontWeight: '600',
    color: '#f6e9d6',
    marginTop: 24,
    letterSpacing: 0.34,
  },
  tagline: {
    fontFamily: BO.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.4,
    color: 'rgba(246,233,214,0.66)',
    marginTop: 10,
  },
  mantraWrap: { paddingHorizontal: 4, alignItems: 'center' },
  footer: { width: '100%', marginTop: 26 },
  beginButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: '#f6e9d6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0,0,0,0.28)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
  beginLabel: {
    color: BO.text,
    fontFamily: BO.sans,
    fontSize: 16.5,
    fontWeight: '600',
  },
  haveAccount: {
    textAlign: 'center',
    paddingTop: 16,
    fontFamily: BO.sans,
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(246,233,214,0.8)',
  },
});
