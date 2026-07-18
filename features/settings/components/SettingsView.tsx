import React from 'react';
import { ScrollView } from 'react-native';
import { Bell, Camera, Palette } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TYPO } from '@/constants/typography';
import type { ColorMode, CountdownSeconds } from '@/types/settings';
import { useSettingsStore } from '@/store/settings';

function Group({
  icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-4">
      <HStack className="mb-4 items-center gap-2">
        <AppIcon icon={icon} size="sm" tone="muted" />
        <Text className={TYPO.overline}>{title}</Text>
      </HStack>
      <VStack className="gap-4">{children}</VStack>
    </Card>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <VStack className="gap-2">
      <Text className={TYPO.sectionLabel}>{label}</Text>
      <HStack className="flex-wrap gap-2">{children}</HStack>
    </VStack>
  );
}

const COLOR_MODES: { value: ColorMode; label: string }[] = [
  { value: 'light', label: 'Sáng' },
  { value: 'dark', label: 'Tối' },
  { value: 'system', label: 'Hệ thống' },
];

const COUNTDOWNS: CountdownSeconds[] = [3, 5, 10];
const DELAYS = [1000, 2000, 3000];

/** Màn hình Cài đặt: nhóm theo Card (giao diện / chụp ảnh / phản hồi). */
export function SettingsView() {
  const colorMode = useSettingsStore((s) => s.colorMode);
  const setColorMode = useSettingsStore((s) => s.setColorMode);
  const countdown = useSettingsStore((s) => s.countdown);
  const setCountdown = useSettingsStore((s) => s.setCountdown);
  const captureDelayMs = useSettingsStore((s) => s.captureDelayMs);
  const setCaptureDelayMs = useSettingsStore((s) => s.setCaptureDelayMs);
  const shutterSound = useSettingsStore((s) => s.shutterSound);
  const toggleShutterSound = useSettingsStore((s) => s.toggleShutterSound);
  const haptics = useSettingsStore((s) => s.haptics);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);

  const setBool = (current: boolean, target: boolean, toggle: () => void) => {
    if (current !== target) toggle();
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="Cài đặt" />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Group icon={Palette} title="Giao diện">
          <Row label="Chế độ màu">
            {COLOR_MODES.map((m) => (
              <Chip
                key={m.value}
                label={m.label}
                selected={colorMode === m.value}
                onPress={() => setColorMode(m.value)}
              />
            ))}
          </Row>
        </Group>

        <Group icon={Camera} title="Chụp ảnh">
          <Row label="Đếm ngược">
            {COUNTDOWNS.map((c) => (
              <Chip
                key={c}
                label={`${c}s`}
                selected={countdown === c}
                onPress={() => setCountdown(c)}
              />
            ))}
          </Row>
          <Row label="Khoảng cách giữa các ảnh">
            {DELAYS.map((d) => (
              <Chip
                key={d}
                label={`${d / 1000}s`}
                selected={captureDelayMs === d}
                onPress={() => setCaptureDelayMs(d)}
              />
            ))}
          </Row>
        </Group>

        <Group icon={Bell} title="Phản hồi">
          <Row label="Âm thanh màn trập">
            <Chip
              label="Bật"
              selected={shutterSound}
              onPress={() => setBool(shutterSound, true, toggleShutterSound)}
            />
            <Chip
              label="Tắt"
              selected={!shutterSound}
              onPress={() => setBool(shutterSound, false, toggleShutterSound)}
            />
          </Row>
          <Row label="Rung phản hồi">
            <Chip
              label="Bật"
              selected={haptics}
              onPress={() => setBool(haptics, true, toggleHaptics)}
            />
            <Chip
              label="Tắt"
              selected={!haptics}
              onPress={() => setBool(haptics, false, toggleHaptics)}
            />
          </Row>
        </Group>
      </ScrollView>
    </ScreenContainer>
  );
}
