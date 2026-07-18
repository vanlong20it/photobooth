import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, useSharedValue } from 'react-native-reanimated';
import { Eye } from 'lucide-react-native';
import { useImage } from '@shopify/react-native-skia';
import {
  ImageManipulator,
  SaveFormat,
  type ImageManipulatorContext,
} from 'expo-image-manipulator';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { ReanimatedSlider } from '@/components/ReanimatedSlider';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TYPO } from '@/constants/typography';
import { fitFrame } from '@/features/layout';
import {
  DEFAULT_FILTER_ID,
  FilterStrip,
  useFilterState,
} from '@/features/filter';
import { LutStrip, useLutLibrary, useLutState } from '@/features/lut';
import { AdjustPanel, useAdjustments } from '@/features/adjust';
import { CalibrationPanel, useCalibration } from '@/features/calibration';
import { CurvePanel, useCurve } from '@/features/curve';
import { HslPanel, useHsl } from '@/features/hsl';
import { ExportSheet } from '@/features/export';
import { CropBox, CropPanel, type NormRect } from '@/features/transform';
import { EditorCanvas } from '@/features/editor/components/EditorCanvas';
import { FramePanel } from '@/features/editor/components/FramePanel';
import { deleteMergedFile } from '@/features/merge/services/mergeService';
import { useSessionStore } from '@/store/session';

type EditorTab =
  | 'filter'
  | 'lut'
  | 'adjust'
  | 'hsl'
  | 'calibration'
  | 'curve'
  | 'frame'
  | 'crop';

const FULL_RECT: NormRect = { x: 0, y: 0, width: 1, height: 1 };
const MAX_ZOOM = 6;

function TabButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress}>
      <Box
        style={{
          paddingVertical: 8,
          paddingHorizontal: 18,
          borderRadius: 12,
          alignItems: 'center',
          backgroundColor: active ? '#BA6A4C' : 'transparent',
        }}
      >
        <Text
          className={
            active ? 'font-semibold text-brand-foreground' : 'text-muted-foreground'
          }
        >
          {label}
        </Text>
      </Box>
    </Pressable>
  );
}

function IntensityRow({
  value,
}: {
  value: ReturnType<typeof useFilterState>['intensity'];
}) {
  return (
    <VStack className="gap-1 px-5">
      <Text className={TYPO.sectionLabel}>Cường độ</Text>
      <ReanimatedSlider value={value} min={0} max={1} />
    </VStack>
  );
}

/**
 * Màn Editor: render ảnh ghép qua pipeline hợp nhất (adjustments + filter +
 * LUT). Các tab: Filter, LUT, Chỉnh, Khung, Cắt (crop/xoay). Tab bar cuộn ngang.
 */
