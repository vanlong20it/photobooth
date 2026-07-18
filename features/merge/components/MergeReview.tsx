import React, { useCallback, useEffect } from 'react';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useMerge } from '@/features/merge/hooks/useMerge';
import { deleteMergedFile } from '@/features/merge/services/mergeService';
import { useSessionStore } from '@/store/session';

/**
 * Xem lại & ghép: tự ghép khi đủ ảnh (theo tham số khung trong session), rồi
 * chuyển sang chỉnh sửa (tuỳ chỉnh khung nằm ở Editor) hoặc chụp lại.
 */
export function MergeReview() {
  const router = useRouter();
  const layout = useSessionStore((s) => s.layout);
  const photos = useSessionStore((s) => s.photos);
  const mergedUri = useSessionStore((s) => s.mergedUri);
  const setMergedUri = useSessionStore((s) => s.setMergedUri);
  const resetPhotos = useSessionStore((s) => s.resetPhotos);
  const frameEnabled = useSessionStore((s) => s.frameEnabled);
  const frameColor = useSessionStore((s) => s.frameColor);
  const frameThickness = useSessionStore((s) => s.frameThickness);
  const frameRadius = useSessionStore((s) => s.frameRadius);

  const { merging, error, merge } = useMerge();

  const isComplete = !!layout && photos.length >= layout.photoCount;

  const runMerge = useCallback(async () => {
    if (!layout) return;
    const options = frameEnabled
      ? {
          background: frameColor ?? undefined,
          thickness: frameThickness,
          radius: frameRadius,
        }
      : { thickness: 0, radius: 0 };
    const result = await merge(layout, photos, options);
    if (result) setMergedUri(result.uri);
  }, [
    frameEnabled,
    frameColor,
    frameRadius,
    frameThickness,
    layout,
    merge,
    photos,
    setMergedUri,
  ]);

  useEffect(() => {
    if (isComplete && !mergedUri && !merging && !error) {
      void runMerge();
    }
  }, [isComplete, mergedUri, merging, error, runMerge]);

  const handleRetake = useCallback(() => {
    if (mergedUri) deleteMergedFile(mergedUri);
    resetPhotos();
    router.replace('/camera');
  }, [mergedUri, resetPhotos, router]);

  return (
    <ScreenContainer>
      <ScreenHeader title="Xem lại" />

      <Box className="flex-1 px-5 py-2">
        {!isComplete ? (
          <Center className="flex-1">
            <Text className="text-center text-muted-foreground">
              Chưa đủ ảnh cho bố cục này. Hãy quay lại và chụp.
            </Text>
          </Center>
        ) : error ? (
          <Center className="flex-1 gap-3">
            <Text className="text-center text-destructive">{error}</Text>
            <PrimaryButton label="Thử lại" onPress={runMerge} />
          </Center>
        ) : (
          <Center className="flex-1">
            <Box
              className="w-full overflow-hidden rounded-2xl bg-muted"
              style={{ aspectRatio: layout?.aspectRatio ?? 1, maxHeight: '100%' }}
            >
              {mergedUri ? (
                <Image
                  source={{ uri: mergedUri }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="contain"
                  transition={150}
                />
              ) : (
                <Center className="flex-1 gap-3">
                  <Spinner />
                  <Text className="text-muted-foreground">Đang ghép ảnh…</Text>
                </Center>
              )}
            </Box>
          </Center>
        )}
      </Box>

      <VStack className="gap-3 border-t border-border px-5 pb-2 pt-3">
        <PrimaryButton
          label="Chỉnh sửa"
          onPress={() => router.push('/editor')}
          isDisabled={!mergedUri}
        />
        <PrimaryButton
          label="Chụp lại"
          variant="outline"
          onPress={handleRetake}
        />
      </VStack>
    </ScreenContainer>
  );
}
