import React, { useMemo } from 'react';
import { Canvas, RoundedRect } from '@shopify/react-native-skia';
import type { PhotoLayout } from '@/types/layout';
import { fitFrame, slotToPixel } from '@/features/layout/utils/geometry';

interface LayoutPreviewProps {
  layout: PhotoLayout;
  /** Chiều rộng tối đa cho preview (px). */
  maxWidth: number;
  /** Chiều cao tối đa cho preview (px). */
  maxHeight: number;
  /** Màu ô ảnh (placeholder). */
  slotColor?: string;
  /** Màu viền khung. */
  borderColor?: string;
}

/**
 * Vẽ preview một layout bằng Skia: khung nền + các ô ảnh (placeholder).
 * Thuần config-driven — chỉ đọc `layout.slots`, không hardcode theo từng layout.
 * Memo hóa vì preview tĩnh theo layout + kích thước.
 */
function LayoutPreviewBase({
  layout,
  maxWidth,
  maxHeight,
  slotColor = '#D1D5DB',
  borderColor = '#E5E7EB',
}: LayoutPreviewProps) {
  const { width, height } = useMemo(
    () => fitFrame(layout.aspectRatio, maxWidth, maxHeight),
    [layout.aspectRatio, maxWidth, maxHeight]
  );

  const frameRadius = width * 0.04;
  const slotRadius = width * 0.03;
  const slots = useMemo(
    () => layout.slots.map((s) => slotToPixel(s, width)),
    [layout.slots, width]
  );

  return (
    <Canvas style={{ width, height }}>
      <RoundedRect
        x={0}
        y={0}
        width={width}
        height={height}
        r={frameRadius}
        color={layout.background}
      />
      <RoundedRect
        x={0.5}
        y={0.5}
        width={width - 1}
        height={height - 1}
        r={frameRadius}
        color={borderColor}
        style="stroke"
        strokeWidth={1}
      />
      {slots.map((rect, i) => (
        <RoundedRect
          key={i}
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          r={slotRadius}
          color={slotColor}
        />
      ))}
    </Canvas>
  );
}

export const LayoutPreview = React.memo(LayoutPreviewBase);
