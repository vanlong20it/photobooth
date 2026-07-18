import React from 'react';
import { ChevronLeft, SwitchCamera, Zap, ZapOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { AppIcon } from '@/components/AppIcon';
import type { FlashMode } from '@/features/camera/types';

interface CameraControlsProps {
  flash: FlashMode;
  hasFlash: boolean;
  capturing: boolean;
  disabled: boolean;
  onCycleFlash: () => void;
  onFlip: () => void;
  onCapture: () => void;
  onBack: () => void;
  /** Nội dung phụ hiển thị phía trên hàng nút (vd đếm ngược, tiến độ). */
  overlayTop?: React.ReactNode;
}

function RoundIconButton({
  onPress,
  disabled,
  children,
}: {
  onPress: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      className={`h-12 w-12 items-center justify-center rounded-full bg-black/40 ${
        disabled ? 'opacity-40' : ''
      }`}
    >
      {children}
    </Pressable>
  );
}

/**
 * Lớp điều khiển đè lên preview: back + flash (trên), shutter + flip (dưới).
 */
export function CameraControls({
  flash,
  hasFlash,
  capturing,
  disabled,
  onCycleFlash,
  onFlip,
  onCapture,
  onBack,
  overlayTop,
}: CameraControlsProps) {
  const insets = useSafeAreaInsets();

  return (
    <>
      {/* Thanh trên */}
      <HStack
        className="absolute left-0 right-0 items-center justify-between px-4"
        style={{ top: insets.top + 8 }}
      >
        <RoundIconButton onPress={onBack}>
          <AppIcon icon={ChevronLeft} size="md" tone="onDark" />
        </RoundIconButton>

        {hasFlash ? (
          <RoundIconButton onPress={onCycleFlash}>
            {flash === 'off' ? (
              <AppIcon icon={ZapOff} size="md" tone="onDark" />
            ) : (
              <HStack className="items-center">
                <AppIcon icon={Zap} size="md" tone="onDark" />
                {flash === 'auto' ? (
                  <Text className="text-[10px] font-bold text-white">A</Text>
                ) : null}
              </HStack>
            )}
          </RoundIconButton>
        ) : (
          <Box className="h-12 w-12" />
        )}
      </HStack>

      {/* Thanh dưới */}
      <Box
        className="absolute left-0 right-0"
        style={{ bottom: insets.bottom + 16 }}
      >
        {overlayTop ? <Box className="mb-4 px-4">{overlayTop}</Box> : null}

        <HStack className="items-center justify-between px-8">
          <Box className="h-12 w-12" />

          <Pressable
            onPress={onCapture}
            disabled={disabled || capturing}
            hitSlop={12}
            className={`h-20 w-20 items-center justify-center rounded-full border-4 border-white ${
              disabled ? 'opacity-40' : ''
            }`}
          >
            {capturing ? (
              <Spinner />
            ) : (
              <Box className="h-16 w-16 rounded-full bg-white" />
            )}
          </Pressable>

          <RoundIconButton onPress={onFlip} disabled={capturing}>
            <AppIcon icon={SwitchCamera} size="md" tone="onDark" />
          </RoundIconButton>
        </HStack>
      </Box>
    </>
  );
}
