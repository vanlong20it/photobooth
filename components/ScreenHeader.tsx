import React from 'react';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { AppIcon } from '@/components/AppIcon';
import { PressableScale } from '@/components/PressableScale';
import { TYPO } from '@/constants/typography';

interface ScreenHeaderProps {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  hideBack?: boolean;
}

/** Header chuẩn: nút quay lại, tiêu đề giữa, action tuỳ chọn bên phải. */
export function ScreenHeader({
  title,
  actionLabel,
  onAction,
  hideBack = false,
}: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <HStack className="h-14 items-center justify-between px-2">
      <Box className="w-24">
        {!hideBack ? (
          <PressableScale
            onPress={() => router.back()}
            hitSlop={10}
            className="h-10 w-10 items-center justify-center rounded-full"
          >
            <AppIcon icon={ChevronLeft} size="lg" tone="muted" />
          </PressableScale>
        ) : null}
      </Box>

      {title ? <Text className={TYPO.title}>{title}</Text> : <Box />}

      <Box className="w-24 items-end">
        {actionLabel && onAction ? (
          <PressableScale
            onPress={onAction}
            hitSlop={10}
            className="rounded-xl bg-brand px-4 py-2"
          >
            <Text className="text-sm font-semibold text-brand-foreground">
              {actionLabel}
            </Text>
          </PressableScale>
        ) : null}
      </Box>
    </HStack>
  );
}
