import { useCallback, useMemo, useRef, useState } from 'react';
import type { SkImage } from '@shopify/react-native-skia';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { LutEntry } from '@/types/lut';
import { loadLutData } from '@/features/lut/services/lutLibrary';
import { buildLutImage, identityLut } from '@/features/lut/utils/lutTexture';

interface LutTexture {
  image: SkImage | null;
  size: number;
}

export interface LutState {
  selectedId: string | null;
  /** Cường độ LUT (0..1), cập nhật trên UI thread. */
  intensity: SharedValue<number>;
  /** Ảnh LUT hiện hành (identity khi chưa chọn). */
  lutImage: SkImage | null;
  lutSize: number;
  select: (entry: LutEntry | null) => void;
}

/**
 * Quản lý LUT đang chọn + cường độ, cache SkImage đã build theo id.
 */
export function useLutState(): LutState {
  const intensity = useSharedValue(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const identity = useMemo<LutTexture>(() => {
    const data = identityLut();
    return { image: buildLutImage(data), size: data.size };
  }, []);

  const [current, setCurrent] = useState<LutTexture>(identity);
  const cache = useRef(new Map<string, LutTexture>());

  const select = useCallback(
    async (entry: LutEntry | null) => {
      if (!entry) {
        setSelectedId(null);
        intensity.value = 0;
        setCurrent(identity);
        return;
      }

      setSelectedId(entry.id);
      intensity.value = 1;

      const cached = cache.current.get(entry.id);
      if (cached) {
        setCurrent(cached);
        return;
      }

      const data = await loadLutData(entry);
      if (!data) {
        setSelectedId(null);
        intensity.value = 0;
        setCurrent(identity);
        return;
      }
      const image = buildLutImage(data);
      const texture: LutTexture = { image, size: data.size };
      cache.current.set(entry.id, texture);
      setCurrent(texture);
    },
    [identity, intensity]
  );

  return {
    selectedId,
    intensity,
    lutImage: current.image,
    lutSize: current.size,
    select,
  };
}
