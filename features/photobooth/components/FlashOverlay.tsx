import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

interface FlashOverlayProps {
  opacity: SharedValue<number>;
}

/**
 * Lớp phủ trắng chớp khi chụp. Animate hoàn toàn trên UI thread (không re-render JS).
 */
export function FlashOverlay({ opacity }: FlashOverlayProps) {
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.flash, style]}
    />
  );
}

const styles = StyleSheet.create({
  flash: {
    backgroundColor: '#FFFFFF',
  },
});
