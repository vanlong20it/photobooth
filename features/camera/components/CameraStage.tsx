import React, { memo, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Camera } from 'react-native-vision-camera';
import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';
import type { CameraController } from '@/features/camera/hooks/useCameraController';
import { GridOverlay } from '@/features/camera/components/GridOverlay';
import { aspectRatioValue } from '@/features/camera/constants/aspects';
import type { CameraAspect, CameraGrid } from '@/types/settings';

// Cho phép animate prop `zoom` của Camera trên UI thread.
Animated.addWhitelistedNativeProps({ zoom: true });
const ReanimatedCamera = Animated.createAnimatedComponent(Camera);

const RETICLE = 72;

interface CameraStageProps {
  controller: CameraController;
  isActive: boolean;
  aspect: CameraAspect;
  grid: CameraGrid;
}

/**
 * Vùng preview camera + cử chỉ: pinch zoom (UI thread), chạm để lấy nét (kèm
 * vòng lấy nét hiển thị), lưới hỗ trợ bố cục; đóng khung theo tỉ lệ đã chọn.
 */
function CameraStageBase({ controller, isActive, aspect, grid }: CameraStageProps) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const {
    device,
    format,
    cameraRef,
    zoom,
    minZoom,
    maxZoom,
    onInitialized,
    focus,
  } = controller;

  const savedZoom = useSharedValue(minZoom);
  const focusX = useSharedValue(0);
  const focusY = useSharedValue(0);
  const focusOpacity = useSharedValue(0);
  const focusScale = useSharedValue(1);

  const gesture = useMemo(() => {
    const pinch = Gesture.Pinch()
      .onBegin(() => {
        savedZoom.value = zoom.value;
      })
      .onUpdate((e) => {
        const next = savedZoom.value * e.scale;
        zoom.value = Math.min(Math.max(next, minZoom), maxZoom);
      });

    const tap = Gesture.Tap().onEnd((e) => {
      focusX.value = e.x;
      focusY.value = e.y;
      focusScale.value = withSequence(
        withTiming(1.4, { duration: 0 }),
        withTiming(1, { duration: 250 })
      );
      focusOpacity.value = withSequence(
        withTiming(1, { duration: 80 }),
        withTiming(1, { duration: 500 }),
        withTiming(0, { duration: 300 })
      );
      runOnJS(focus)({ x: e.x, y: e.y });
    });

    return Gesture.Simultaneous(pinch, tap);
  }, [focus, focusOpacity, focusScale, focusX, focusY, maxZoom, minZoom, savedZoom, zoom]);

  const animatedProps = useAnimatedProps(() => ({ zoom: zoom.value }), [zoom]);

  const reticleStyle = useAnimatedStyle(() => ({
    opacity: focusOpacity.value,
    transform: [
      { translateX: focusX.value - RETICLE / 2 },
      { translateY: focusY.value - RETICLE / 2 },
      { scale: focusScale.value },
    ],
  }));

  const ratio = aspectRatioValue(aspect);
  let boxW = screenW;
  let boxH = screenH;
  if (ratio) {
    boxW = screenW;
    boxH = screenW / ratio;
    if (boxH > screenH) {
      boxH = screenH;
      boxW = screenH * ratio;
    }
  }

  if (!device) {
    return (
      <Center className="flex-1 bg-black px-8">
        <Text className="text-center text-white">
          Không tìm thấy camera trên thiết bị.
        </Text>
      </Center>
    );
  }

  return (
    <View style={styles.stage}>
      <View style={{ width: boxW, height: boxH, overflow: 'hidden' }}>
        <GestureDetector gesture={gesture}>
          <ReanimatedCamera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isActive}
            photo
            format={format}
            resizeMode="cover"
            onInitialized={onInitialized}
            animatedProps={animatedProps}
          />
        </GestureDetector>

        <GridOverlay type={grid} />

        <Animated.View
          pointerEvents="none"
          style={[styles.reticle, reticleStyle]}
        />
      </View>
    </View>
  );
}

export const CameraStage = memo(CameraStageBase);

const styles = StyleSheet.create({
  stage: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reticle: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: RETICLE,
    height: RETICLE,
    borderRadius: RETICLE / 2,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
