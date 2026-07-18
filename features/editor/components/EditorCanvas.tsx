import React from 'react';
import {
  Canvas,
  ColorMatrix,
  FilterMode,
  Fill,
  Image,
  ImageShader,
  MipmapMode,
  Shader,
  type SkImage,
} from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { AdjustmentValues } from '@/features/adjust';
import type { CalibrationValues } from '@/features/calibration';
import type { HslValues } from '@/features/hsl';
import {
  getEditorEffect,
  matrixToShaderCols,
} from '@/features/editor/constants/editorShader';

interface EditorCanvasProps {
  image: SkImage;
  width: number;
  height: number;
  /** Color matrix filter đã blend cường độ (Phase 5). */
  filterMatrix: SharedValue<number[]>;
  /** Ảnh LUT 2D-encoded (identity khi chưa chọn LUT). */
  lutImage: SkImage | null;
  lutSize: number;
  lutIntensity: SharedValue<number>;
  /** Các thông số chỉnh sửa (Phase 7). */
  adjustments: AdjustmentValues;
  /** Color calibration (shadow tint + hue/sat 3 primary). */
  calibration: CalibrationValues;
  /** HSL / Color Mixer (8 dải × Hue/Sat/Lum). */
  hsl: HslValues;
  /** Texture tone curve 256×1 (SharedValue → đổi trên UI thread, không re-render). */
  curveImage: SharedValue<SkImage | null>;
  /** 0 = curve identity (shader bỏ qua tra curve) · 1 = có chỉnh. */
  curveActive: SharedValue<number>;
  /** Preview vùng tác động: 0=off, 1=HSL band, 2=curve tông, 3=calib primary, 4=shadow. */
  maskMode: SharedValue<number>;
  /** Tâm vùng tác động (hue 0..1 hoặc luminance 0..1 tuỳ mode). */
  maskCenter: SharedValue<number>;
  /** Hiển thị ảnh gốc (bỏ mọi filter/LUT/adjustment) để so sánh. */
  showOriginal?: boolean;
  /** Zoom preview: hệ số phóng (>=1). */
  zoomScale: SharedValue<number>;
  /** Zoom preview: dịch ngang (px, trong không gian canvas). */
  zoomTx: SharedValue<number>;
  /** Zoom preview: dịch dọc (px, trong không gian canvas). */
  zoomTy: SharedValue<number>;
}

const SAMPLING = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

/**
 * Canvas editor hợp nhất: một runtime shader áp detail → adjustments → filter
 * → LUT → vignette/grain. Mọi tham số điều khiển trên UI thread (realtime).
 * Fallback filter-only nếu SkSL lỗi biên dịch.
 */
