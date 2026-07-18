import React, { useCallback, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { FlatList } from '@/components/ui/flat-list';
import { Images } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { PressableScale } from '@/components/PressableScale';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import type { GalleryItem } from '@/types/gallery';
import { PhotoViewer } from '@/features/gallery/components/PhotoViewer';
import { useGallery } from '@/features/gallery/hooks/useGallery';

const COLS = 3;
const GAP = 6;
const PADDING = 12;

/** Thư viện ảnh đã export: lưới thumbnail → mở viewer (zoom + hành động). */
export function GalleryGrid() {
  const router = useRouter();
  const { items, remove } = useGallery();
  const { width } = useWindowDimensions();
  const [viewer, setViewer] = useState<GalleryItem | null>(null);

  const itemSize = (width - PADDING * 2 - GAP * (COLS - 1)) / COLS;

  const renderItem = useCallback(
    ({ item }: { item: GalleryItem }) => (
      <PressableScale onPress={() => setViewer(item)}>
        <Box
          className="overflow-hidden rounded-xl bg-muted"
          style={{ width: itemSize, height: itemSize }}
        >
          <Image
            source={{ uri: item.uri }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={120}
            recyclingKey={item.id}
          />
        </Box>
      </PressableScale>
    ),
    [itemSize]
  );

  return (
    <>
      <ScreenContainer>
        <ScreenHeader title="Thư viện" />

        {items.length === 0 ? (
          <Center className="flex-1 px-8">
            <VStack className="w-full max-w-sm items-center gap-3">
              <Box className="mb-1 h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <AppIcon icon={Images} size="lg" tone="muted" />
              </Box>
              <Text className="text-center text-muted-foreground">
                Chưa có ảnh nào. Hãy chụp và xuất bộ ảnh đầu tiên của bạn.
              </Text>
              <PrimaryButton
                label="Bắt đầu chụp"
                className="mt-2 w-full"
                onPress={() => router.replace('/layout-select')}
              />
            </VStack>
          </Center>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            numColumns={COLS}
            columnWrapperStyle={{ gap: GAP }}
            contentContainerStyle={{ padding: PADDING, gap: GAP }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </ScreenContainer>

      <PhotoViewer
        item={viewer}
        onClose={() => setViewer(null)}
        onDeleted={remove}
      />
    </>
  );
}
