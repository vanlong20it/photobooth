import React from 'react';
import { Text } from '@/components/ui/text';
import { PressableScale } from '@/components/PressableScale';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

/** Chip chọn nhanh: nổi bật brand khi được chọn, có hiệu ứng nhấn. */
export function Chip({ label, selected, onPress, onLongPress }: ChipProps) {
  return (
    <PressableScale
      onPress={onPress}
      onLongPress={onLongPress}
      className={`rounded-xl border px-4 py-2 ${
        selected ? 'border-brand bg-brand' : 'border-border bg-secondary'
      }`}
    >
      <Text
        className={`text-sm font-medium ${
          selected ? 'text-brand-foreground' : 'text-foreground'
        }`}
      >
        {label}
      </Text>
    </PressableScale>
  );
}
