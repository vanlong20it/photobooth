import { useCallback, useMemo } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { AdjustmentKey } from '@/types/adjustment';

export type AdjustmentValues = Record<AdjustmentKey, SharedValue<number>>;

export interface Adjustments {
  values: AdjustmentValues;
  reset: () => void;
}

/**
 * Tạo shared value cho từng thông số chỉnh sửa (mặc định 0). Mỗi giá trị điều
 * khiển một uniform trong editorShader và được kéo bởi ReanimatedSlider trên
 * UI thread → realtime, không re-render React.
 */
export function useAdjustments(): Adjustments {
  const exposure = useSharedValue(0);
  const brightness = useSharedValue(0);
  const contrast = useSharedValue(0);
  const highlights = useSharedValue(0);
  const shadows = useSharedValue(0);
  const whites = useSharedValue(0);
  const blacks = useSharedValue(0);
  const saturationAdj = useSharedValue(0);
  const vibrance = useSharedValue(0);
  const temperature = useSharedValue(0);
  const tintAdj = useSharedValue(0);
  const sharpness = useSharedValue(0);
  const clarity = useSharedValue(0);
  const grain = useSharedValue(0);
  const vignette = useSharedValue(0);
  const blurAmt = useSharedValue(0);

  const values = useMemo<AdjustmentValues>(
    () => ({
      exposure,
      brightness,
      contrast,
      highlights,
      shadows,
      whites,
      blacks,
      saturationAdj,
      vibrance,
      temperature,
      tintAdj,
      sharpness,
      clarity,
      grain,
      vignette,
      blurAmt,
    }),
    [
      exposure,
      brightness,
      contrast,
      highlights,
      shadows,
      whites,
      blacks,
      saturationAdj,
      vibrance,
      temperature,
      tintAdj,
      sharpness,
      clarity,
      grain,
      vignette,
      blurAmt,
    ]
  );

  const reset = useCallback(() => {
    Object.values(values).forEach((v) => {
      v.value = 0;
    });
  }, [values]);

  return { values, reset };
}
