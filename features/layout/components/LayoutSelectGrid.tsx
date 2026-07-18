import React, { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TYPO } from '@/constants/typography';
import { pickImages } from '@/lib/pickImages';
import { VStack } from '@/components/ui/vstack';
import type { PhotoLayout } from '@/types/layout';
import { LayoutCard } from '@/features/layout/components/LayoutCard';
import {
  DEFAULT_LAYOUT_ID,
  getLayoutById,
  LAYOUTS,
} from '@/features/layout/constants/layouts';
import { useSessionStore } from '@/store/session';

/**
 * Màn chọn layout: lưới 2 cột từ registry (config-driven). Chọn xong ghi vào
 * session và chuyển sang Camera.
 */
export function LayoutSelectGrid() {
  const router = useRouter();
  const setLayout = useSessionStore((s) => s.setLayout);
  const resetPhotos = useSessionStore((s) => s.resetPhotos);
  const setPhotos = useSessionStore((s) => s.setPhotos);
  const currentLayoutId = useSessionStore((s) => s.layout?.id);

  const [selectedId, setSelectedId] = useState<string>(
    currentLayoutId ?? DEFAULT_LAYOUT_ID
  );

  const handleSelect = useCallback((layout: PhotoLayout) => {
    setSelectedId(layout.id);
  }, []);

  const handleContinue = useCallback(() => {
    const layout = getLayoutById(selectedId);
    if (!layout) return;
    setLayout(layout);
    resetPhotos();
    router.push('/camera');
  }, [selectedId, setLayout, resetPhotos, router]);

  const handleImport = useCallback(async () => {
    const layout = getLayoutById(selectedId);
    if (!layout) return;
    const photos = await pickImages(layout.photoCount);
    if (photos.length === 0) return;
    setLayout(layout);
    setPhotos(photos);
    router.push('/review');
  }, [selectedId, setLayout, setPhotos, router]);

  return (
    <ScreenContainer>
      <ScreenHeader title="Chọn bố cục" />

      <Text className={`px-5 pb-2 ${TYPO.subtitle}`}>
        Bố cục quyết định số ảnh sẽ chụp.
      </Text>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Box className="flex-row flex-wrap">
          {LAYOUTS.map((layout, index) => (
            <Animated.View
              key={layout.id}
              entering={FadeInDown.delay(index * 50).duration(280)}
              style={{ width: '50%', padding: 8 }}
            >
              <LayoutCard
                layout={layout}
                selected={layout.id === selectedId}
                onPress={handleSelect}
              />
            </Animated.View>
          ))}
        </Box>
      </ScrollView>

      <VStack className="gap-3 border-t border-border px-5 pb-2 pt-3">
        <PrimaryButton label="Chụp ảnh" onPress={handleContinue} />
        <PrimaryButton
          label="Chọn ảnh từ máy"
          variant="outline"
          onPress={handleImport}
        />
      </VStack>
    </ScreenContainer>
  );
}
