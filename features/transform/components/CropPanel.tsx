import React from 'react';
import { ScrollView } from 'react-native';
import {
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  RotateCw,
} from 'lucide-react-native';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { Chip } from '@/components/Chip';
import { PressableScale } from '@/components/PressableScale';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TYPO } from '@/constants/typography';

export interface AspectPreset {
  label: string;
  value: number | null;
}

const PRESETS: AspectPreset[] = [
  { label: 'Tự do', value: null },
  { label: '1:1', value: 1 },
  { label: '4:5', value: 4 / 5 },
  { label: '3:4', value: 3 / 4 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
  { label: '2:3', value: 2 / 3 },
  { label: '3:2', value: 3 / 2 },
];

interface CropPanelProps {
  aspect: number | null;
  onAspect: (aspect: number | null) => void;
  onRotate: (deg: number) => void;
  onFlip: (dir: 'horizontal' | 'vertical') => void;
  onApply: () => void;
  busy: boolean;
}

function ToolButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: typeof RotateCcw;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <PressableScale onPress={onPress} disabled={disabled}>
      <VStack className="items-center gap-1">
        <AppIcon icon={icon} size="md" tone="default" />
        <Text className={TYPO.caption}>{label}</Text>
      </VStack>
    </PressableScale>
  );
}

/** Bảng điều khiển tab Cắt: xoay/lật + preset tỉ lệ + áp dụng. */
export function CropPanel({
  aspect,
  onAspect,
  onRotate,
  onFlip,
  onApply,
  busy,
}: CropPanelProps) {
  return (
    <VStack className="gap-3">
      <HStack className="justify-around px-6">
        <ToolButton
          icon={RotateCcw}
          label="Xoay trái"
          disabled={busy}
          onPress={() => onRotate(-90)}
        />
        <ToolButton
          icon={RotateCw}
          label="Xoay phải"
          disabled={busy}
          onPress={() => onRotate(90)}
        />
        <ToolButton
          icon={FlipHorizontal}
          label="Lật ngang"
          disabled={busy}
          onPress={() => onFlip('horizontal')}
        />
        <ToolButton
          icon={FlipVertical}
          label="Lật dọc"
          disabled={busy}
          onPress={() => onFlip('vertical')}
        />
      </HStack>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        <HStack className="gap-2">
          {PRESETS.map((p) => (
            <Chip
              key={p.label}
              label={p.label}
              selected={aspect === p.value}
              onPress={() => onAspect(p.value)}
            />
          ))}
        </HStack>
      </ScrollView>

      <VStack className="px-5">
        <PrimaryButton
          label={busy ? 'Đang xử lý…' : 'Áp dụng cắt'}
          onPress={onApply}
          isDisabled={busy}
        />
      </VStack>
    </VStack>
  );
}
