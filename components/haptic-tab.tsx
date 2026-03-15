/**
 * Tab bar button with haptic feedback (iOS) and larger touch target.
 * @module components/haptic-tab
 */

import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';

const HIT_SLOP = { top: 12, bottom: 12, left: 16, right: 16 };

/** Wraps a tab button: light haptic on press (iOS) and hitSlop for easier tapping. */
export function HapticTab(props: BottomTabBarButtonProps) {
  return (
    <PlatformPressable
      {...props}
      hitSlop={HIT_SLOP}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}
