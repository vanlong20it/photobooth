import React from 'react';
import {
  Canvas,
  ColorMatrix,
  Image,
  type SkImage,
} from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

interface FilterCanvasProps {
  image: SkImage;
  width: number;
  height: number;
  /** Matrix đã blend cường độ (derived value, cập nhật trên UI thread). */
  matrix: SharedValue<number[]>;
}

/**
 * Render ảnh đã ghép trên Skia Canvas với color matrix động. Vì `matrix` là
 * shared value, kéo slider cập nhật realtime 60fps mà không re-render React.
 */
function FilterCanvasBase({ image, width, height, matrix }: FilterCanvasProps) {
  return (
    <Canvas style={{ width, height }}>
      <Image image={image} x={0} y={0} width={width} height={height} fit="contain">
        <ColorMatrix matrix={matrix} />
      </Image>
    </Canvas>
  );
}

export const FilterCanvas = React.memo(FilterCanvasBase);
