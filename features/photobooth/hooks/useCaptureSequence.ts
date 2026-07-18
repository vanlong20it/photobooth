import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import type { SharedValue } from 'react-native-reanimated';
import { useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import type { CameraController } from '@/features/camera';
import type { CapturedPhoto } from '@/types/photo';

export type SequencePhase = 'idle' | 'countdown' | 'flash' | 'delay';

export interface CaptureSequence {
  /** Chuỗi chụp đang chạy. */
  running: boolean;
  /** Pha hiện tại của chuỗi. */
  phase: SequencePhase;
  /** Số đang đếm ngược (hiển thị khi phase = 'countdown'). */
  countdownValue: number;
  /** Chỉ số ảnh đang chụp (0-based). */
  currentIndex: number;
  /** Tổng số ảnh cần chụp. */
  totalCount: number;
  /** Số ảnh đã chụp xong. */
  capturedCount: number;
  /** Độ mờ overlay flash (0..1), animate trên UI thread. */
  flashOpacity: SharedValue<number>;
  start: () => void;
  cancel: () => void;
}

interface UseCaptureSequenceParams {
  controller: CameraController;
  photoCount: number;
  countdownSeconds: number;
  delayMs: number;
  shutterSound: boolean;
  haptics: boolean;
  onPhoto: (photo: CapturedPhoto) => void;
  onComplete: () => void;
}

/**
 * Điều phối chuỗi chụp photobooth: với mỗi ô của layout → đếm ngược →
 * flash + chụp → delay → lặp. Xử lý huỷ an toàn khi rời màn hình.
 */
export function useCaptureSequence({
  controller,
  photoCount,
  countdownSeconds,
  delayMs,
  shutterSound,
  haptics,
  onPhoto,
  onComplete,
}: UseCaptureSequenceParams): CaptureSequence {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<SequencePhase>('idle');
  const [countdownValue, setCountdownValue] = useState(countdownSeconds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [capturedCount, setCapturedCount] = useState(0);

  const flashOpacity = useSharedValue(0);

  const runningRef = useRef(false);
  const cancelledRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const wait = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        timerRef.current = setTimeout(resolve, ms);
      }),
    []
  );

  const triggerFlash = useCallback(() => {
    flashOpacity.value = withSequence(
      withTiming(1, { duration: 50 }),
      withTiming(0, { duration: 250 })
    );
  }, [flashOpacity]);

  const runSequence = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    cancelledRef.current = false;
    setRunning(true);
    setCapturedCount(0);

    const finish = (completed: boolean) => {
      clearTimer();
      runningRef.current = false;
      setRunning(false);
      setPhase('idle');
      if (completed) onComplete();
    };

    for (let i = 0; i < photoCount; i++) {
      if (cancelledRef.current) return finish(false);
      setCurrentIndex(i);

      setPhase('countdown');
      for (let n = countdownSeconds; n >= 1; n--) {
        if (cancelledRef.current) return finish(false);
        setCountdownValue(n);
        if (haptics) {
          Haptics.selectionAsync().catch(() => {});
        }
        await wait(1000);
      }
      if (cancelledRef.current) return finish(false);

      setPhase('flash');
      triggerFlash();
      if (haptics) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      }
      const photo = await controller.capture({
        enableShutterSound: shutterSound,
      });
      if (photo) {
        onPhoto(photo);
        setCapturedCount((c) => c + 1);
      }

      if (i < photoCount - 1) {
        setPhase('delay');
        await wait(delayMs);
      }
    }

    finish(true);
  }, [
    clearTimer,
    controller,
    countdownSeconds,
    delayMs,
    haptics,
    onComplete,
    onPhoto,
    photoCount,
    shutterSound,
    triggerFlash,
    wait,
  ]);

  const start = useCallback(() => {
    void runSequence();
  }, [runSequence]);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    clearTimer();
    runningRef.current = false;
    setRunning(false);
    setPhase('idle');
  }, [clearTimer]);

  // Huỷ an toàn khi unmount (rời màn hình giữa chừng).
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearTimer();
    };
  }, [clearTimer]);

  return {
    running,
    phase,
    countdownValue,
    currentIndex,
    totalCount: photoCount,
    capturedCount,
    flashOpacity,
    start,
    cancel,
  };
}
