// Shared visual primitives ported from bo-kit.jsx + bo-onboarding.jsx.
// Cover (painterly gradient), Eyebrow (letter-spaced caps), Serif (Lora display),
// Dots (progress dots), PrimaryButton (cream-on-dark CTA), Chip, NavBtn,
// MiniPlayer, ProgressBar, SkipRow, Screen.

import React, { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { BO, COVER_PALETTES, CoverKind } from './tokens';
import { Icon, IconName } from './Icon';

// Map an Inter weight literal to the exact font face loaded by expo-font.
// Without this map, React Native ignores `fontWeight` for custom families.
export const INTER_FACE: Record<'400' | '500' | '600' | '700', string> = {
  '400': 'Inter',
  '500': 'Inter-Medium',
  '600': 'Inter-SemiBold',
  '700': 'Inter-Bold',
};

function plainTextFromChildren(children: ReactNode): string {
  if (children == null || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  const chunks: string[] = [];
  React.Children.forEach(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      chunks.push(String(child));
      return;
    }
    if (React.isValidElement<{ children?: ReactNode }>(child) && child.props.children != null) {
      chunks.push(plainTextFromChildren(child.props.children));
    }
  });
  return chunks.join('');
}

// ── Cover (painterly Nova-Canvas-style warm gradient placeholder) ──
interface CoverProps {
  kind?: CoverKind;
  width?: number | `${number}%`;
  height?: number | `${number}%`;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function Cover({ kind = 'hero', width = '100%', height = 150, radius = 14, style, children }: CoverProps) {
  const [c0, c1, c2] = COVER_PALETTES[kind];
  const id = React.useId().replace(/:/g, '');

  return (
    <View style={[{ width, height, borderRadius: radius, overflow: 'hidden', position: 'relative' }, style]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`g-${id}`} cx="28%" cy="22%" rx="120%" ry="110%">
            <Stop offset="0%" stopColor={c0} />
            <Stop offset="48%" stopColor={c1} />
            <Stop offset="100%" stopColor={c2} />
          </RadialGradient>
          <RadialGradient id={`light-${id}`} cx="72%" cy="16%" rx="60%" ry="50%">
            <Stop offset="0%" stopColor="#fff7e8" stopOpacity="0.40" />
            <Stop offset="60%" stopColor="#fff7e8" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={`shadow-${id}`} cx="22%" cy="96%" rx="70%" ry="60%">
            <Stop offset="0%" stopColor="#28180e" stopOpacity="0.55" />
            <Stop offset="62%" stopColor="#28180e" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#g-${id})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#light-${id})`} />
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#shadow-${id})`} />
      </Svg>
      {children}
    </View>
  );
}

// ── Eyebrow (letter-spaced caps label) ──
interface EyebrowProps {
  children: ReactNode;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Eyebrow({ children, color = BO.textTer, style }: EyebrowProps) {
  const label = plainTextFromChildren(children);
  if (label.length > 0) {
    return (
      <Text style={[styles.eyebrow, { color }, style]}>
        {label.toUpperCase()}
      </Text>
    );
  }
  return (
    <Text style={[styles.eyebrow, { color, textTransform: 'uppercase' }, style]}>
      {children}
    </Text>
  );
}

// ── Serif display / mantra text (Lora italic by default) ──
interface SerifProps {
  children: ReactNode;
  size?: number;
  italic?: boolean;
  weight?: '400' | '500' | '600' | '700';
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Serif({ children, size = 26, italic = true, weight = '500', color = BO.text, style }: SerifProps) {
  return (
    <Text
      style={[
        {
          fontFamily: italic ? BO.serifItalic : BO.serif,
          fontWeight: weight,
          fontSize: size,
          lineHeight: size * 1.18,
          color,
          letterSpacing: 0.13, // ~0.005em at 26pt
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// ── Sans text (Inter) — body / labels ──
interface SansProps {
  children: ReactNode;
  size?: number;
  weight?: '400' | '500' | '600' | '700';
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Sans({ children, size = 15, weight = '400', color = BO.text, style }: SansProps) {
  return (
    <Text
      style={[
        {
          fontFamily: INTER_FACE[weight],
          fontSize: size,
          lineHeight: size * 1.4,
          color,
          letterSpacing: -0.1,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// ── Progress dots (active = pill, inactive = circle) ──
interface DotsProps {
  total?: number;
  active?: number;
}

export function Dots({ total = 6, active = 0 }: DotsProps) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === active ? 22 : 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: i === active ? BO.primary : BO.surfaceSunk,
          }}
        />
      ))}
    </View>
  );
}

// ── Skip row (top-right "Skip" or "Not now") ──
interface SkipRowProps {
  label?: string;
  onPress?: () => void;
}

export function SkipRow({ label = 'Skip', onPress }: SkipRowProps) {
  return (
    <View style={styles.skipRow}>
      <Pressable accessibilityRole="link" onPress={onPress} hitSlop={10}>
        <Text style={styles.skipLabel}>{label}</Text>
      </Pressable>
    </View>
  );
}

// ── Primary CTA button ──
interface PrimaryButtonProps {
  children: ReactNode;
  icon?: IconName;
  dark?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({ children, icon, dark = true, onPress, style }: PrimaryButtonProps) {
  const enabled = Boolean(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !enabled }}
      onPress={onPress}
      disabled={!enabled}
      style={({ pressed }) => [
        styles.primaryButton,
        {
          backgroundColor: dark ? BO.text : BO.primary,
          shadowColor: dark ? 'rgba(41,31,25,0.22)' : 'rgba(160,114,89,0.30)',
          opacity: !enabled ? 0.45 : pressed ? 0.86 : 1,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={18} color="#fff" strokeWidth={2} /> : null}
      <Text style={styles.primaryButtonLabel}>{children}</Text>
    </Pressable>
  );
}

// ── Outline button (transparent + terracotta border) ──
export function OutlineButton({ children, onPress, style }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.outlineButton, { opacity: pressed ? 0.86 : 1 }, style]}
    >
      <Text style={styles.outlineButtonLabel}>{children}</Text>
    </Pressable>
  );
}

// ── GlassButton (round translucent button used over hero imagery) ──
// Platform-forked: Metro resolves GlassButton.ios.tsx on iOS (real SwiftUI
// Button + SF Symbol via @expo/ui) and GlassButton.tsx everywhere else
// (RN Pressable + custom SVG icon fallback).
export { GlassButton } from './GlassButton';
export type { GlassButtonProps } from './GlassButton';

// ── Chip (theme pill, scrollable row) ──
interface ChipProps {
  children: ReactNode;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Chip({ children, active = false, onPress, style }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? BO.primary : 'transparent',
          borderColor: active ? 'transparent' : BO.line,
          opacity: pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.chipLabel, { color: active ? '#fff' : BO.textSec }]}>{children}</Text>
    </Pressable>
  );
}

// ── NavBtn (round icon button used in screen top-nav rows) ──
interface NavBtnProps {
  name: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
}

export function NavBtn({ name, onPress, accessibilityLabel }: NavBtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.navBtn,
        { backgroundColor: 'rgba(160,114,89,0.10)', opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Icon name={name} size={20} color={BO.textSec} strokeWidth={1.7} />
    </Pressable>
  );
}

// ── ProgressBar (thin filled track, used in course rows) ──
interface ProgressBarProps {
  // 0..1
  value: number;
  track?: string;
  fill?: string;
  height?: number;
}

export function ProgressBar({ value, track = BO.surfaceSunk, fill = BO.primary, height = 5 }: ProgressBarProps) {
  // Math.max/min pass NaN + Infinity through. Guard before clamping so a
  // 0/0 or otherwise non-finite caller doesn't render width: NaN%.
  const safe = Number.isFinite(value) ? value : 0;
  const clamped = Math.max(0, Math.min(1, safe));
  return (
    <View style={{ flex: 1, height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${clamped * 100}%`, height: '100%', backgroundColor: fill }} />
    </View>
  );
}

// ── MiniPlayer (floating dark pill — bottom of Library, above tabbar) ──
interface MiniPlayerProps {
  title: string;
  meta: string;
  coverKind?: CoverKind;
  isPlaying?: boolean;
  bottom?: number;
  onTogglePlay?: () => void;
  onPress?: () => void;
}

export function MiniPlayer({
  title,
  meta,
  coverKind = 'grounding',
  isPlaying = true,
  bottom = 0,
  onTogglePlay,
  onPress,
}: MiniPlayerProps) {
  return (
    <View pointerEvents="box-none" style={[styles.miniPlayerWrap, { bottom }]}>
      <View style={styles.miniPlayer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Now playing: ${title}. ${meta}`}
          onPress={onPress}
          style={({ pressed }) => [styles.miniPlayerBody, { opacity: pressed ? 0.92 : 1 }]}
        >
          <Cover kind={coverKind} width={44} height={44} radius={10} />
          <View style={styles.miniPlayerText}>
            <Text numberOfLines={1} style={styles.miniPlayerTitle}>
              {title}
            </Text>
            <Text numberOfLines={1} style={styles.miniPlayerMeta}>
              {meta}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          onPress={onTogglePlay}
          hitSlop={8}
          style={({ pressed }) => [styles.miniPlayerBtn, { opacity: pressed ? 0.78 : 1 }]}
        >
          <Icon name={isPlaying ? 'pause' : 'play'} size={16} color={BO.text} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

// ── Screen background ──
export function Screen({ bg = BO.bg, children, style }: { bg?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flex: 1, backgroundColor: bg }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: INTER_FACE['700'],
    fontSize: 11,
    letterSpacing: 1.5,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
  },
  skipRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
  },
  skipLabel: {
    fontFamily: INTER_FACE['500'],
    fontSize: 13.5,
    color: BO.textTer,
  },
  primaryButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 6,
  },
  primaryButtonLabel: {
    color: '#fff',
    fontFamily: INTER_FACE['600'],
    fontSize: 16.5,
  },
  outlineButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: BO.primary,
  },
  outlineButtonLabel: {
    color: BO.text,
    fontFamily: INTER_FACE['600'],
    fontSize: 16.5,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 999,
    borderWidth: 1.5,
    alignSelf: 'flex-start',
  },
  chipLabel: {
    fontFamily: INTER_FACE['600'],
    fontSize: 13.5,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniPlayerWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
  },
  miniPlayer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    height: 62,
    padding: 9,
    borderRadius: 16,
    backgroundColor: BO.text,
    shadowColor: 'rgba(41,31,25,0.22)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 8,
  },
  miniPlayerBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minWidth: 0,
  },
  miniPlayerText: { flex: 1, minWidth: 0 },
  miniPlayerTitle: {
    fontFamily: INTER_FACE['600'],
    fontSize: 13.5,
    color: '#f6e9d6',
  },
  miniPlayerMeta: {
    fontFamily: BO.sans,
    fontSize: 11.5,
    color: 'rgba(246,233,214,0.6)',
    marginTop: 1,
  },
  miniPlayerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#f6e9d6',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
