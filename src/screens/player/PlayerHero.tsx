// Cover artwork + title + meta + optional mantra card sitting beneath
// the Player's top nav.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO, type CoverKind } from '../../theme/tokens';
import { Cover, Eyebrow, Sans, Serif } from '../../theme/primitives';

interface PlayerHeroProps {
  eyebrow: string;
  title: string;
  author: string;
  course: string;
  coverKind: CoverKind;
  mantra?: string;
}

export function PlayerHero({
  eyebrow,
  title,
  author,
  course,
  coverKind,
  mantra,
}: PlayerHeroProps) {
  return (
    <>
      <Eyebrow style={styles.eyebrowCenter}>{eyebrow}</Eyebrow>

      <View style={styles.coverWrap}>
        <Cover kind={coverKind} width={262} height={262} radius={22} style={styles.coverShadow} />
      </View>

      <View style={styles.titleBlock}>
        <Serif size={26} italic={false} weight="500" style={{ textAlign: 'center' }}>
          {title}
        </Serif>
        <Sans size={13} weight="500" color={BO.textTer} style={{ textAlign: 'center', marginTop: 7 }}>
          {author} · {course}
        </Sans>
      </View>

      {mantra ? (
        <View style={styles.mantraCard}>
          <Serif size={16} italic color={BO.textSec} style={{ lineHeight: 16 * 1.45 }}>
            {mantra}
          </Serif>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  eyebrowCenter: {
    textAlign: 'center',
    paddingHorizontal: 22,
    paddingTop: 2,
  },
  coverWrap: {
    paddingHorizontal: 40,
    paddingTop: 18,
    alignItems: 'center',
  },
  coverShadow: {
    shadowColor: '#291f19',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 44,
    elevation: 12,
  },
  titleBlock: {
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  mantraCard: {
    marginHorizontal: 22,
    marginTop: 20,
    padding: 15,
    paddingLeft: 18,
    borderRadius: 14,
    backgroundColor: 'rgba(160,114,89,0.08)',
    borderLeftWidth: 3,
    borderLeftColor: BO.primary,
  },
});
