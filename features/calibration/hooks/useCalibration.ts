import { useCallback, useMemo } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { CalibrationKey } from '@/types/calibration';

export type CalibrationValues = Record<CalibrationKey, SharedValue<number>>;

export interface Calibration {
  values: CalibrationValues;
  reset: () => void;
}

/**
 * Tạo shared value cho từng tham số calibration (mặc định 0). Mỗi giá trị điều
 * khiển một uniform trong editorShader, kéo bởi ReanimatedSlider trên UI thread
 * → realtime, không re-render React.
 */
export function useCalibration(): Calibration {
  const shadowTint = useSharedValue(0);
  const redHue = useSharedValue(0);
  const redSat = useSharedValue(0);
  const greenHue = useSharedValue(0);
  const greenSat = useSharedValue(0);
  const blueHue = useSharedValue(0);
  const blueSat = useSharedValue(0);

  const values = useMemo<CalibrationValues>(
    () => ({
      shadowTint,
      redHue,
      redSat,
      greenHue,
      greenSat,
      blueHue,
      blueSat,
    }),
    [shadowTint, redHue, redSat, greenHue, greenSat, blueHue, blueSat]
  );

  const reset = useCallback(() => {
    Object.values(values).forEach((v) => {
      v.value = 0;
    });
  }, [values]);

  return { values, reset };
}
