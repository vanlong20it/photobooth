import React, { useCallback, useId } from 'react';
import { StyleSheet, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

const THUMB = 22;
const TRACK_HEIGHT = 4;
const GRADIENT_TRACK_HEIGHT = 12;

interface ReanimatedSliderProps {
  /** Giá trị hiện tại (shared value, cập nhật trên UI thread). */
  value: SharedValue<number>;
  min?: number;
  max?: number;
  /** Bước nhảy (snap) khi kéo, vd 0.25. */
  step?: number;
  /** Gọi liên tục khi kéo (dùng cho cập nhật realtime). */
  onChange?: (value: number) => void;
  /** Gọi khi thả tay (lưu/commit giá trị cuối). */
  onCommit?: (value: number) => void;
  /** Báo bắt đầu (true) / kết thúc (false) thao tác kéo. */
  onActiveChange?: (active: boolean) => void;
  fillColor?: string;
  trackColor?: string;
  /**
   * Nếu có: track hiển thị dải màu (LinearGradient) để thấy đang kéo qua màu
   * nào — dùng cho các slider màu (nhiệt độ, tông, hue/sat calibration). Khi
   * bật thì bỏ thanh fill (dải màu tự thể hiện).
   */
  gradientColors?: string[];
}

/**
 * Slider chạy trên UI thread (Pan + Reanimated). Thanh fill dùng `transform:
 * scaleX` (GPU, không animate layout) để mượt. `onChange` báo giá trị liên tục
 * lúc kéo; `onCommit` báo khi thả.
 */
export function ReanimatedSlider({
  value,
  min = 0,
  max = 1,
  step,
  onChange,
  onCommit,
  onActiveChange,
  fillColor = '#BA6A4C',
  trackColor = 'rgba(120,120,120,0.35)',
  gradientColors,
}: ReanimatedSliderProps) {
  const width = useSharedValue(0);
  // Bỏ ':' trong id của useId để hợp lệ khi tham chiếu url(#id) trong SVG.
  const gradientId = `slider-grad-${useId().replace(/:/g, '')}`;

  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      width.value = e.nativeEvent.layout.width;
    },
    [width]
  );

  const update = (x: number) => {
    'worklet';
    const w = width.value || 1;
    const pct = Math.min(Math.max(x / w, 0), 1);
    let next = min + pct * (max - min);
    if (step) {
      next = Math.min(Math.max(Math.round(next / step) * step, min), max);
    }
    value.value = next;
    if (onChange) runOnJS(onChange)(next);
  };

  const pan = Gesture.Pan()
    .onBegin((e) => {
      if (onActiveChange) runOnJS(onActiveChange)(true);
      update(e.x);
    })
    .onUpdate((e) => update(e.x))
    .onEnd(() => {
      if (onCommit) runOnJS(onCommit)(value.value);
    })
    .onFinalize(() => {
      if (onActiveChange) runOnJS(onActiveChange)(false);
    });

  const fillStyle = useAnimatedStyle(() => {
    const pct = (value.value - min) / (max - min);
    return { transform: [{ scaleX: Math.min(Math.max(pct, 0), 1) }] };
  });

  const thumbStyle = useAnimatedStyle(() => {
    const pct = (value.value - min) / (max - min);
    const clamped = Math.min(Math.max(pct, 0), 1);
    // Ẩn thumb đến khi đo được bề rộng để tránh "nhảy về đầu" lúc remount.
    return {
      opacity: width.value > 0 ? 1 : 0,
      transform: [{ translateX: clamped * (width.value - THUMB) }],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View onLayout={onLayout} style={styles.container}>
        {gradientColors && gradientColors.length >= 2 ? (
          <Animated.View style={styles.gradientTrack}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                  {gradientColors.map((c, i) => (
                    <Stop
                      key={i}
                      offset={i / (gradientColors.length - 1)}
                      stopColor={c}
                    />
                  ))}
                </LinearGradient>
              </Defs>
              <Rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill={`url(#${gradientId})`}
              />
            </Svg>
          </Animated.View>
        ) : (
          <>
            <Animated.View
              style={[styles.track, { backgroundColor: trackColor }]}
            />
            <Animated.View
              style={[styles.fill, fillStyle, { backgroundColor: fillColor }]}
            />
          </>
        )}
        <Animated.View
          style={[styles.thumb, thumbStyle, { borderColor: fillColor }]}
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 36,
    justifyContent: 'center',
  },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
  },
  gradientTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: GRADIENT_TRACK_HEIGHT,
    borderRadius: GRADIENT_TRACK_HEIGHT / 2,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    transformOrigin: 'left',
  },
  thumb: {
    position: 'absolute',
    left: 0,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 3,
    backgroundColor: '#FFFFFF',
  },
});
