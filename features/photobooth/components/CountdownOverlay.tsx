import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';

interface CountdownOverlayProps {
  value: number;
  visible: boolean;
}

/**
 * Số đếm ngược lớn giữa màn hình. Mỗi số bung vào (ZoomIn) tạo cảm giác native.
 * Component nhỏ, chỉ re-render khi `value`/`visible` đổi.
 */
function CountdownOverlayBase({ value, visible }: CountdownOverlayProps) {
  if (!visible) return null;

  return (
    <Center style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        key={value}
        entering={ZoomIn.duration(200)}
        exiting={ZoomOut.duration(150)}
        style={styles.badge}
      >
        <Text style={styles.number}>{value}</Text>
      </Animated.View>
    </Center>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 120,
    height: 120,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  number: {
    color: '#FFFFFF',
    fontSize: 64,
    fontWeight: '800',
  },
});

export const CountdownOverlay = React.memo(CountdownOverlayBase);
