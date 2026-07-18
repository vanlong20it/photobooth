import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { ColorSlider } from '@/components/ColorSlider';
import { PressableScale } from '@/components/PressableScale';
import { hexToHsl, hslToHex } from '@/lib/color';

const PRESETS = [
  // Bảng màu thương hiệu (earthy)
  '#607456',
  '#EEE0CC',
  '#BA6A4C',
  '#7B2525',
  // Trung tính
  '#FFFFFF',
  '#F5F5F5',
  '#9CA3AF',
  '#374151',
  '#000000',
  // Bổ trợ
  '#FB923C',
  '#FBBF24',
  '#34D399',
  '#60A5FA',
  '#A78BFA',
  '#F472B6',
];

const HUE_GRADIENT = [
  '#FF0000',
  '#FFD500',
  '#00FF00',
  '#00FFFF',
  '#0000FF',
  '#FF00FF',
  '#FF0000',
];

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

/**
 * Chọn màu: xem trước + mã HEX, bảng màu nhanh, và (khi mở "Tuỳ chỉnh") 3 dải
 * gradient Hue / Sắc độ / Độ sáng — trực quan, thấy ngay màu đang chọn.
 */
export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const initial = useMemo(() => hexToHsl(value), [value]);
  const [hue, setHue] = useState(initial[0]);
  const [sat, setSat] = useState(initial[1]);
  const [light, setLight] = useState(initial[2]);
  const [custom, setCustom] = useState(false);

  const hslRef = useRef({ h: initial[0], s: initial[1], l: initial[2] });

  const currentHex = hslToHex(hue, sat, light);

  const commit = useCallback(() => {
    const { h, s, l } = hslRef.current;
    onChange(hslToHex(h, s, l));
  }, [onChange]);

  const onHue = useCallback((v: number) => {
    hslRef.current.h = v;
    setHue(v);
  }, []);
  const onSat = useCallback((v: number) => {
    hslRef.current.s = v;
    setSat(v);
  }, []);
  const onLight = useCallback((v: number) => {
    hslRef.current.l = v;
    setLight(v);
  }, []);

  const selectPreset = useCallback(
    (hex: string) => {
      const [h, s, l] = hexToHsl(hex);
      hslRef.current = { h, s, l };
      setHue(h);
      setSat(s);
      setLight(l);
      onChange(hex);
    },
    [onChange]
  );

  return (
    <VStack className="gap-3">
      {/* Xem trước + HEX */}
      <HStack className="items-center gap-3">
        <Box
          className="h-11 w-11 rounded-xl border border-border"
          style={{ backgroundColor: currentHex }}
        />
        <VStack>
          <Text className="text-xs text-muted-foreground">Màu đang chọn</Text>
          <Text className="text-base font-semibold text-foreground">
            {currentHex}
          </Text>
        </VStack>
      </HStack>

      {/* Bảng màu nhanh */}
      <HStack className="flex-wrap gap-2">
        {PRESETS.map((hex) => {
          const selected = value.toUpperCase() === hex.toUpperCase();
          return (
            <PressableScale
              key={hex}
              onPress={() => selectPreset(hex)}
              className={`h-9 w-9 rounded-lg border-2 ${
                selected ? 'border-brand' : 'border-border'
              }`}
              style={{ backgroundColor: hex }}
            >
              <Box />
            </PressableScale>
          );
        })}
      </HStack>

      <PressableScale onPress={() => setCustom((c) => !c)}>
        <Text className="text-sm font-medium text-brand">
          {custom ? 'Ẩn tuỳ chỉnh' : 'Tuỳ chỉnh màu'}
        </Text>
      </PressableScale>

      {custom ? (
        <VStack className="gap-3">
          <VStack className="gap-1">
            <Text className="text-xs text-muted-foreground">Màu (Hue)</Text>
            <ColorSlider
              value={hue}
              min={0}
              max={360}
              gradient={HUE_GRADIENT}
              onChange={onHue}
              onCommit={commit}
            />
          </VStack>
          <VStack className="gap-1">
            <Text className="text-xs text-muted-foreground">Độ đậm</Text>
            <ColorSlider
              value={sat}
              min={0}
              max={1}
              gradient={[hslToHex(hue, 0, light), hslToHex(hue, 1, light)]}
              onChange={onSat}
              onCommit={commit}
            />
          </VStack>
          <VStack className="gap-1">
            <Text className="text-xs text-muted-foreground">Độ sáng</Text>
            <ColorSlider
              value={light}
              min={0}
              max={1}
              gradient={['#000000', hslToHex(hue, sat, 0.5), '#FFFFFF']}
              onChange={onLight}
              onCommit={commit}
            />
          </VStack>
        </VStack>
      ) : null}
    </VStack>
  );
}
