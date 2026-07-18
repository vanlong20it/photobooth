import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import type { CameraGrid } from '@/types/settings';

const STROKE = 'rgba(255,255,255,0.55)';

/** Các vị trí đường (theo %) cho từng kiểu lưới. */
function gridLines(type: CameraGrid): { xs: string[]; ys: string[] } {
  switch (type) {
    case 'thirds':
      return { xs: ['33.333%', '66.666%'], ys: ['33.333%', '66.666%'] };
    case 'golden':
      return { xs: ['38.2%', '61.8%'], ys: ['38.2%', '61.8%'] };
    case 'center':
      return { xs: ['50%'], ys: ['50%'] };
    default:
      return { xs: [], ys: [] };
  }
}

/**
 * Lưới hỗ trợ bố cục khi chụp (3x3, tỉ lệ vàng, trung tâm). Vẽ bằng SVG, phủ
 * lên preview, không nhận chạm.
 */
export function GridOverlay({ type }: { type: CameraGrid }) {
  if (type === 'off') return null;
  const { xs, ys } = gridLines(type);

  return (
    <Svg
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      {xs.map((x) => (
        <Line
          key={`v-${x}`}
          x1={x}
          y1="0%"
          x2={x}
          y2="100%"
          stroke={STROKE}
          strokeWidth={1}
        />
      ))}
      {ys.map((y) => (
        <Line
          key={`h-${y}`}
          x1="0%"
          y1={y}
          x2="100%"
          y2={y}
          stroke={STROKE}
          strokeWidth={1}
        />
      ))}
    </Svg>
  );
}