export function EditorView() {
  const mergedUri = useSessionStore((s) => s.mergedUri);
  const setMergedUri = useSessionStore((s) => s.setMergedUri);
  const layout = useSessionStore((s) => s.layout);
  const photos = useSessionStore((s) => s.photos);

  const image = useImage(mergedUri ?? '');
  const filter = useFilterState();
  const lut = useLutState();
  const lutLibrary = useLutLibrary();
  const adjust = useAdjustments();
  const calib = useCalibration();
  const hsl = useHsl();
  const curve = useCurve();

  const [tab, setTab] = useState<EditorTab>('filter');
  const [showExport, setShowExport] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [cropAspect, setCropAspect] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const cropRef = useRef<NormRect>(FULL_RECT);

  // Zoom preview (pinch + pan). Điều khiển vùng ảnh Skia sample → giữ full-res.
  const zoomScale = useSharedValue(1);
  const zoomSavedScale = useSharedValue(1);
  const zoomTx = useSharedValue(0);
  const zoomTy = useSharedValue(0);
  const zoomSavedTx = useSharedValue(0);
  const zoomSavedTy = useSharedValue(0);
  const zoomSavedFocalX = useSharedValue(0);
  const zoomSavedFocalY = useSharedValue(0);

  // Preview vùng bị tác động khi kéo slider màu / điểm curve.
  const maskMode = useSharedValue(0);
  const maskCenter = useSharedValue(0);

  const resetZoom = useCallback(() => {
    zoomScale.value = 1;
    zoomSavedScale.value = 1;
    zoomTx.value = 0;
    zoomTy.value = 0;
    zoomSavedTx.value = 0;
    zoomSavedTy.value = 0;
  }, [zoomSavedScale, zoomSavedTx, zoomSavedTy, zoomScale, zoomTx, zoomTy]);

  const onPreviewLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width, height });
  }, []);

  const aspectRatio = image
    ? image.width() / image.height()
    : (layout?.aspectRatio ?? 1);
  const fitted =
    box.width > 0 && box.height > 0
      ? fitFrame(aspectRatio, box.width, box.height)
      : null;

  // Reset zoom khi đổi ảnh (crop cũng reset qua changeTab bên dưới).
  useEffect(() => {
    resetZoom();
  }, [mergedUri, resetZoom]);

  // Đổi tab: vào Cắt thì reset zoom NGAY để khung crop khớp mép (tránh nháy).
  const changeTab = useCallback(
    (t: EditorTab) => {
      if (t === 'crop') resetZoom();
      maskMode.value = 0;
      setTab(t);
    },
    [resetZoom, maskMode]
  );

  const fw = fitted?.width ?? 0;
  const fh = fitted?.height ?? 0;
  const zoomGesture = useMemo(() => {
    const pinch = Gesture.Pinch()
      .onStart((e) => {
        zoomSavedScale.value = zoomScale.value;
        zoomSavedTx.value = zoomTx.value;
        zoomSavedTy.value = zoomTy.value;
        // Neo theo focal LÚC BẮT ĐẦU (không phải focal hiện tại) để khi di
        // chuyển cụm ngón, ảnh bám theo ngón thay vì trôi ngược.
        zoomSavedFocalX.value = e.focalX;
        zoomSavedFocalY.value = e.focalY;
      })
      .onUpdate((e) => {
        // Khi 1 ngón đã nhấc (còn <2), focal nhảy giật về ngón còn lại →
        // bỏ qua các frame này để ảnh không giật lúc kết thúc zoom.
        if (e.numberOfPointers < 2) return;
        const next = Math.min(
          Math.max(zoomSavedScale.value * e.scale, 1),
          MAX_ZOOM
        );
        // Điểm ảnh nằm dưới focal lúc bắt đầu → đưa về focal HIỆN TẠI:
        // vừa phóng quanh điểm đó, vừa pan theo cụm ngón (theo ngón).
        const cpX = (zoomSavedFocalX.value - zoomSavedTx.value) / zoomSavedScale.value;
        const cpY = (zoomSavedFocalY.value - zoomSavedTy.value) / zoomSavedScale.value;
        let ntx = e.focalX - cpX * next;
        let nty = e.focalY - cpY * next;
        // Kẹp để vùng ảnh luôn phủ kín canvas (không lộ mép).
        ntx = Math.min(0, Math.max(fw * (1 - next), ntx));
        nty = Math.min(0, Math.max(fh * (1 - next), nty));
        zoomScale.value = next;
        zoomTx.value = ntx;
        zoomTy.value = nty;
      })
      .onEnd(() => {
        zoomSavedScale.value = zoomScale.value;
        zoomSavedTx.value = zoomTx.value;
        zoomSavedTy.value = zoomTy.value;
      });

    // pan CHỈ 1 ngón: khi chụm 2 ngón, pinch tự lo dịch theo focal — tránh
    // hai gesture cùng ghi tx/ty khiến điểm zoom nhảy sai.
    const pan = Gesture.Pan()
      .maxPointers(1)
      .onStart(() => {
        zoomSavedTx.value = zoomTx.value;
        zoomSavedTy.value = zoomTy.value;
      })
      .onUpdate((e) => {
        const s = zoomScale.value;
        // Kéo theo ngón: ngón sang phải → ảnh dịch sang phải.
        let ntx = zoomSavedTx.value + e.translationX;
        let nty = zoomSavedTy.value + e.translationY;
        ntx = Math.min(0, Math.max(fw * (1 - s), ntx));
        nty = Math.min(0, Math.max(fh * (1 - s), nty));
        zoomTx.value = ntx;
        zoomTy.value = nty;
      })
      .onEnd(() => {
        zoomSavedTx.value = zoomTx.value;
        zoomSavedTy.value = zoomTy.value;
      });

    return Gesture.Simultaneous(pinch, pan);
  }, [
    fw,
    fh,
    zoomSavedScale,
    zoomSavedTx,
    zoomSavedTy,
    zoomSavedFocalX,
    zoomSavedFocalY,
    zoomScale,
    zoomTx,
    zoomTy,
  ]);

  const showFilterIntensity = filter.selectedId !== DEFAULT_FILTER_ID;
  const showLutIntensity = lut.selectedId !== null;
  const canReframe = !!layout && photos.length >= layout.photoCount;

  const runTransform = useCallback(
    async (build: (ctx: ImageManipulatorContext) => ImageManipulatorContext) => {
      if (!mergedUri) return;
      setBusy(true);
      try {
        const ctx = build(ImageManipulator.manipulate(mergedUri));
        const ref = await ctx.renderAsync();
        const saved = await ref.saveAsync({ format: SaveFormat.JPEG });
        const prev = mergedUri;
        cropRef.current = FULL_RECT;
        setMergedUri(saved.uri);
        if (prev && prev !== saved.uri) deleteMergedFile(prev);
      } catch {
        // Bỏ qua lỗi biến đổi.
      } finally {
        setBusy(false);
      }
    },
    [mergedUri, setMergedUri]
  );

  const applyCrop = useCallback(async () => {
    if (!mergedUri || !image) return;
    const n = cropRef.current;
    const needCrop =
      n.x > 0.001 || n.y > 0.001 || n.width < 0.999 || n.height < 0.999;
    if (!needCrop) return;
    setBusy(true);
    try {
      const imgW = image.width();
      const imgH = image.height();
      const ref = await ImageManipulator.manipulate(mergedUri)
        .crop({
          originX: Math.round(n.x * imgW),
          originY: Math.round(n.y * imgH),
          width: Math.max(1, Math.round(n.width * imgW)),
          height: Math.max(1, Math.round(n.height * imgH)),
        })
        .renderAsync();
      const saved = await ref.saveAsync({ format: SaveFormat.JPEG });
      const prev = mergedUri;
      cropRef.current = FULL_RECT;
      setMergedUri(saved.uri);
      if (prev && prev !== saved.uri) deleteMergedFile(prev);
    } catch {
      // Bỏ qua.
    } finally {
      setBusy(false);
    }
  }, [image, mergedUri, setMergedUri]);

  const canvasEl =
    image && fitted ? (
      <EditorCanvas
        image={image}
        width={fitted.width}
        height={fitted.height}
        filterMatrix={filter.matrix}
        lutImage={lut.lutImage}
        lutSize={lut.lutSize}
        lutIntensity={lut.intensity}
        adjustments={adjust.values}
        calibration={calib.values}
        hsl={hsl.values}
        curveImage={curve.curveImage}
        curveActive={curve.curveActive}
        maskMode={maskMode}
        maskCenter={maskCenter}
        showOriginal={showOriginal}
        zoomScale={zoomScale}
        zoomTx={zoomTx}
        zoomTy={zoomTy}
      />
    ) : null;

  return (
    <>
      <ScreenContainer>
        <ScreenHeader
          title="Chỉnh sửa"
          actionLabel="Xuất"
          onAction={() => {
            if (image) setShowExport(true);
          }}
        />

        <Box className="flex-1 px-5 py-2">
          {/* Đo vùng nội dung (KHÔNG gồm padding) để canvas & crop khớp mép. */}
          <View style={{ flex: 1 }} onLayout={onPreviewLayout}>
            <Center className="flex-1">
              {!mergedUri ? (
                <Text className="text-center text-muted-foreground">
                  Chưa có ảnh ghép. Hãy quay lại bước Xem lại.
                </Text>
              ) : !image || !fitted ? (
                <Spinner />
              ) : tab === 'crop' ? (
                // Tab Cắt: canvas + khung crop dùng CHUNG một stage → khớp mép.
                // KHÔNG overflow:hidden để handle 4 góc (nhô ra mép) không bị cắt.
                <View
                  style={{
                    width: fitted.width,
                    height: fitted.height,
                  }}
                >
                  {canvasEl}
                  <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                    <CropBox
                      key={`${mergedUri}|${cropAspect ?? 'free'}`}
                      boxWidth={fitted.width}
                      boxHeight={fitted.height}
                      aspect={cropAspect}
                      onCommit={(r) => {
                        cropRef.current = r;
                      }}
                    />
                  </View>
                </View>
              ) : (
                // Các tab khác: pinch/pan để zoom xem chi tiết (giữ full-res).
                <GestureDetector gesture={zoomGesture}>
                  <View
                    style={{
                      width: fitted.width,
                      height: fitted.height,
                      overflow: 'hidden',
                    }}
                  >
                    {canvasEl}
                  </View>
                </GestureDetector>
              )}
            </Center>

            {image && fitted && tab !== 'crop' ? (
              <Pressable
                onPressIn={() => setShowOriginal(true)}
                onPressOut={() => setShowOriginal(false)}
                hitSlop={10}
                className="absolute right-4 top-3 h-11 w-11 items-center justify-center"
              >
                <AppIcon icon={Eye} size="md" tone="onDark" />
              </Pressable>
            ) : null}

            {busy ? (
              <Center
                style={StyleSheet.absoluteFill}
                className="bg-black/40"
                pointerEvents="auto"
              >
                <Spinner />
              </Center>
            ) : null}
          </View>
        </Box>

        {image ? (
          <VStack className="gap-3 border-t border-border pb-3 pt-3">
            {/* Danh sách/điều khiển ở trên */}
            <Animated.View key={tab} entering={FadeIn.duration(180)}>
              {tab === 'filter' ? (
                <VStack className="gap-3">
                  {showFilterIntensity ? (
                    <IntensityRow value={filter.intensity} />
                  ) : null}
                  <FilterStrip
                    image={image}
                    selectedId={filter.selectedId}
                    onSelect={filter.selectFilter}
                  />
                </VStack>
              ) : tab === 'lut' ? (
                <VStack className="gap-3">
                  {showLutIntensity ? (
                    <IntensityRow value={lut.intensity} />
                  ) : null}
                  {lutLibrary.importError ? (
                    <Text className="px-5 text-xs text-destructive">
                      {lutLibrary.importError}
                    </Text>
                  ) : null}
                  <LutStrip
                    image={image}
                    entries={lutLibrary.entries}
                    selectedId={lut.selectedId}
                    onSelect={lut.select}
                    onImport={lutLibrary.importLut}
                    onRemove={lutLibrary.removeLut}
                  />
                </VStack>
              ) : tab === 'adjust' ? (
                <AdjustPanel values={adjust.values} onReset={adjust.reset} />
              ) : tab === 'hsl' ? (
                <HslPanel
                  values={hsl.values}
                  onReset={hsl.reset}
                  maskMode={maskMode}
                  maskCenter={maskCenter}
                />
              ) : tab === 'curve' ? (
                <CurvePanel
                  curve={curve}
                  maskMode={maskMode}
                  maskCenter={maskCenter}
                />
              ) : tab === 'calibration' ? (
                <CalibrationPanel
                  values={calib.values}
                  onReset={calib.reset}
                  maskMode={maskMode}
                  maskCenter={maskCenter}
                />
              ) : tab === 'frame' ? (
                <FramePanel />
              ) : (
                <CropPanel
                  aspect={cropAspect}
                  onAspect={setCropAspect}
                  onRotate={(deg) => runTransform((c) => c.rotate(deg))}
                  onFlip={(dir) => runTransform((c) => c.flip(dir))}
                  onApply={applyCrop}
                  busy={busy}
                />
              )}
            </Animated.View>

            {/* Tab cuộn ngang ở dưới danh sách */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="border-t border-border pt-3"
              contentContainerStyle={{ paddingHorizontal: 12 }}
            >
              <HStack className="gap-1">
                <TabButton
                  label="Filter"
                  active={tab === 'filter'}
                  onPress={() => changeTab('filter')}
                />
                <TabButton
                  label="LUT"
                  active={tab === 'lut'}
                  onPress={() => changeTab('lut')}
                />
                <TabButton
                  label="Chỉnh"
                  active={tab === 'adjust'}
                  onPress={() => changeTab('adjust')}
                />
                <TabButton
                  label="Màu"
                  active={tab === 'hsl'}
                  onPress={() => changeTab('hsl')}
                />
                <TabButton
                  label="Đường cong"
                  active={tab === 'curve'}
                  onPress={() => changeTab('curve')}
                />
                <TabButton
                  label="Hiệu chỉnh"
                  active={tab === 'calibration'}
                  onPress={() => changeTab('calibration')}
                />
                <TabButton
                  label="Cắt"
                  active={tab === 'crop'}
                  onPress={() => changeTab('crop')}
                />
                {canReframe ? (
                  <TabButton
                    label="Khung"
                    active={tab === 'frame'}
                    onPress={() => changeTab('frame')}
                  />
                ) : null}
              </HStack>
            </ScrollView>
          </VStack>
        ) : null}
      </ScreenContainer>

      {image ? (
        <ExportSheet
          visible={showExport}
          onClose={() => setShowExport(false)}
          image={image}
          filterMatrix={filter.matrix}
          lutImage={lut.lutImage}
          lutSize={lut.lutSize}
          lutIntensity={lut.intensity}
          adjustments={adjust.values}
          calibration={calib.values}
          hsl={hsl.values}
          curveImage={curve.curveImage}
          curveActive={curve.curveActive}
        />
      ) : null}
    </>
  );
}
