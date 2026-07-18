import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, type SharedValue } from 'react-native-reanimated';
import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import type { CurveChannel, CurvePoint } from '@/types/curve';
import { makeCurveSampler } from '@/features/curve/utils/spline';

const MAX_SIZE = 260;
const CURVE_STEPS = 48;
/** Bán kính chọn/thêm điểm (chuẩn hoá theo cạnh khung). */
const HIT = 0.06;

const CHANNEL_COLOR: Record<CurveChannel, string> = {
  master: '#BA6A4C',
  red: '#E5484D',
  green: '#46A758',
  blue: '#3E7BFA',
};

interface CurveEditorProps {
  channel: CurveChannel;
  points: CurvePoint[];
  onChange: (points: CurvePoint[]) => void;
  /** Preview vùng tác động (mode 2 = curve theo tông). */
  maskMode: SharedValue<number>;
  maskCenter: SharedValue<number>;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Đồ thị tone curve tương tác: chạm gần điểm để kéo, chạm vùng trống để thêm
 * điểm. Điểm hai biên khoá trục X (0 và 1); điểm giữa kẹp giữa hai hàng xóm.
 */
function CurveEditorBase({
  channel,
  points,
  onChange,
  maskMode,
  maskCenter,
}: CurveEditorProps) {
  const [size, setSize] = useState(0);
  const sizeRef = useRef(0);
  const pointsRef = useRef(points);
  pointsRef.current = points;
  const activeRef = useRef<number | null>(null);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const w = Math.min(e.nativeEvent.layout.width, MAX_SIZE);
    sizeRef.current = w;
    setSize(w);
  }, []);

  const color = CHANNEL_COLOR[channel];

  // Đường cong (sample monotone-cubic) → SkPath theo pixel.
  const curvePath = useMemo(() => {
    const p = Skia.Path.Make();
    if (size <= 0) return p;
    const sampler = makeCurveSampler(points);
    for (let i = 0; i <= CURVE_STEPS; i++) {
      const x = i / CURVE_STEPS;
      const px = x * size;
      const py = (1 - sampler(x)) * size;
      if (i === 0) p.moveTo(px, py);
      else p.lineTo(px, py);
    }
    return p;
  }, [points, size]);

  // Lưới + đường chéo identity.
  const gridPath = useMemo(() => {
    const p = Skia.Path.Make();
    if (size <= 0) return p;
    p.addRect(Skia.XYWHRect(0, 0, size, size));
    for (let i = 1; i < 4; i++) {
      const t = (i / 4) * size;
      p.moveTo(t, 0);
      p.lineTo(t, size);
      p.moveTo(0, t);
      p.lineTo(size, t);
    }
    p.moveTo(0, size);
    p.lineTo(size, 0);
    return p;
  }, [size]);

  const handleBegin = useCallback(
    (x: number, y: number) => {
      const s = sizeRef.current;
      if (s <= 0) return;
      const nx = clamp01(x / s);
      const ny = clamp01(1 - y / s);
      maskMode.value = 2;
      maskCenter.value = nx;
      const pts = pointsRef.current;
      let idx = -1;
      let best = HIT;
      pts.forEach((pt, i) => {
        const d = Math.hypot(pt.x - nx, pt.y - ny);
        if (d < best) {
          best = d;
          idx = i;
        }
      });
      if (idx === -1) {
        const added: CurvePoint = { x: nx, y: ny };
        const next = [...pts, added].sort((a, b) => a.x - b.x);
        activeRef.current = next.indexOf(added);
        onChange(next);
      } else {
        activeRef.current = idx;
      }
    },
    [onChange, maskCenter, maskMode]
  );

  const handleDrag = useCallback(
    (x: number, y: number) => {
      const idx = activeRef.current;
      if (idx == null || idx < 0) return;
      const s = sizeRef.current;
      if (s <= 0) return;
      const pts = [...pointsRef.current];
      const n = pts.length;
      const ny = clamp01(1 - y / s);
      let nx = clamp01(x / s);
      if (idx === 0) nx = 0;
      else if (idx === n - 1) nx = 1;
      else
        nx = Math.min(
          Math.max(nx, pts[idx - 1].x + 0.001),
          pts[idx + 1].x - 0.001
        );
      pts[idx] = { x: nx, y: ny };
      maskCenter.value = nx;
      onChange(pts);
    },
    [onChange, maskCenter]
  );

  const handleEnd = useCallback(() => {
    activeRef.current = null;
    maskMode.value = 0;
  }, [maskMode]);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .onBegin((e) => {
          runOnJS(handleBegin)(e.x, e.y);
        })
        .onUpdate((e) => {
          runOnJS(handleDrag)(e.x, e.y);
        })
        .onFinalize(() => {
          runOnJS(handleEnd)();
        }),
    [handleBegin, handleDrag, handleEnd]
  );

  return (
    <View className="items-center px-5">
      <View onLayout={onLayout} style={{ width: '100%', maxWidth: MAX_SIZE }}>
        {size > 0 ? (
          <GestureDetector gesture={gesture}>
            <View style={{ width: size, height: size }}>
              <Canvas style={{ width: size, height: size }}>
                <Path
                  path={gridPath}
                  style="stroke"
                  strokeWidth={1}
                  color="#8888884D"
                />
                <Path
                  path={curvePath}
                  style="stroke"
                  strokeWidth={2.5}
                  color={color}
                />
                {points.map((pt, i) => (
                  <Circle
                    key={i}
                    cx={pt.x * size}
                    cy={(1 - pt.y) * size}
                    r={6}
                    color={color}
                  />
                ))}
              </Canvas>
            </View>
          </GestureDetector>
        ) : null}
      </View>
    </View>
  );
}

export const CurveEditor = React.memo(CurveEditorBase);
