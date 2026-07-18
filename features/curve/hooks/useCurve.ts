import { useCallback, useEffect, useRef } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { SkImage } from '@shopify/react-native-skia';
import type { CurvePoint } from '@/types/curve';
import {
  buildCurveImage,
  identityCurveImage,
  type CurvePointsByChannel,
} from '@/features/curve/utils/curveTexture';

function isIdentityChannel(pts: CurvePoint[]): boolean {
  return (
    pts.length === 2 &&
    pts[0].x === 0 &&
    pts[0].y === 0 &&
    pts[1].x === 1 &&
    pts[1].y === 1
  );
}

function isAllIdentity(p: CurvePointsByChannel): boolean {
  return (
    isIdentityChannel(p.master) &&
    isIdentityChannel(p.red) &&
    isIdentityChannel(p.green) &&
    isIdentityChannel(p.blue)
  );
}

export interface Curve {
  /** Texture tone curve (SharedValue → đổi trên UI thread, không re-render). */
  curveImage: SharedValue<SkImage | null>;
  /** 0 = tất cả kênh identity (shader bỏ qua tra curve); 1 = có chỉnh. */
  curveActive: SharedValue<number>;
  /** Bake điểm control → texture (throttle theo frame) + cập nhật curveActive. */
  apply: (points: CurvePointsByChannel) => void;
}

/**
 * Chỉ giữ TEXTURE + cờ active của tone curve dưới dạng SharedValue (để shader
 * đọc trên UI thread, không re-render). Điểm control (React state) do CurvePanel
 * tự quản → kéo curve KHÔNG re-render EditorView. Bake gộp qua rAF (process-latest);
 * texture cũ để GC (Canvas/shader có thể còn dùng → không dispose ngay).
 */
export function useCurve(): Curve {
  const curveImage = useSharedValue<SkImage | null>(identityCurveImage());
  const curveActive = useSharedValue(0);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<CurvePointsByChannel | null>(null);

  const apply = useCallback(
    (points: CurvePointsByChannel) => {
      curveActive.value = isAllIdentity(points) ? 0 : 1;
      pendingRef.current = points;
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const p = pendingRef.current;
        pendingRef.current = null;
        if (p) curveImage.value = buildCurveImage(p);
      });
    },
    [curveActive, curveImage]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { curveImage, curveActive, apply };
}
