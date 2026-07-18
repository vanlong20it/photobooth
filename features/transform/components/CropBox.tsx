import React, { useCallback, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const HANDLE = 26;
const MIN = 56;

export interface NormRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CropBoxProps {
  boxWidth: number;
  boxHeight: number;
  /** Khoá tỉ lệ (width/height); null = tự do. */
  aspect?: number | null;
  /** Báo vùng cắt (chuẩn hoá 0..1) khi thả tay và khi khởi tạo. */
  onCommit: (rect: NormRect) => void;
}

function initialRect(boxW: number, boxH: number, aspect?: number | null) {
  if (!aspect) return { x: 0, y: 0, w: boxW, h: boxH };
  let w = boxW;
  let h = boxW / aspect;
  if (h > boxH) {
    h = boxH;
    w = boxH * aspect;
  }
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
}

/**
 * Khung cắt kéo được: kéo giữa để di chuyển, kéo 4 góc để đổi kích thước.
 * Nếu `aspect` được đặt, resize giữ đúng tỉ lệ (neo góc đối diện).
 */
export function CropBox({ boxWidth, boxHeight, aspect, onCommit }: CropBoxProps) {
  const init = initialRect(boxWidth, boxHeight, aspect);
  const cx = useSharedValue(init.x);
  const cy = useSharedValue(init.y);
  const cw = useSharedValue(init.w);
  const ch = useSharedValue(init.h);

  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const sw = useSharedValue(0);
  const sh = useSharedValue(0);

  const commit = useCallback(() => {
    onCommit({
      x: cx.value / boxWidth,
      y: cy.value / boxHeight,
      width: cw.value / boxWidth,
      height: ch.value / boxHeight,
    });
  }, [boxHeight, boxWidth, ch, cw, cx, cy, onCommit]);

  // Báo vùng cắt khởi tạo (theo preset) cho parent.
  useEffect(() => {
    commit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveStart = () => {
    'worklet';
    sx.value = cx.value;
    sy.value = cy.value;
    sw.value = cw.value;
    sh.value = ch.value;
  };

  const body = Gesture.Pan()
    .onBegin(saveStart)
    .onUpdate((e) => {
      cx.value = Math.min(Math.max(sx.value + e.translationX, 0), boxWidth - cw.value);
      cy.value = Math.min(Math.max(sy.value + e.translationY, 0), boxHeight - ch.value);
    })
    .onEnd(() => runOnJS(commit)());

  // Góc: neo góc đối diện. Free thì chỉnh 2 chiều độc lập; có aspect thì giữ tỉ lệ.
  const tl = Gesture.Pan()
    .onBegin(saveStart)
    .onUpdate((e) => {
      if (aspect) {
        let w = Math.min(Math.max(sw.value - e.translationX, MIN), sx.value + sw.value);
        let h = w / aspect;
        if (h > sy.value + sh.value) {
          h = sy.value + sh.value;
          w = h * aspect;
        }
        cw.value = w;
        ch.value = h;
        cx.value = sx.value + sw.value - w;
        cy.value = sy.value + sh.value - h;
      } else {
        const nx = Math.min(Math.max(sx.value + e.translationX, 0), sx.value + sw.value - MIN);
        const ny = Math.min(Math.max(sy.value + e.translationY, 0), sy.value + sh.value - MIN);
        cx.value = nx;
        cw.value = sx.value + sw.value - nx;
        cy.value = ny;
        ch.value = sy.value + sh.value - ny;
      }
    })
    .onEnd(() => runOnJS(commit)());

  const tr = Gesture.Pan()
    .onBegin(saveStart)
    .onUpdate((e) => {
      if (aspect) {
        let w = Math.min(Math.max(sw.value + e.translationX, MIN), boxWidth - sx.value);
        let h = w / aspect;
        if (h > sy.value + sh.value) {
          h = sy.value + sh.value;
          w = h * aspect;
        }
        cw.value = w;
        ch.value = h;
        cx.value = sx.value;
        cy.value = sy.value + sh.value - h;
      } else {
        const ny = Math.min(Math.max(sy.value + e.translationY, 0), sy.value + sh.value - MIN);
        cw.value = Math.min(Math.max(sw.value + e.translationX, MIN), boxWidth - sx.value);
        cy.value = ny;
        ch.value = sy.value + sh.value - ny;
      }
    })
    .onEnd(() => runOnJS(commit)());

  const bl = Gesture.Pan()
    .onBegin(saveStart)
    .onUpdate((e) => {
      if (aspect) {
        let w = Math.min(Math.max(sw.value - e.translationX, MIN), sx.value + sw.value);
        let h = w / aspect;
        if (sy.value + h > boxHeight) {
          h = boxHeight - sy.value;
          w = h * aspect;
        }
        cw.value = w;
        ch.value = h;
        cx.value = sx.value + sw.value - w;
        cy.value = sy.value;
      } else {
        const nx = Math.min(Math.max(sx.value + e.translationX, 0), sx.value + sw.value - MIN);
        cx.value = nx;
        cw.value = sx.value + sw.value - nx;
        ch.value = Math.min(Math.max(sh.value + e.translationY, MIN), boxHeight - sy.value);
      }
    })
    .onEnd(() => runOnJS(commit)());

  const br = Gesture.Pan()
    .onBegin(saveStart)
    .onUpdate((e) => {
      if (aspect) {
        let w = Math.min(Math.max(sw.value + e.translationX, MIN), boxWidth - sx.value);
        let h = w / aspect;
        if (sy.value + h > boxHeight) {
          h = boxHeight - sy.value;
          w = h * aspect;
        }
        cw.value = w;
        ch.value = h;
      } else {
        cw.value = Math.min(Math.max(sw.value + e.translationX, MIN), boxWidth - sx.value);
        ch.value = Math.min(Math.max(sh.value + e.translationY, MIN), boxHeight - sy.value);
      }
    })
    .onEnd(() => runOnJS(commit)());

  const rectStyle = useAnimatedStyle(() => ({
    left: cx.value,
    top: cy.value,
    width: cw.value,
    height: ch.value,
  }));
  const dimTop = useAnimatedStyle(() => ({ height: cy.value }));
  const dimBottom = useAnimatedStyle(() => ({ top: cy.value + ch.value }));
  const dimLeft = useAnimatedStyle(() => ({
    top: cy.value,
    height: ch.value,
    width: cx.value,
  }));
  const dimRight = useAnimatedStyle(() => ({
    top: cy.value,
    height: ch.value,
    left: cx.value + cw.value,
  }));

  const tlPos = useAnimatedStyle(() => ({
    left: cx.value - HANDLE / 2,
    top: cy.value - HANDLE / 2,
  }));
  const trPos = useAnimatedStyle(() => ({
    left: cx.value + cw.value - HANDLE / 2,
    top: cy.value - HANDLE / 2,
  }));
  const blPos = useAnimatedStyle(() => ({
    left: cx.value - HANDLE / 2,
    top: cy.value + ch.value - HANDLE / 2,
  }));
  const brPos = useAnimatedStyle(() => ({
    left: cx.value + cw.value - HANDLE / 2,
    top: cy.value + ch.value - HANDLE / 2,
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.dim, styles.dimH, { top: 0 }, dimTop]} />
      <Animated.View style={[styles.dim, styles.dimH, { bottom: 0 }, dimBottom]} />
      <Animated.View style={[styles.dim, dimLeft, { left: 0 }]} />
      <Animated.View style={[styles.dim, dimRight, { right: 0 }]} />

      <GestureDetector gesture={body}>
        <Animated.View style={[styles.rect, rectStyle]} />
      </GestureDetector>

      <GestureDetector gesture={tl}>
        <Animated.View style={[styles.handle, tlPos]} />
      </GestureDetector>
      <GestureDetector gesture={tr}>
        <Animated.View style={[styles.handle, trPos]} />
      </GestureDetector>
      <GestureDetector gesture={bl}>
        <Animated.View style={[styles.handle, blPos]} />
      </GestureDetector>
      <GestureDetector gesture={br}>
        <Animated.View style={[styles.handle, brPos]} />
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  dim: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  dimH: {
    left: 0,
    right: 0,
  },
  rect: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    // Bóng đổ để đường viền nổi trên nền ảnh sáng.
    shadowColor: '#000000',
    shadowOpacity: 0.6,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  handle: {
    position: 'absolute',
    width: HANDLE,
    height: HANDLE,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.35)',
    // Bóng đổ giúp handle 4 góc luôn thấy rõ trên mọi nền.
    shadowColor: '#000000',
    shadowOpacity: 0.7,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 5,
  },
});
