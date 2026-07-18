import React from 'react';
import { Text } from '@/components/ui/text';
import { PressableScale } from '@/components/PressableScale';

type Variant = 'solid' | 'outline';

interface PrimaryButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  isDisabled?: boolean;
  className?: string;
}

/**
 * Nút hành động chính. Màu brand nhất quán, tự kiểm soát style (không phụ thuộc
 * biến thể của gluestack Button) nên hiển thị đúng trên cả light & dark.
 */
export function PrimaryButton({
  label,
  onPress,
  variant = 'solid',
  isDisabled = false,
  className,
}: PrimaryButtonProps) {
  const solid = variant === 'solid';
  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      className={`h-[52px] flex-row items-center justify-center rounded-xl px-5 ${
        solid ? 'bg-brand' : 'border border-border bg-transparent'
      } ${isDisabled ? 'opacity-40' : ''} ${className ?? ''}`}
    >
      <Text
        className={`text-base font-semibold ${
          solid ? 'text-brand-foreground' : 'text-foreground'
        }`}
      >
        {label}
      </Text>
    </PressableScale>
  );
}
