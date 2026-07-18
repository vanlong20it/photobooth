import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Chip } from '@/components/Chip';
import { PressableScale } from '@/components/PressableScale';
import { ReanimatedSlider } from '@/components/ReanimatedSlider';
import type { CalibrationPrimary } from '@/types/calibration';
import {
  CALIBRATION_PRIMARIES,
  SHADOW_TINT_GRADIENT,
} from '@/features/calibration/constants/calibration';
import type { CalibrationValues } from '@/features/calibration/hooks/useCalibration';

interface CalibrationPanelProps {
  values: CalibrationValues;
  onReset: () => void;
  /** Preview vùng tác động (mode 3 = primary hue, 4 = shadow tint). */
  maskMode: SharedValue<number>;
  maskCenter: SharedValue<number>;
}

/**
 * Bảng Color Calibration: Shadow tint (chung) + chọn màu gốc (Đỏ/Lục/Lam) để
 * hiện 2 slider Sắc độ (Hue) + Bão hoà (Sat) tương ứng. Nút "Đặt lại" đưa mọi
 * tham số về 0.
 */
function CalibrationPanelBase({
  values,
  onReset,
  maskMode,
  maskCenter,
}: CalibrationPanelProps) {
  const [primary, setPrimary] = useState<CalibrationPrimary>('red');

  const cfg = useMemo(
    () =>
      CALIBRATION_PRIMARIES.find((p) => p.primary === primary) ??
      CALIBRATION_PRIMARIES[0],
    [primary]
  );

  // Kéo shadow tint → hiện vùng tối; kéo hue/sat primary → hiện vùng màu đó.
  const setShadowMask = useCallback(
    (active: boolean) => {
      maskMode.value = active ? 4 : 0;
    },
    [maskMode]
  );
  const setPrimaryMask = useCallback(
    (active: boolean) => {
      maskMode.value = active ? 3 : 0;
      if (active) maskCenter.value = cfg.center;
    },
    [cfg.center, maskCenter, maskMode]
  );

  return (
    <VStack className="gap-3">
      <VStack className="gap-1 px-5">
        <HStack className="items-center justify-between">
          <Text className="text-sm font-medium text-foreground">
            Tông vùng tối
          </Text>
          <PressableScale
            onPress={onReset}
            className="border border-border px-3 py-1"
          >
            <Text className="text-xs font-semibold text-foreground">Đặt lại</Text>
          </PressableScale>
        </HStack>
        <ReanimatedSlider
          value={values.shadowTint}
          min={-1}
          max={1}
          gradientColors={SHADOW_TINT_GRADIENT}
          onActiveChange={setShadowMask}
        />
      </VStack>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        <HStack className="gap-2">
          {CALIBRATION_PRIMARIES.map((p) => (
            <Chip
              key={p.primary}
              label={p.label}
              selected={p.primary === primary}
              onPress={() => setPrimary(p.primary)}
            />
          ))}
        </HStack>
      </ScrollView>

      <VStack className="gap-1 px-5">
        <Text className="text-sm font-medium text-foreground">
          Sắc độ {cfg.label}
        </Text>
        <ReanimatedSlider
          key={`${primary}-hue`}
          value={values[cfg.hueKey]}
          min={-1}
          max={1}
          gradientColors={cfg.hueGradient}
          onActiveChange={setPrimaryMask}
        />
      </VStack>

      <VStack className="gap-1 px-5">
        <Text className="text-sm font-medium text-foreground">
          Bão hoà {cfg.label}
        </Text>
        <ReanimatedSlider
          key={`${primary}-sat`}
          value={values[cfg.satKey]}
          min={-1}
          max={1}
          gradientColors={cfg.satGradient}
          onActiveChange={setPrimaryMask}
        />
      </VStack>
    </VStack>
  );
}

export const CalibrationPanel = React.memo(CalibrationPanelBase);
