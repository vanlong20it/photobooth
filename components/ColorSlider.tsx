import React, { useCallback, useId, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

const THUMB = 26;
const TRACK_HEIGHT = 14;

interface ColorSliderProps {
  /** Giá trị hiện tại (JS state). */
  value: number;
  min: number;
  max: number;
  /** Các màu chặn của gradient track (hex). */
  gradient: string[];
  /** Cập nhật liên tục khi kéo (cho xem trước sống). */
  onChange: (value: number) => void;
  /** Gọi khi thả tay (commit ra ngoài). */
  onCommit: () => void;
}

/**
 * Slider có track gradient (SVG) — dùng cho color picker: kéo trên dải màu để
 * chọn Hue/Sắc độ/Độ sáng. Cập nhật state liên tục qua runOnJS, commit khi thả.
 */
export function ColorSlider({
  value,
  min,
  max,
  gradient,
  onChange,
  onCommit,
}: ColorSliderProps) {
  const [width, setWidth] = useState(0);
  const gradientId = useId();

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  }, []);

  const pan = Gesture.Pan()
    .onBegin((e) => {
      const p = Math.min(Math.max(e.x / (width || 1), 0), 1);
      runOnJS(onChange)(min + p * (max - min));
    })
    .onUpdate((e) => {
      const p = Math.min(Math.max(e.x / (width || 1), 0), 1);
      runOnJS(onChange)(min + p * (max - min));
    })
    .onEnd(() => {
      runOnJS(onCommit)();
    });

  const pct = (value - min) / (max - min);
  const clampedPct = Math.min(Math.max(pct, 0), 1);

  return (
    <GestureDetector gesture={pan}>
      <View onLayout={onLayout} style={styles.container}>
        {width > 0 ? (
          <Svg width={width} height={TRACK_HEIGHT}>
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                {gradient.map((color, i) => (
                  <Stop
                    key={i}
                    offset={gradient.length > 1 ? i / (gradient.length - 1) : 0}
                    stopColor={color}
                  />
                ))}
              </LinearGradient>
            </Defs>
            <Rect
              x={0}
              y={0}
              width={width}
              height={TRACK_HEIGHT}
              rx={TRACK_HEIGHT / 2}
              ry={TRACK_HEIGHT / 2}
              fill={`url(#${gradientId})`}
            />
          </Svg>
        ) : null}

        <View
          pointerEvents="none"
          style={[styles.thumb, { left: clampedPct * (width - THUMB) }]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    height: THUMB,
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
});
