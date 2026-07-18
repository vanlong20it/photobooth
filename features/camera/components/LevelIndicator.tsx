import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const LINE_WIDTH = 160;
const LEVEL_THRESHOLD_DEG = 1.5;
const SMOOTHING = 0.2; // low-pass để vạch không rung

/**
 * Thanh cân bằng ở giữa màn hình. Vạch động chỉ đường chân trời thật (xoay ngược
 * độ nghiêng thiết bị) — khi máy đã cân, nó trùng vạch tham chiếu và chuyển XANH.
 * Cập nhật qua shared value nên chạy UI thread, không re-render.
 */
export function LevelIndicator() {
  // roll = góc nghiêng trái/phải (rad); 0 khi máy cầm dọc và thẳng.
  const roll = useSharedValue(0);

  useEffect(() => {
    Accelerometer.setUpdateInterval(50);
    const sub = Accelerometer.addListener(({ x, y }) => {
      // Cầm dọc, thẳng: x≈0, y≈1 → atan2(x, y)=0. Nghiêng phải → x>0.
      const angle = Math.atan2(x, y);
      roll.value = roll.value + (angle - roll.value) * SMOOTHING;
    });
    return () => sub.remove();
  }, [roll]);

  const movingStyle = useAnimatedStyle(() => {
    const deg = (roll.value * 180) / Math.PI;
    const level = Math.abs(deg) < LEVEL_THRESHOLD_DEG;
    return {
      // Xoay ngược để giữ vạch ngang so với mặt đất (đường chân trời).
      transform: [{ rotate: `${-deg}deg` }],
      backgroundColor: level ? '#607456' : 'rgba(255,255,255,0.9)',
    };
  });

  const refStyle = useAnimatedStyle(() => {
    const deg = (roll.value * 180) / Math.PI;
    return { opacity: Math.abs(deg) < LEVEL_THRESHOLD_DEG ? 0 : 1 };
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Vạch tham chiếu cố định (ẩn khi đã cân) */}
      <Animated.View style={[styles.reference, refStyle]} />
      {/* Vạch động = đường chân trời thật */}
      <Animated.View style={[styles.line, movingStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reference: {
    position: 'absolute',
    width: LINE_WIDTH * 0.32,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  line: {
    width: LINE_WIDTH,
    height: 2,
  },
});
