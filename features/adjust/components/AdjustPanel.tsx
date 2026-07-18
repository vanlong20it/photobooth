import React, { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Chip } from '@/components/Chip';
import { PressableScale } from '@/components/PressableScale';
import { ReanimatedSlider } from '@/components/ReanimatedSlider';
import type { AdjustmentKey } from '@/types/adjustment';
import { ADJUSTMENTS } from '@/features/adjust/constants/adjustments';
import type { AdjustmentValues } from '@/features/adjust/hooks/useAdjustments';

interface AdjustPanelProps {
  values: AdjustmentValues;
  onReset: () => void;
}

/** Dải màu cho các thông số liên quan màu (để thấy đang kéo qua màu nào). */
const GRADIENTS: Partial<Record<AdjustmentKey, string[]>> = {
  temperature: ['#4A90D9', '#C8C8C8', '#E8A33D'],
  tintAdj: ['#C25BB0', '#C8C8C8', '#5FB35F'],
};

/**
 * Bảng chỉnh sửa: chọn một thông số để hiện slider tương ứng (dải riêng).
 * Nút "Đặt lại" đưa mọi thông số về 0.
 */
function AdjustPanelBase({ values, onReset }: AdjustPanelProps) {
  const [activeKey, setActiveKey] = useState<AdjustmentKey>('exposure');

  const activeConfig = useMemo(
    () => ADJUSTMENTS.find((a) => a.key === activeKey) ?? ADJUSTMENTS[0],
    [activeKey]
  );

  return (
    <VStack className="gap-3">
      <VStack className="gap-1 px-5">
        <HStack className="items-center justify-between">
          <Text className="text-sm font-medium text-foreground">
            {activeConfig.name}
          </Text>
          <PressableScale
            onPress={onReset}
            className="border border-border px-3 py-1"
          >
            <Text className="text-xs font-semibold text-foreground">Đặt lại</Text>
          </PressableScale>
        </HStack>
        <ReanimatedSlider
          key={activeKey}
          value={values[activeKey]}
          min={activeConfig.min}
          max={activeConfig.max}
          gradientColors={GRADIENTS[activeKey]}
        />
      </VStack>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        <HStack className="gap-2">
          {ADJUSTMENTS.map((cfg) => (
            <Chip
              key={cfg.key}
              label={cfg.name}
              selected={cfg.key === activeKey}
              onPress={() => setActiveKey(cfg.key)}
            />
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  );
}

export const AdjustPanel = React.memo(AdjustPanelBase);
