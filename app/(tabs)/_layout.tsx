import { Tabs } from 'expo-router';
import React from 'react';
import { View, type ColorValue } from 'react-native';
import { INTER_FACE } from '../../src/theme/primitives';
import { BO } from '../../src/theme/tokens';
import type { IconName } from '../../src/theme/Icon';
import { Icon } from '../../src/theme/Icon';
import { MiniPlayerHost } from '../../src/playback/MiniPlayerHost';

interface TabIconProps {
  name: IconName;
  // expo-router's tabBarIcon hands us `color: ColorValue`; pass through.
  color: ColorValue;
  focused: boolean;
}

function tabIconColor(color: ColorValue): string {
  if (typeof color === 'string') return color;
  if (typeof color === 'number') {
    const rgb = (color >>> 8) & 0xFF_FF_FF;
    return `#${rgb.toString(16).padStart(6, '0')}`;
  }
  return BO.textTer;
}

function TabIcon({ name, color, focused }: TabIconProps) {
  return <Icon name={name} size={23} color={tabIconColor(color)} strokeWidth={focused ? 2 : 1.7} />;
}

export default function TabLayout() {
  return (
    // Flex wrapper so MiniPlayerHost can render absolutely above the
    // tabs. Modal routes (Player, Reflection) are pushed from the root
    // Stack — they cover this wrapper entirely, so the MiniPlayer is
    // automatically hidden whenever the Player is open.
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: BO.primary,
          tabBarInactiveTintColor: BO.textTer,
          tabBarStyle: {
            backgroundColor: BO.tabBarBg,
            borderTopWidth: 0.5,
            borderTopColor: BO.line,
            height: 76,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontFamily: INTER_FACE['600'],
            fontSize: 10.5,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Today',
            tabBarIcon: (props) => <TabIcon name="home" color={props.color} focused={props.focused} />,
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Library',
            tabBarIcon: (props) => <TabIcon name="book" color={props.color} focused={props.focused} />,
          }}
        />
        <Tabs.Screen
          name="parts"
          options={{
            title: 'Parts',
            tabBarIcon: (props) => <TabIcon name="parts" color={props.color} focused={props.focused} />,
          }}
        />
        <Tabs.Screen
          name="you"
          options={{
            title: 'You',
            tabBarIcon: (props) => <TabIcon name="person" color={props.color} focused={props.focused} />,
          }}
        />
      </Tabs>
      <MiniPlayerHost />
    </View>
  );
}
