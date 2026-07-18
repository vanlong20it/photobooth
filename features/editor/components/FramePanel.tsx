import React, { useCallback, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Chip } from '@/components/Chip';
import { ColorPicker } from '@/components/ColorPicker';
import { ReanimatedSlider } from '@/components/ReanimatedSlider';
import { TYPO } from '@/constants/typography';
import { useMerge } from '@/features/merge';
import { deleteMergedFile } from '@/features/merge/services/mergeService';
import { useSessionStore } from '@/store/session';

/**
 * Một hàng slider của khung: hiển thị giá trị số (cập nhật khi kéo, snap theo
 * step), nhưng chỉ GHÉP LẠI khi thả tay (onCommit) để tránh lag/crash.
 */
function FrameSliderRow({
  label,
  initial,
  min,
  max,
  step,
  format,
  onCommit,
}: {
  label: string;
  initial: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onCommit: (v: number) => void;
}) {
  const value = useSharedValue(initial);
  const [display, setDisplay] = useState(initial);

  return (
    <VStack className="gap-1">
      <HStack className="items-center justify-between">
        <Text className={TYPO.sectionLabel}>{label}</Text>
        <Text className="text-sm font-semibold text-brand">
          {format(display)}
        </Text>
      </HStack>
      <ReanimatedSlider
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={setDisplay}
        onCommit={onCommit}
      />
    </VStack>
  );
}

/**
 * Tuỳ chỉnh khung viền trong Editor: bật/tắt khung, màu nền, độ dày, bo góc.
 * Chỉ ghép lại khi có thao tác dứt điểm (thả slider / đổi màu / bật-tắt) —
 * không ghép realtime khi đang kéo để tránh lag & crash.
 */
export function FramePanel() {
  const layout = useSessionStore((s) => s.layout);
  const photos = useSessionStore((s) => s.photos);
  const setMergedUri = useSessionStore((s) => s.setMergedUri);
  const frameEnabled = useSessionStore((s) => s.frameEnabled);
  const setFrameEnabled = useSessionStore((s) => s.setFrameEnabled);
  const frameColor = useSessionStore((s) => s.frameColor);
  const setFrameColor = useSessionStore((s) => s.setFrameColor);
  const frameThickness = useSessionStore((s) => s.frameThickness);
  const setFrameThickness = useSessionStore((s) => s.setFrameThickness);
  const frameRadius = useSessionStore((s) => s.frameRadius);
  const setFrameRadius = useSessionStore((s) => s.setFrameRadius);

  const { merging, merge } = useMerge();

  const applyMerge = useCallback(
    async (over: {
      enabled?: boolean;
      color?: string | null;
      thickness?: number;
      radius?: number;
    }) => {
      if (!layout || photos.length < layout.photoCount) return;
      const enabled = over.enabled ?? frameEnabled;
      const options = enabled
        ? {
            background: (over.color ?? frameColor) ?? undefined,
            thickness: over.thickness ?? frameThickness,
            radius: over.radius ?? frameRadius,
          }
        : { thickness: 0, radius: 0 };

      const prev = useSessionStore.getState().mergedUri;
      const result = await merge(layout, photos, options);
      if (result) {
        setMergedUri(result.uri);
        if (prev && prev !== result.uri) deleteMergedFile(prev);
      }
    },
    [frameColor, frameEnabled, frameRadius, frameThickness, layout, merge, photos, setMergedUri]
  );

  const onToggle = useCallback(
    (enabled: boolean) => {
      setFrameEnabled(enabled);
      void applyMerge({ enabled });
    },
    [applyMerge, setFrameEnabled]
  );

  const onColor = useCallback(
    (hex: string) => {
      setFrameColor(hex);
      void applyMerge({ color: hex });
    },
    [applyMerge, setFrameColor]
  );

  const onThicknessCommit = useCallback(
    (v: number) => {
      setFrameThickness(v);
      void applyMerge({ thickness: v });
    },
    [applyMerge, setFrameThickness]
  );

  const onRadiusCommit = useCallback(
    (v: number) => {
      setFrameRadius(v);
      void applyMerge({ radius: v });
    },
    [applyMerge, setFrameRadius]
  );

  return (
    <VStack className="gap-4 px-5">
      <VStack className="gap-2">
        <Text className={TYPO.sectionLabel}>Khung viền</Text>
        <HStack className="gap-2">
          <Chip label="Bật" selected={frameEnabled} onPress={() => onToggle(true)} />
          <Chip
            label="Tắt"
            selected={!frameEnabled}
            onPress={() => onToggle(false)}
          />
        </HStack>
      </VStack>

      {frameEnabled ? (
        <>
          <FrameSliderRow
            label="Độ dày viền"
            initial={frameThickness}
            min={0}
            max={2}
            step={0.25}
            format={(v) => v.toFixed(2)}
            onCommit={onThicknessCommit}
          />
          <FrameSliderRow
            label="Bo góc"
            initial={frameRadius}
            min={0}
            max={0.25}
            step={0.05}
            format={(v) => v.toFixed(2)}
            onCommit={onRadiusCommit}
          />
          <VStack className="gap-2">
            <Text className={TYPO.sectionLabel}>Màu khung</Text>
            <ColorPicker value={frameColor ?? '#FFFFFF'} onChange={onColor} />
          </VStack>
        </>
      ) : null}

      {merging ? (
        <Text className={TYPO.caption}>Đang cập nhật khung…</Text>
      ) : null}
    </VStack>
  );
}
