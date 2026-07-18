import React from 'react';
import { Camera } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TYPO } from '@/constants/typography';
import { usePermissions } from '@/hooks/usePermissions';

interface CameraPermissionGateProps {
  children: React.ReactNode;
}

/** Chỉ render camera khi đã có quyền; nếu chưa, hiển thị màn xin quyền. */
export function CameraPermissionGate({ children }: CameraPermissionGateProps) {
  const { hasCamera, requestCamera } = usePermissions();

  if (hasCamera) {
    return <>{children}</>;
  }

  return (
    <ScreenContainer>
      <Center className="flex-1 px-8">
        <VStack className="w-full max-w-sm items-center gap-4">
          <Box className="h-16 w-16 items-center justify-center rounded-2xl bg-brand">
            <AppIcon icon={Camera} size="lg" tone="onDark" />
          </Box>
          <Text className={`text-center ${TYPO.title}`}>Cần quyền Camera</Text>
          <Text className={`text-center ${TYPO.subtitle}`}>
            AI Photobooth cần quyền truy cập Camera để chụp ảnh.
          </Text>
          <PrimaryButton
            label="Cấp quyền Camera"
            className="mt-2 w-full"
            onPress={requestCamera}
          />
        </VStack>
      </Center>
    </ScreenContainer>
  );
}
