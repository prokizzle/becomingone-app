// iOS-only GlassButton backed by SwiftUI via @expo/ui/swift-ui.
// IconName is modeled on SF Symbol names, so it forwards directly to
// Image.systemName. Real native press feedback + SF Symbol rendering.
// Background is still semi-opaque white because true .ultraThinMaterial
// isn't exposed through @expo/ui SDK 56 (only iOS 26 `glassEffect` is,
// and we deploy to iOS 17). VoiceOver label is attached to the Host wrapper
// so the whole native region announces with the caller-supplied string.

import { View } from 'react-native';
import { Host, Button, Image } from '@expo/ui/swift-ui';
import {
  accessibilityLabel as swiftUIAccessibilityLabel,
  background,
  frame,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import type { GlassButtonProps } from './GlassButton';

type SFSymbolName = Parameters<typeof Image>[0]['systemName'];

function sfSymbolName(name: GlassButtonProps['name']): SFSymbolName {
  switch (name) {
    case 'chevron.left':
    case 'chevron.right':
    case 'chevron.down':
    case 'heart':
    case 'heart.fill':
    case 'ellipsis':
    case 'xmark': {
      return name as SFSymbolName;
    }
    default: {
      return 'circle' as SFSymbolName;
    }
  }
}

export function GlassButton({
  name,
  onPress,
  accessibilityLabel,
  size = 38,
  iconSize = 18,
  iconColor = '#fff',
}: GlassButtonProps) {
  return (
    <View>
      <Host matchContents>
        <Button
          onPress={onPress}
          modifiers={[
            frame({ width: size, height: size }),
            background('#ffffff38', shapes.circle()),
            swiftUIAccessibilityLabel(accessibilityLabel),
          ]}
        >
          <Image systemName={sfSymbolName(name)} size={iconSize} color={iconColor} />
        </Button>
      </Host>
    </View>
  );
}
