import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  SlideInDown,
  SlideOutDown,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import type { SkImage } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useRouter } from 'expo-router';
import { AppIcon } from '@/components/AppIcon';
import { Chip } from '@/components/Chip';
import { ColorPicker } from '@/components/ColorPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TYPO } from '@/constants/typography';
import type { AdjustmentValues } from '@/features/adjust';
import type { CalibrationValues } from '@/features/calibration';
import { HSL_KEYS, type HslValues } from '@/features/hsl';
import type { HslKey } from '@/types/hsl';
import type { ExportFormat } from '@/types/settings';
import { RESOLUTIONS } from '@/features/export/constants/resolutions';
import {
  SOCIAL_FRAMES,
  type SocialFrameId,
} from '@/features/export/constants/social';
import {
  useExport,
  type ExportMode,
} from '@/features/export/hooks/useExport';
import type { RenderParams } from '@/features/export/services/exportService';
import { addGalleryItem } from '@/features/gallery/services/galleryStore';
import { usePermissions } from '@/hooks/usePermissions';
import { useSettingsStore } from '@/store/settings';
import { useSessionStore } from '@/store/session';

interface ExportSheetProps {
  visible: boolean;
  onClose: () => void;
  image: SkImage;
  filterMatrix: SharedValue<number[]>;
  lutImage: SkImage | null;
  lutSize: number;
  lutIntensity: SharedValue<number>;
  adjustments: AdjustmentValues;
  calibration: CalibrationValues;
  hsl: HslValues;
  curveImage: SharedValue<SkImage | null>;
  curveActive: SharedValue<number>;
}

const FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
];

