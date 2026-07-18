import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  FadeInDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Camera } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';

interface AnimatedSplashProps {
  onDone: () => void;
}

/** Thời gian giữ splash trước khi mờ dần (ms). */
const HOLD_MS = 350;

/**
 * Splash động trong app: nền tối + logo brand, hiện lên rồi mờ dần vào app.
 * Khớp nền với native splash để chuyển cảnh liền mạch.
 */
export function AnimatedSplash({ onDone }: AnimatedSplashProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 420 }, (finished) => {
        if (finished) runOnJS(onDone)();
      });
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [onDone, opacity]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.container, fadeStyle]}
    >
      <Animated.View entering={FadeInDown.duration(500)}>
        <VStack className="items-center gap-4">
          <Box className="h-24 w-24 items-center justify-center bg-brand">
            <AppIcon icon={Camera} size="xl" tone="onDark" />
          </Box>
          <Text className="text-2xl font-bold tracking-tight text-white">
            AI Photobooth
          </Text>
        </VStack>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1513',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
});
