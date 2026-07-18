import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';
import { Box } from '@/components/ui/box';

interface CardProps {
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** Bỏ shadow (dùng khi card nằm trên nền tối/camera). */
  flat?: boolean;
  children?: React.ReactNode;
}

/**
 * Thẻ nền chuẩn: bo góc + soft shadow nhẹ tạo chiều sâu (minimalism).
 * Shadow tôn tông nền, mờ để không nặng nề.
 */
export function Card({ className, style, flat = false, children }: CardProps) {
  return (
    <Box
      className={`rounded-2xl bg-card ${className ?? ''}`}
      style={[flat ? undefined : styles.shadow, style]}
    >
      {children}
    </Box>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
});