function EditorCanvasBase({
  image,
  width,
  height,
  filterMatrix,
  lutImage,
  lutSize,
  lutIntensity,
  adjustments,
  calibration,
  hsl,
  curveImage,
  curveActive,
  maskMode,
  maskCenter,
  showOriginal = false,
  zoomScale,
  zoomTx,
  zoomTy,
}: EditorCanvasProps) {
  const effect = getEditorEffect();

  // Vùng ảnh trong không gian canvas: phóng theo zoom + dịch pan. Vì Skia
  // re-sample ảnh gốc mỗi frame nên preview luôn NÉT (không mờ như scale view).
  const imageRect = useDerivedValue(() => ({
    x: zoomTx.value,
    y: zoomTy.value,
    width: width * zoomScale.value,
    height: height * zoomScale.value,
  }));
  const imageTransform = useDerivedValue(() => [
    { translateX: zoomTx.value },
    { translateY: zoomTy.value },
    { scale: zoomScale.value },
  ]);

  const uniforms = useDerivedValue(() => {
    const cols = matrixToShaderCols(filterMatrix.value);
    return {
      colorMat: cols.colorMat,
      colorBias: cols.colorBias,
      lutSize,
      lutIntensity: lutIntensity.value,
      resolution: [width, height],
      exposure: adjustments.exposure.value,
      brightness: adjustments.brightness.value,
      contrast: adjustments.contrast.value,
      saturationAdj: adjustments.saturationAdj.value,
      temperature: adjustments.temperature.value,
      tintAdj: adjustments.tintAdj.value,
      highlights: adjustments.highlights.value,
      shadows: adjustments.shadows.value,
      whites: adjustments.whites.value,
      blacks: adjustments.blacks.value,
      vibrance: adjustments.vibrance.value,
      sharpness: adjustments.sharpness.value,
      clarity: adjustments.clarity.value,
      blurAmt: adjustments.blurAmt.value,
      grain: adjustments.grain.value,
      vignette: adjustments.vignette.value,
      shadowTint: calibration.shadowTint.value,
      redHue: calibration.redHue.value,
      redSat: calibration.redSat.value,
      greenHue: calibration.greenHue.value,
      greenSat: calibration.greenSat.value,
      blueHue: calibration.blueHue.value,
      blueSat: calibration.blueSat.value,
      hslRedH: hsl.hslRedH.value,
      hslRedS: hsl.hslRedS.value,
      hslRedL: hsl.hslRedL.value,
      hslOrangeH: hsl.hslOrangeH.value,
      hslOrangeS: hsl.hslOrangeS.value,
      hslOrangeL: hsl.hslOrangeL.value,
      hslYellowH: hsl.hslYellowH.value,
      hslYellowS: hsl.hslYellowS.value,
      hslYellowL: hsl.hslYellowL.value,
      hslGreenH: hsl.hslGreenH.value,
      hslGreenS: hsl.hslGreenS.value,
      hslGreenL: hsl.hslGreenL.value,
      hslAquaH: hsl.hslAquaH.value,
      hslAquaS: hsl.hslAquaS.value,
      hslAquaL: hsl.hslAquaL.value,
      hslBlueH: hsl.hslBlueH.value,
      hslBlueS: hsl.hslBlueS.value,
      hslBlueL: hsl.hslBlueL.value,
      hslPurpleH: hsl.hslPurpleH.value,
      hslPurpleS: hsl.hslPurpleS.value,
      hslPurpleL: hsl.hslPurpleL.value,
      hslMagentaH: hsl.hslMagentaH.value,
      hslMagentaS: hsl.hslMagentaS.value,
      hslMagentaL: hsl.hslMagentaL.value,
      maskMode: maskMode.value,
      maskCenter: maskCenter.value,
      curveActive: curveActive.value,
    };
  });

  // So sánh: hiển thị ảnh gốc (không hiệu ứng).
  if (showOriginal) {
    return (
      <Canvas style={{ width, height }}>
        <Image
          image={image}
          x={0}
          y={0}
          width={width}
          height={height}
          fit="contain"
          transform={imageTransform}
        />
      </Canvas>
    );
  }

  if (!effect) {
    return (
      <Canvas style={{ width, height }}>
        <Image
          image={image}
          x={0}
          y={0}
          width={width}
          height={height}
          fit="contain"
          transform={imageTransform}
        >
          <ColorMatrix matrix={filterMatrix} />
        </Image>
      </Canvas>
    );
  }

  return (
    <Canvas style={{ width, height }}>
      <Fill>
        <Shader source={effect} uniforms={uniforms}>
          <ImageShader
            image={image}
            fit="contain"
            rect={imageRect}
            tx="clamp"
            ty="clamp"
            sampling={SAMPLING}
          />
          <ImageShader
            image={lutImage}
            tx="clamp"
            ty="clamp"
            sampling={SAMPLING}
          />
          <ImageShader
            image={curveImage}
            tx="clamp"
            ty="clamp"
            sampling={SAMPLING}
          />
        </Shader>
      </Fill>
    </Canvas>
  );
}

export const EditorCanvas = React.memo(EditorCanvasBase);
