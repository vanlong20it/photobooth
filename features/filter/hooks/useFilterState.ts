import { useCallback, useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import type { FilterPreset } from '@/types/filter';
import { DEFAULT_FILTER_ID } from '@/features/filter/constants/filters';
import { IDENTITY, lerpMatrix } from '@/features/filter/utils/colorMatrix';

export interface FilterState {
  selectedId: string;
  /** Cường độ filter (0..1), cập nhật trên UI thread khi kéo slider. */
  intensity: SharedValue<number>;
  /** Matrix cuối cùng để truyền vào Skia ColorMatrix (đã blend cường độ). */
  matrix: SharedValue<number[]>;
  selectFilter: (preset: FilterPreset) => void;
}

/**
 * Quản lý filter đang chọn + cường độ. `matrix` là derived value: blend giữa
 * IDENTITY và matrix của preset theo `intensity` — tính trên UI thread nên
 * kéo slider cập nhật realtime, không gây re-render React.
 */
export function useFilterState(): FilterState {
  const [selectedId, setSelectedId] = useState(DEFAULT_FILTER_ID);
  const intensity = useSharedValue(1);
  const target = useSharedValue<number[]>(IDENTITY);

  const matrix = useDerivedValue(() =>
    lerpMatrix(IDENTITY, target.value, intensity.value)
  );

  const selectFilter = useCallback(
    (preset: FilterPreset) => {
      setSelectedId(preset.id);
      target.value = preset.matrix as number[];
      intensity.value = preset.id === DEFAULT_FILTER_ID ? 0 : 1;
    },
    [intensity, target]
  );

  return { selectedId, intensity, matrix, selectFilter };
}
