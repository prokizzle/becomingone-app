// Course hero — cover artwork + gradient + back/favorite buttons +
// eyebrow + title + meta line.

import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO, type CoverKind } from '../../theme/tokens';
import { Cover, GlassButton, Serif } from '../../theme/primitives';

interface CourseHeroProps {
  coverKind: CoverKind;
  eyebrow: string;
  title: string;
  author: string;
  totalLessons: number;
  totalMinutes: number;
  onBack?: () => void;
}

export function CourseHero({
  coverKind,
  eyebrow,
  title,
  author,
  totalLessons,
  totalMinutes,
  onBack,
}: CourseHeroProps) {
  const insets = useSafeAreaInsets();
  // Favorite state is local-only for now — wire to Firestore once a
  // user-favorites collection lands.
  const [favorited, setFavorited] = useState(false);

  return (
    <View style={styles.hero}>
      <Cover kind={coverKind} width="100%" height={300} radius={0} />
      <LinearGradient
        colors={[
          'rgba(40,24,14,0.32)',
          'transparent',
          'transparent',
          `${BO.bg}cc`,
          BO.bg,
        ]}
        locations={[0, 0.34, 0.52, 0.86, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View
        style={[styles.heroTopRow, { top: insets.top + 4 }]}
        pointerEvents="box-none"
      >
        <GlassButton name="chevron.left" onPress={onBack} accessibilityLabel="Back" />
        <GlassButton
          name={favorited ? 'heart.fill' : 'heart'}
          onPress={() => setFavorited((v) => !v)}
          accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
        />
      </View>

      <View style={styles.heroText}>
        <Text style={styles.heroEyebrow}>{eyebrow.toUpperCase()}</Text>
        <Serif size={34} weight="500" color="#fff" style={styles.heroTitle}>
          {title}
        </Serif>
        <Text style={styles.heroMeta}>
          {author.toUpperCase()} · {totalLessons} LESSONS · {totalMinutes} MIN
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { position: 'relative' },
  heroTopRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroText: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 22,
  },
  heroEyebrow: {
    fontFamily: BO.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.92)',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  heroTitle: {
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroMeta: {
    fontFamily: BO.sans,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
