/**
 * Bottom tab navigator: Home, Borrow, Return.
 * Uses safe area insets for the tab bar and minimum touch height for accessibility.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const ICON_SIZE = 22;
const TAB_BAR_TOP_PADDING = 12;
const TAB_BAR_BOTTOM_EXTRA = 8;
const MIN_TAB_TOUCH_HEIGHT = 48;

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const c = Colors[colorScheme ?? 'light'];

  const tabBarBottomPadding = insets.bottom + TAB_BAR_BOTTOM_EXTRA;
  const tabBarHeight = TAB_BAR_TOP_PADDING + MIN_TAB_TOUCH_HEIGHT + tabBarBottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.tint,
        tabBarInactiveTintColor: c.tabIconDefault,
        headerShown: true,
        tabBarButton: HapticTab,
        headerStyle: {
          backgroundColor: c.background,
          borderBottomWidth: 1,
          borderBottomColor: c.cardBorder,
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: '600',
          color: c.text,
        },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: c.card,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.cardBorder,
          paddingTop: TAB_BAR_TOP_PADDING,
          paddingBottom: tabBarBottomPadding,
          minHeight: tabBarHeight,
          height: tabBarHeight,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        tabBarIconStyle: { marginBottom: 2 },
        tabBarItemStyle: {
          paddingVertical: 10,
          minHeight: MIN_TAB_TOUCH_HEIGHT,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Library',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <MaterialIcons name="home" size={ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen
        name="borrow"
        options={{
          title: 'Borrow a CD',
          tabBarLabel: 'Borrow',
          tabBarIcon: ({ color }) => <MaterialIcons name="add" size={ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen
        name="return-cd"
        options={{
          title: 'Return a CD',
          tabBarLabel: 'Return',
          tabBarIcon: ({ color }) => <MaterialIcons name="reply" size={ICON_SIZE} color={color} />,
        }}
      />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
