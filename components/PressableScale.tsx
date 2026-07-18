import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Pressable } from '@/components/ui/pressable';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps {
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  hitSlop?: number;
  /** Mức thu nhỏ khi nhấn. */
  scaleTo?: number;
  children?: React.ReactNode;
}

/**
 * Pressable có hiệu ứng thu nhỏ nhẹ khi nhấn (UI thread) — cảm giác "native".
 * Giữ nguyên className/layout vì animate trực tiếp trên Pressable.
 */
export function PressableScale({
  onPress,
  onLongPress,
  disabled = false,
  className,
  style,
  hitSlop,
  scaleTo = 0.96,
  children,
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => {
        scale.value = withTiming(scaleTo, { duration: 70 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 130 });
      }}
      className={className}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
