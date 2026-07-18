import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Chip } from '@/components/Chip';
import { PressableScale } from '@/components/PressableScale';
import { ReanimatedSlider } from '@/components/ReanimatedSlider';
import type { HslBand } from '@/types/hsl';
import { HSL_BANDS } from '@/features/hsl/constants/hsl';
import type { HslValues } from '@/features/hsl/hooks/useHsl';

interface HslPanelProps {
  values: HslValues;
  onReset: () => void;
  /** Preview vùng tác động (mode 1 = HSL band). */
  maskMode: SharedValue<number>;
  maskCenter: SharedValue<number>;
}

/**
 * Bảng HSL / Color Mixer: chọn dải màu (8) rồi chỉnh Sắc độ (Hue) / Bão hoà
 * (Sat) / Độ sáng (Lum) cho riêng dải đó. Nút "Đặt lại" đưa mọi tham số về 0.
 */
function HslPanelBase({
  values,
  onReset,
  maskMode,
  maskCenter,
}: HslPanelProps) {
  const [band, setBand] = useState<HslBand>('red');

  const cfg = useMemo(
    () => HSL_BANDS.find((b) => b.band === band) ?? HSL_BANDS[0],
    [band]
  );

  const satGradient = useMemo(() => ['#8A8A8A', cfg.color], [cfg.color]);
  const lumGradient = useMemo(
    () => ['#1A1A1A', cfg.color, '#F2F2F2'],
    [cfg.color]
  );

  // Khi kéo bất kỳ slider của dải → hiện vùng ảnh thuộc dải màu đó.
  const setMask = useCallback(
    (active: boolean) => {
      maskMode.value = active ? 1 : 0;
      if (active) maskCenter.value = cfg.center;
    },
    [cfg.center, maskCenter, maskMode]
  );

  return (
    <VStack className="gap-3">
      <HStack className="items-center justify-between px-5">
        <Text className="text-sm font-medium text-foreground">
          Màu {cfg.label}
        </Text>
        <PressableScale
          onPress={onReset}
          className="border border-border px-3 py-1"
        >
          <Text className="text-xs font-semibold text-foreground">Đặt lại</Text>
        </PressableScale>
      </HStack>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        <HStack className="gap-2">
          {HSL_BANDS.map((b) => (
            <Chip
              key={b.band}
              label={b.label}
              selected={b.band === band}
              onPress={() => setBand(b.band)}
            />
          ))}
        </HStack>
      </ScrollView>

      <VStack className="gap-1 px-5">
        <Text className="text-xs text-muted-foreground">Sắc độ</Text>
        <ReanimatedSlider
          key={`${band}-h`}
          value={values[cfg.hueKey]}
          min={-1}
          max={1}
          gradientColors={cfg.hueGradient}
          onActiveChange={setMask}
        />
      </VStack>

      <VStack className="gap-1 px-5">
        <Text className="text-xs text-muted-foreground">Bão hoà</Text>
        <ReanimatedSlider
          key={`${band}-s`}
          value={values[cfg.satKey]}
          min={-1}
          max={1}
          gradientColors={satGradient}
          onActiveChange={setMask}
        />
      </VStack>

      <VStack className="gap-1 px-5">
        <Text className="text-xs text-muted-foreground">Độ sáng</Text>
        <ReanimatedSlider
          key={`${band}-l`}
          value={values[cfg.lumKey]}
          min={-1}
          max={1}
          gradientColors={lumGradient}
          onActiveChange={setMask}
        />
      </VStack>
    </VStack>
  );
}

export const HslPanel = React.memo(HslPanelBase);
