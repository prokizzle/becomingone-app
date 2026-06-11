// Top nav row of the Player — close button on the left, favorite +
// more on the right.

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavBtn } from '../../theme/primitives';

interface PlayerNavProps {
  onClose?: () => void;
  onFavorite?: () => void;
  onMore?: () => void;
}

export function PlayerNav({ onClose, onFavorite, onMore }: PlayerNavProps) {
  // Favorite state is local-only for now — the favorite write isn't wired
  // to Firestore yet. Once it is, this should lift to the route.
  const [favorited, setFavorited] = useState(false);

  return (
    <View style={styles.nav}>
      <NavBtn name="chevron.down" onPress={onClose} accessibilityLabel="Close player" />
      <View style={{ flex: 1 }} />
      <NavBtn
        name={favorited ? 'heart.fill' : 'heart'}
        onPress={() => {
          setFavorited((v) => !v);
          onFavorite?.();
        }}
        accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
      />
      <View style={{ width: 8 }} />
      <NavBtn name="ellipsis" onPress={onMore} accessibilityLabel="More options" />
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    minHeight: 48,
  },
});
