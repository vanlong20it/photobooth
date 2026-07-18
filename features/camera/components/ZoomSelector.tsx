import React, { useEffect, useState } from 'react';
import { withTiming } from 'react-native-reanimated';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import type { CameraController } from '@/features/camera/hooks/useCameraController';

/** Chỉ số stop gần mức trung tính (1×) nhất — mặc định chọn khi mở/đổi camera. */
function defaultIndex(
  stops: CameraController['zoomStops'],
  neutral: number
): number {
  let best = 0;
  let bestDiff = Infinity;
  stops.forEach((s, i) => {
    const diff = Math.abs(s.zoom - neutral);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  });
  return best;
}

/**
 * Chọn tiêu cự (ống kính) trên máy nhiều camera: mỗi nút là một ống kính vật lý
 * THẬT (ultra-wide/wide/tele), lấy theo tỉ lệ FOV của thiết bị nên chuyển mức là
 * đổi ống kính quang học — ảnh không bị vỡ. Ẩn nếu máy chỉ có một ống kính.
 */
function ZoomSelectorBase({ controller }: { controller: CameraController }) {
  const { zoom, zoomStops, neutralZoom } = controller;
  const [active, setActive] = useState(() =>
    defaultIndex(zoomStops, neutralZoom)
  );

  // Đổi camera (số ống kính đổi) → chọn lại mức trung tính.
  useEffect(() => {
    setActive(defaultIndex(zoomStops, neutralZoom));
  }, [zoomStops, neutralZoom]);

  if (zoomStops.length <= 1) return null;

  const select = (index: number) => {
    zoom.value = withTiming(zoomStops[index].zoom, { duration: 180 });
    setActive(index);
  };

  return (
    <HStack className="items-center gap-1 self-center rounded-full bg-black/40 p-1">
      {zoomStops.map((stop, index) => {
        const isActive = active === index;
        return (
          <Pressable
            key={stop.label}
            onPress={() => select(index)}
            className={`rounded-full px-3 py-1 ${isActive ? 'bg-white' : ''}`}
          >
            <Text
              className={`text-xs font-semibold ${
                isActive ? 'text-black' : 'text-white'
              }`}
            >
              {stop.label}
            </Text>
          </Pressable>
        );
      })}
    </HStack>
  );
}

export const ZoomSelector = React.memo(ZoomSelectorBase);