/** Bảng xuất ảnh trượt lên: chọn độ phân giải/định dạng, lưu hoặc chia sẻ. */
export function ExportSheet({
  visible,
  onClose,
  image,
  filterMatrix,
  lutImage,
  lutSize,
  lutIntensity,
  adjustments,
  calibration,
  hsl,
  curveImage,
  curveActive,
}: ExportSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const router = useRouter();
  const { exporting, status, runExport, resetStatus } = useExport();
  const { hasMediaLibrary, requestMediaLibrary } = usePermissions();
  const mergedUri = useSessionStore((s) => s.mergedUri);

  const resolution = useSettingsStore((s) => s.exportResolution);
  const setResolution = useSettingsStore((s) => s.setExportResolution);
  const format = useSettingsStore((s) => s.exportFormat);
  const setFormat = useSettingsStore((s) => s.setExportFormat);

  const [socialId, setSocialId] = useState<SocialFrameId>('none');
  const [socialBg, setSocialBg] = useState<string>('#FFFFFF');

  const buildParams = useCallback((): RenderParams => {
    const a = adjustments;
    const cal = calibration;
    const hslValues = Object.fromEntries(
      HSL_KEYS.map((k) => [k, hsl[k].value])
    ) as Record<HslKey, number>;
    const socialOption = SOCIAL_FRAMES.find((f) => f.id === socialId);
    const socialFrame =
      socialOption && socialOption.aspect !== null
        ? { aspect: socialOption.aspect, background: socialBg }
        : null;
    return {
      image,
      filterMatrix: filterMatrix.value,
      lutImage,
      lutSize,
      lutIntensity: lutIntensity.value,
      curveImage: curveImage.value,
      curveActive: curveActive.value,
      resolution,
      format,
      socialFrame,
      adjustments: {
        exposure: a.exposure.value,
        brightness: a.brightness.value,
        contrast: a.contrast.value,
        highlights: a.highlights.value,
        shadows: a.shadows.value,
        whites: a.whites.value,
        blacks: a.blacks.value,
        saturationAdj: a.saturationAdj.value,
        vibrance: a.vibrance.value,
        temperature: a.temperature.value,
        tintAdj: a.tintAdj.value,
        sharpness: a.sharpness.value,
        clarity: a.clarity.value,
        grain: a.grain.value,
        vignette: a.vignette.value,
        blurAmt: a.blurAmt.value,
      },
      calibration: {
        shadowTint: cal.shadowTint.value,
        redHue: cal.redHue.value,
        redSat: cal.redSat.value,
        greenHue: cal.greenHue.value,
        greenSat: cal.greenSat.value,
        blueHue: cal.blueHue.value,
        blueSat: cal.blueSat.value,
      },
      hsl: hslValues,
    };
  }, [
    adjustments,
    calibration,
    hsl,
    curveImage,
    curveActive,
    filterMatrix,
    format,
    image,
    lutImage,
    lutIntensity,
    lutSize,
    resolution,
    socialId,
    socialBg,
  ]);

  const doExport = useCallback(
    async (mode: ExportMode) => {
      resetStatus();
      if (mode === 'save' && !hasMediaLibrary) {
        const granted = await requestMediaLibrary();
        if (!granted) return;
      }
      const result = await runExport(buildParams(), mode);
      if (result) {
        addGalleryItem({
          exportUri: result.uri,
          width: result.width,
          height: result.height,
          format,
          mergedUri: mergedUri ?? undefined,
          idSeed: Date.now(),
        });
      }
    },
    [
      buildParams,
      format,
      hasMediaLibrary,
      mergedUri,
      requestMediaLibrary,
      resetStatus,
      runExport,
    ]
  );

  const handleSave = useCallback(() => doExport('save'), [doExport]);
  const handleShare = useCallback(() => doExport('share'), [doExport]);

  const handleOpenGallery = useCallback(() => {
    onClose();
    router.push('/gallery');
  }, [onClose, router]);

  if (!visible) return null;

  return (
    <Box style={StyleSheet.absoluteFill} className="justify-end">
      <Pressable
        style={StyleSheet.absoluteFill}
        className="bg-black/50"
        onPress={onClose}
      />

      <Animated.View
        entering={SlideInDown.duration(240)}
        exiting={SlideOutDown.duration(200)}
      >
        <VStack
          className="rounded-t-3xl bg-background px-5 pt-4"
          style={{ maxHeight: screenHeight * 0.9 }}
        >
          <Box className="mb-3 h-1 w-10 self-center rounded-full bg-muted" />
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          >
          <Text className={`mb-3 ${TYPO.title}`}>Xuất ảnh</Text>

          <Text className={`mb-2 ${TYPO.sectionLabel}`}>Độ phân giải</Text>
          <HStack className="mb-4 gap-2">
            {RESOLUTIONS.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={resolution === opt.value}
                onPress={() => setResolution(opt.value)}
              />
            ))}
          </HStack>

          <Text className={`mb-2 ${TYPO.sectionLabel}`}>Định dạng</Text>
          <HStack className="mb-4 gap-2">
            {FORMATS.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={format === opt.value}
                onPress={() => setFormat(opt.value)}
              />
            ))}
          </HStack>

          <Text className={`mb-2 ${TYPO.sectionLabel}`}>
            Khung mạng xã hội
          </Text>
          <HStack className="mb-1 flex-wrap gap-2">
            {SOCIAL_FRAMES.map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                selected={socialId === opt.id}
                onPress={() => setSocialId(opt.id)}
              />
            ))}
          </HStack>
          {socialId !== 'none' ? (
            <VStack className="mb-4 mt-2 gap-2">
              <Text className={TYPO.caption}>Màu nền khung</Text>
              <ColorPicker value={socialBg} onChange={setSocialBg} />
            </VStack>
          ) : (
            <Box className="mb-4" />
          )}

          {status === 'saved' || status === 'shared' ? (
            <Animated.View
              entering={ZoomIn.duration(240)}
              style={{ marginBottom: 12 }}
            >
              <HStack className="items-center gap-2">
                <Box className="h-6 w-6 items-center justify-center rounded-full bg-brand">
                  <AppIcon icon={Check} size="sm" tone="onDark" />
                </Box>
                <Text className="text-sm font-medium text-brand">
                  {status === 'saved' ? 'Đã lưu vào thư viện' : 'Đã chia sẻ'}
                </Text>
              </HStack>
            </Animated.View>
          ) : status === 'error' ? (
            <Text className="mb-3 text-sm text-destructive">
              Xuất ảnh thất bại. Vui lòng thử lại.
            </Text>
          ) : null}

          <VStack className="gap-3">
            <PrimaryButton
              label={exporting ? 'Đang xuất…' : 'Lưu vào thư viện'}
              onPress={handleSave}
              isDisabled={exporting}
            />
            <PrimaryButton
              label="Chia sẻ"
              variant="outline"
              onPress={handleShare}
              isDisabled={exporting}
            />
            {status === 'saved' || status === 'shared' ? (
              <PrimaryButton
                label="Xem thư viện"
                variant="outline"
                onPress={handleOpenGallery}
              />
            ) : null}
          </VStack>
          </ScrollView>
        </VStack>
      </Animated.View>

      {exporting ? (
        <Center
          style={StyleSheet.absoluteFill}
          className="bg-black/60"
          pointerEvents="auto"
        >
          <VStack className="items-center gap-3 rounded-2xl bg-background px-8 py-6">
            <Spinner />
            <Text className={TYPO.sectionLabel}>Đang xuất ảnh…</Text>
          </VStack>
        </Center>
      ) : null}
    </Box>
  );
}
