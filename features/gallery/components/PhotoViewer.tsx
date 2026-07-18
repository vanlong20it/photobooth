import React, { useCallback } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pencil, Share2, Trash2, X } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { PressableScale } from '@/components/PressableScale';
import type { GalleryItem } from '@/types/gallery';
import { shareImage } from '@/features/export/services/exportService';
import { useSessionStore } from '@/store/session';

interface PhotoViewerProps {
  item: GalleryItem | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}

function ActionButton({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableScale onPress={onPress}>
      <VStack className="items-center gap-1 rounded-xl bg-black/40 px-5 py-2">
        {icon}
        <Text className="text-xs text-white">{label}</Text>
      </VStack>
    </PressableScale>
  );
}

/**
 * Xem ảnh toàn màn hình: pinch để zoom, kéo để di chuyển; kèm Chia sẻ / Chỉnh
 * lại (nếu còn project nguồn) / Xoá.
 */
export function PhotoViewer({ item, onClose, onDeleted }: PhotoViewerProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const setMergedUri = useSessionStore((s) => s.setMergedUri);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);

  const resetTransform = useCallback(() => {
    scale.value = 1;
    savedScale.value = 1;
    tx.value = 0;
    ty.value = 0;
    savedTx.value = 0;
    savedTy.value = 0;
  }, [savedScale, savedTx, savedTy, scale, tx, ty]);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.min(Math.max(savedScale.value * e.scale, 1), 5);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value <= 1) {
        tx.value = withTiming(0);
        ty.value = withTiming(0);
        savedTx.value = 0;
        savedTy.value = 0;
      }
    });

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      tx.value = savedTx.value + e.translationX;
      ty.value = savedTy.value + e.translationY;
    })
    .onEnd(() => {
      savedTx.value = tx.value;
      savedTy.value = ty.value;
    });

  const gesture = Gesture.Simultaneous(pinch, pan);

  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
    ],
  }));

  const handleClose = useCallback(() => {
    resetTransform();
    onClose();
  }, [onClose, resetTransform]);

  const handleShare = useCallback(() => {
    if (item) void shareImage(item.uri);
  }, [item]);

  const handleReedit = useCallback(() => {
    if (!item?.projectUri) return;
    setMergedUri(item.projectUri);
    handleClose();
    router.push('/editor');
  }, [handleClose, item, router, setMergedUri]);

  const handleDelete = useCallback(() => {
    if (!item) return;
    Alert.alert('Xoá ảnh', 'Bạn chắc chắn muốn xoá ảnh này?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá',
        style: 'destructive',
        onPress: () => {
          onDeleted(item.id);
          handleClose();
        },
      },
    ]);
  }, [handleClose, item, onDeleted]);

  if (!item) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      style={[StyleSheet.absoluteFill, styles.backdrop]}
    >
      <GestureDetector gesture={gesture}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.center]}>
          <Animated.View style={imageStyle}>
            <Image
              source={{ uri: item.uri }}
              style={{ width: '100%', aspectRatio: item.width / item.height }}
              contentFit="contain"
            />
          </Animated.View>
        </Animated.View>
      </GestureDetector>

      <Box style={{ position: 'absolute', top: insets.top + 8, right: 12 }}>
        <PressableScale
          onPress={handleClose}
          className="h-11 w-11 items-center justify-center rounded-full bg-black/40"
        >
          <AppIcon icon={X} size="md" tone="onDark" />
        </PressableScale>
      </Box>

      <HStack
        className="justify-center gap-4"
        style={{ position: 'absolute', bottom: insets.bottom + 20, left: 0, right: 0 }}
      >
        <ActionButton
          icon={<AppIcon icon={Share2} size="md" tone="onDark" />}
          label="Chia sẻ"
          onPress={handleShare}
        />
        {item.projectUri ? (
          <ActionButton
            icon={<AppIcon icon={Pencil} size="md" tone="onDark" />}
            label="Chỉnh lại"
            onPress={handleReedit}
          />
        ) : null}
        <ActionButton
          icon={<AppIcon icon={Trash2} size="md" tone="destructive" />}
          label="Xoá"
          onPress={handleDelete}
        />
      </HStack>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#000000' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
