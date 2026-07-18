import { useCallback, useMemo } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { HslKey } from '@/types/hsl';

export type HslValues = Record<HslKey, SharedValue<number>>;

export interface Hsl {
  values: HslValues;
  reset: () => void;
}

/**
 * Tạo shared value cho 24 tham số HSL (8 dải × Hue/Sat/Lum, mặc định 0). Mỗi
 * giá trị điều khiển một uniform trong editorShader, kéo bởi ReanimatedSlider
 * trên UI thread → realtime, không re-render React.
 */
export function useHsl(): Hsl {
  const hslRedH = useSharedValue(0);
  const hslRedS = useSharedValue(0);
  const hslRedL = useSharedValue(0);
  const hslOrangeH = useSharedValue(0);
  const hslOrangeS = useSharedValue(0);
  const hslOrangeL = useSharedValue(0);
  const hslYellowH = useSharedValue(0);
  const hslYellowS = useSharedValue(0);
  const hslYellowL = useSharedValue(0);
  const hslGreenH = useSharedValue(0);
  const hslGreenS = useSharedValue(0);
  const hslGreenL = useSharedValue(0);
  const hslAquaH = useSharedValue(0);
  const hslAquaS = useSharedValue(0);
  const hslAquaL = useSharedValue(0);
  const hslBlueH = useSharedValue(0);
  const hslBlueS = useSharedValue(0);
  const hslBlueL = useSharedValue(0);
  const hslPurpleH = useSharedValue(0);
  const hslPurpleS = useSharedValue(0);
  const hslPurpleL = useSharedValue(0);
  const hslMagentaH = useSharedValue(0);
  const hslMagentaS = useSharedValue(0);
  const hslMagentaL = useSharedValue(0);

  const values = useMemo<HslValues>(
    () => ({
      hslRedH,
      hslRedS,
      hslRedL,
      hslOrangeH,
      hslOrangeS,
      hslOrangeL,
      hslYellowH,
      hslYellowS,
      hslYellowL,
      hslGreenH,
      hslGreenS,
      hslGreenL,
      hslAquaH,
      hslAquaS,
      hslAquaL,
      hslBlueH,
      hslBlueS,
      hslBlueL,
      hslPurpleH,
      hslPurpleS,
      hslPurpleL,
      hslMagentaH,
      hslMagentaS,
      hslMagentaL,
    }),
    [
      hslRedH, hslRedS, hslRedL,
      hslOrangeH, hslOrangeS, hslOrangeL,
      hslYellowH, hslYellowS, hslYellowL,
      hslGreenH, hslGreenS, hslGreenL,
      hslAquaH, hslAquaS, hslAquaL,
      hslBlueH, hslBlueS, hslBlueL,
      hslPurpleH, hslPurpleS, hslPurpleL,
      hslMagentaH, hslMagentaS, hslMagentaL,
    ]
  );

  const reset = useCallback(() => {
    Object.values(values).forEach((v) => {
      v.value = 0;
    });
  }, [values]);

  return { values, reset };
}
