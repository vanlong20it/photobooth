import React from 'react';
import type { ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box } from '@/components/ui/box';

type Edge = 'top' | 'bottom';

interface ScreenContainerProps extends ViewProps {
  /** Cạnh nào áp safe-area padding. Mặc định cả trên & dưới. */
  edges?: readonly Edge[];
  /** Class bổ sung cho container (NativeWind). */
  className?: string;
  children?: React.ReactNode;
}

/**
 * Khung màn hình chuẩn: nền theo theme + safe-area insets.
 * Dùng cho mọi screen để đồng nhất bố cục và tránh lặp code.
 */
export function ScreenContainer({
  edges = ['top', 'bottom'],
  className,
  children,
  style,
  ...props
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  return (
    <Box
      className={`flex-1 bg-background ${className ?? ''}`}
      style={[
        {
          paddingTop: edges.includes('top') ? insets.top : 0,
          paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Box>
  );
}
