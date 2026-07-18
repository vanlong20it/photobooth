import React, { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Chip } from '@/components/Chip';
import { PressableScale } from '@/components/PressableScale';
import type { CurveChannel, CurvePoint } from '@/types/curve';
import { CurveEditor } from '@/features/curve/components/CurveEditor';
import type { Curve } from '@/features/curve/hooks/useCurve';
import {
  defaultCurvePoints,
  type CurvePointsByChannel,
} from '@/features/curve/utils/curveTexture';

const CHANNELS: { value: CurveChannel; label: string }[] = [
  { value: 'master', label: 'Tổng' },
  { value: 'red', label: 'Đỏ' },
  { value: 'green', label: 'Lục' },
  { value: 'blue', label: 'Lam' },
];

interface CurvePanelProps {
  curve: Curve;
  /** Preview vùng tác động (mode 2 = curve theo tông). */
  maskMode: SharedValue<number>;
  maskCenter: SharedValue<number>;
}

/**
 * Bảng Tone Curve: đồ thị kéo điểm + chọn kênh Tổng/Đỏ/Lục/Lam. Điểm control
 * (React state) giữ CỤC BỘ ở đây → kéo curve chỉ re-render panel này, không
 * đụng EditorView. Mỗi thay đổi bake texture qua `curve.apply`.
 */
function CurvePanelBase({ curve, maskMode, maskCenter }: CurvePanelProps) {
  const [points, setPoints] = useState<CurvePointsByChannel>(() =>
    defaultCurvePoints()
  );
  const [channel, setChannel] = useState<CurveChannel>('master');

  const setChannelPoints = useCallback(
    (c: CurveChannel, pts: CurvePoint[]) => {
      setPoints((prev) => {
        const next = { ...prev, [c]: pts };
        curve.apply(next);
        return next;
      });
    },
    [curve]
  );

  const reset = useCallback(() => {
    const def = defaultCurvePoints();
    setPoints(def);
    curve.apply(def);
  }, [curve]);

  return (
    <VStack className="gap-3">
      <HStack className="items-center justify-between px-5">
        <Text className="text-sm font-medium text-foreground">Đường cong</Text>
        <PressableScale
          onPress={reset}
          className="rounded-xl border border-border px-3 py-1"
        >
          <Text className="text-xs font-semibold text-foreground">Đặt lại</Text>
        </PressableScale>
      </HStack>

      <CurveEditor
        channel={channel}
        points={points[channel]}
        onChange={(pts) => setChannelPoints(channel, pts)}
        maskMode={maskMode}
        maskCenter={maskCenter}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        <HStack className="gap-2">
          {CHANNELS.map((c) => (
            <Chip
              key={c.value}
              label={c.label}
              selected={c.value === channel}
              onPress={() => setChannel(c.value)}
            />
          ))}
        </HStack>
      </ScrollView>
    </VStack>
  );
}

export const CurvePanel = React.memo(CurvePanelBase);
