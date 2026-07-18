import React from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Camera, Settings as SettingsIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { PressableScale } from '@/components/PressableScale';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TYPO } from '@/constants/typography';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <HStack className="h-14 items-center justify-end px-4">
        <PressableScale
          onPress={() => router.push('/settings')}
          className="h-10 w-10 items-center justify-center rounded-full"
        >
          <AppIcon icon={SettingsIcon} size="md" tone="muted" />
        </PressableScale>
      </HStack>

      <Center className="flex-1 px-8">
        <Animated.View
          entering={FadeInDown.duration(420)}
          style={{ width: '100%', maxWidth: 384, alignItems: 'center', gap: 16 }}
        >
          <Box className="mb-2 h-20 w-20 items-center justify-center rounded-2xl bg-brand">
            <AppIcon icon={Camera} size="xl" tone="onDark" />
          </Box>

          <Text className={`text-center ${TYPO.hero}`}>AI Photobooth</Text>
          <Text className={`text-center ${TYPO.subtitle}`}>
            Chụp, ghép, chỉnh màu và lưu bộ ảnh của bạn — hoàn toàn offline.
          </Text>

          <VStack className="mt-8 w-full gap-3">
            <PrimaryButton
              label="Bắt đầu chụp"
              onPress={() => router.push('/layout-select')}
            />
            <PrimaryButton
              label="Thư viện"
              variant="outline"
              onPress={() => router.push('/gallery')}
            />
          </VStack>
        </Animated.View>
      </Center>
    </ScreenContainer>
  );
}
