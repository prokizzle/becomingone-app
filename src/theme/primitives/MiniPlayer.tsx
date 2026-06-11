// Floating dark pill that rides above the tab bar showing the current
// session. The route layer wraps this with MiniPlayerHost which feeds
// it from the playback store.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BO, type CoverKind } from '../tokens';
import { Icon } from '../Icon';
import { INTER_FACE } from '../interFace';
import { Cover } from './Cover';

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

const styles = StyleSheet.create({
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
