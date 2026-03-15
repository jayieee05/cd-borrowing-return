/**
 * Wraps tab content so horizontal swipes switch tabs (mobile only).
 * Content follows the finger; on release either springs back or animates off and navigates.
 * @module components/swipeable-tab-view
 */

import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const TAB_ROUTES = ['/', '/borrow', '/return-cd'] as const;
const SWIPE_THRESHOLD = 80;
const VELOCITY_THRESHOLD = 250;
const SPRING_CONFIG = { damping: 20, stiffness: 200 };

type Props = {
  children: React.ReactNode;
  /** Index in TAB_ROUTES: 0 = Home, 1 = Borrow, 2 = Return */
  tabIndex: 0 | 1 | 2;
};

/** Enables swipe-left (next tab) and swipe-right (previous tab) with animated feedback. */
export function SwipeableTabView({ children, tabIndex }: Props) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);

  const goToTab = useCallback(
    (index: number) => {
      const route = TAB_ROUTES[index];
      if (route) router.replace(route as '/');
    },
    [router]
  );

  const panGesture = Gesture.Pan()
    .enabled(Platform.OS !== 'web')
    .activeOffsetX([-18, 18])
    .failOffsetY([-12, 12])
    .onUpdate((e) => {
      'worklet';
      const tx = e.translationX;
      const maxDrag = width * 0.5;
      const clamped = Math.max(-maxDrag, Math.min(maxDrag, tx));
      translateX.value = clamped;
    })
    .onEnd((e) => {
      'worklet';
      const { translationX, velocityX } = e;
      const goLeft = translationX < -SWIPE_THRESHOLD || velocityX < -VELOCITY_THRESHOLD;
      const goRight = translationX > SWIPE_THRESHOLD || velocityX > VELOCITY_THRESHOLD;

      if (goLeft && tabIndex < TAB_ROUTES.length - 1) {
        translateX.value = withTiming(-width, { duration: 180 }, () => {
          runOnJS(goToTab)(tabIndex + 1);
        });
      } else if (goRight && tabIndex > 0) {
        translateX.value = withTiming(width, { duration: 180 }, () => {
          runOnJS(goToTab)(tabIndex - 1);
        });
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  if (Platform.OS === 'web') {
    return <>{children}</>;
  }

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[{ flex: 1 }, animatedStyle]} collapsable={false}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
