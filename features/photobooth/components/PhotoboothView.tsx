import React, { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Grid3x3, Ruler } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { PressableScale } from '@/components/PressableScale';
import {
  AspectSelector,
  CameraControls,
  CameraPermissionGate,
  CameraStage,
  LevelIndicator,
  ZoomSelector,
  useCameraController,
  useIsScreenActive,
} from '@/features/camera';
import { CaptureProgress } from '@/features/photobooth/components/CaptureProgress';
import { CountdownOverlay } from '@/features/photobooth/components/CountdownOverlay';
import { FlashOverlay } from '@/features/photobooth/components/FlashOverlay';
import { useCaptureSequence } from '@/features/photobooth/hooks/useCaptureSequence';
import type { CameraGrid } from '@/types/settings';
import { useSettingsStore } from '@/store/settings';
import { useSessionStore } from '@/store/session';

const GRID_CYCLE: CameraGrid[] = ['off', 'thirds', 'golden', 'center'];

function ToggleIconBtn({
  icon,
  active,
  onPress,
}: {
  icon: typeof Grid3x3;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      hitSlop={8}
      className="h-11 w-11 items-center justify-center rounded-full bg-black/40"
    >
      <AppIcon icon={icon} size="md" tone={active ? 'brand' : 'onDark'} />
    </PressableScale>
  );
}

/**
 * Trải nghiệm chụp photobooth: đếm ngược → flash + chụp → delay, lặp theo layout.
 * Hỗ trợ tỉ lệ khung, lưới bố cục, thanh cân bằng, chạm lấy nét, chọn tiêu cự.
 */
export function PhotoboothView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const controller = useCameraController();
  const isActive = useIsScreenActive();

  const layout = useSessionStore((s) => s.layout);
  const addPhoto = useSessionStore((s) => s.addPhoto);
  const resetPhotos = useSessionStore((s) => s.resetPhotos);

  const countdown = useSettingsStore((s) => s.countdown);
  const delayMs = useSettingsStore((s) => s.captureDelayMs);
  const shutterSound = useSettingsStore((s) => s.shutterSound);
  const haptics = useSettingsStore((s) => s.haptics);
  const cameraAspect = useSettingsStore((s) => s.cameraAspect);
  const setCameraAspect = useSettingsStore((s) => s.setCameraAspect);
  const cameraGrid = useSettingsStore((s) => s.cameraGrid);
  const setCameraGrid = useSettingsStore((s) => s.setCameraGrid);
  const cameraLevel = useSettingsStore((s) => s.cameraLevel);
  const toggleCameraLevel = useSettingsStore((s) => s.toggleCameraLevel);

  const photoCount = layout?.photoCount ?? 1;

  const handleComplete = useCallback(() => {
    router.push('/review');
  }, [router]);

  const sequence = useCaptureSequence({
    controller,
    photoCount,
    countdownSeconds: countdown,
    delayMs,
    shutterSound,
    haptics,
    onPhoto: addPhoto,
    onComplete: handleComplete,
  });

  const handleStart = useCallback(() => {
    resetPhotos();
    sequence.start();
  }, [resetPhotos, sequence]);

  const cycleGrid = useCallback(() => {
    const idx = GRID_CYCLE.indexOf(cameraGrid);
    setCameraGrid(GRID_CYCLE[(idx + 1) % GRID_CYCLE.length]);
  }, [cameraGrid, setCameraGrid]);

  return (
    <CameraPermissionGate>
      <Box className="flex-1 bg-black">
        <CameraStage
          controller={controller}
          isActive={isActive}
          aspect={cameraAspect}
          grid={cameraGrid}
        />

        {cameraLevel && !sequence.running ? <LevelIndicator /> : null}

        {!sequence.running ? (
          <Box
            className="absolute left-0 right-0 items-center"
            style={{ top: insets.top + 12 }}
            pointerEvents="box-none"
          >
            <AspectSelector value={cameraAspect} onChange={setCameraAspect} />
          </Box>
        ) : null}

        {!sequence.running ? (
          <VStack
            className="absolute right-4 gap-3"
            style={{ top: insets.top + 64 }}
            pointerEvents="box-none"
          >
            <ToggleIconBtn
              icon={Grid3x3}
              active={cameraGrid !== 'off'}
              onPress={cycleGrid}
            />
            <ToggleIconBtn
              icon={Ruler}
              active={cameraLevel}
              onPress={toggleCameraLevel}
            />
          </VStack>
        ) : null}

        <CameraControls
          flash={controller.flash}
          hasFlash={controller.hasFlash}
          capturing={sequence.running}
          disabled={!controller.isInitialized}
          onCycleFlash={controller.cycleFlash}
          onFlip={controller.flipCamera}
          onCapture={handleStart}
          onBack={() => router.back()}
          overlayTop={
            <VStack className="items-center gap-2">
              {!sequence.running ? (
                <ZoomSelector controller={controller} />
              ) : null}
              <CaptureProgress
                total={photoCount}
                capturedCount={sequence.capturedCount}
                currentIndex={sequence.currentIndex}
                running={sequence.running}
              />
              <Text className="text-xs text-white/80">
                {sequence.running
                  ? `Ảnh ${sequence.currentIndex + 1}/${photoCount}`
                  : `${layout?.name ?? 'Photobooth'} • ${photoCount} ảnh`}
              </Text>
            </VStack>
          }
        />

        {/* Trên cùng: số đếm ngược (không bị cụm nút dưới che), rồi flash phủ hết. */}
        <CountdownOverlay
          value={sequence.countdownValue}
          visible={sequence.phase === 'countdown'}
        />
        <FlashOverlay opacity={sequence.flashOpacity} />
      </Box>
    </CameraPermissionGate>
  );
}
