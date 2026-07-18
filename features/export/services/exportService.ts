import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import {
  FilterMode,
  ImageFormat,
  MipmapMode,
  Skia,
  TileMode,
  type SkImage,
} from '@shopify/react-native-skia';
import type { AdjustmentKey } from '@/types/adjustment';
import type { CalibrationKey } from '@/types/calibration';
import type { HslKey } from '@/types/hsl';
import type { ExportFormat, ExportResolution } from '@/types/settings';
import {
  getEditorEffect,
  matrixToShaderCols,
} from '@/features/editor/constants/editorShader';
import { buildLutImage, identityLut } from '@/features/lut';
import { identityCurveImage } from '@/features/curve';
import { HSL_KEYS } from '@/features/hsl';
import { outputSize } from '@/features/export/constants/resolutions';
import {
  fitContain,
  socialCanvasSize,
} from '@/features/export/constants/social';

export interface SocialFrameParams {
  /** width / height của khung MXH. */
  aspect: number;
  /** Màu nền lấp phần thừa (hex). */
  background: string;
}

export interface RenderParams {
  image: SkImage;
  /** Color matrix filter đã blend cường độ. */
  filterMatrix: number[];
  lutImage: SkImage | null;
  lutSize: number;
  lutIntensity: number;
  adjustments: Record<AdjustmentKey, number>;
  calibration: Record<CalibrationKey, number>;
  hsl: Record<HslKey, number>;
  /** Texture tone curve 256×1 (null → dùng identity tạm). */
  curveImage: SkImage | null;
  /** 0/1 — có tra curve hay không (khớp uniform curveActive). */
  curveActive: number;
  resolution: ExportResolution;
  format: ExportFormat;
  /** Nếu có: đặt ảnh vào khung MXH (contain + nền) để không bị crop khi đăng. */
  socialFrame?: SocialFrameParams | null;
}

export interface ExportResult {
  uri: string;
  width: number;
  height: number;
}

/**
 * Render ảnh đã ghép qua đúng pipeline editor (shader hợp nhất) trên offscreen
 * surface ở độ phân giải mục tiêu, encode JPEG/PNG chất lượng cao, ghi ra file.
 */
export async function renderEditedImage(
  params: RenderParams
): Promise<ExportResult> {
  const imgW = params.image.width();
  const imgH = params.image.height();
  const { width, height } = outputSize(imgW, imgH, params.resolution);

  const surface = Skia.Surface.MakeOffscreen(width, height);
  if (!surface) {
    throw new Error('Không tạo được surface để xuất ảnh.');
  }
  const canvas = surface.getCanvas();
  const paint = Skia.Paint();
  paint.setAntiAlias(true);

  const effect = getEditorEffect();
  // Nếu chưa chọn LUT, dựng LUT đơn vị tạm và giải phóng sau khi render.
  const ownLut = params.lutImage === null;
  const lutImg = params.lutImage ?? buildLutImage(identityLut());
  // Tương tự cho tone curve: identity tạm nếu chưa có texture.
  const ownCurve = params.curveImage === null;
  const curveImg = params.curveImage ?? identityCurveImage();

  if (effect && lutImg && curveImg) {
    const sx = width / imgW;
    const sy = height / imgH;
    const imageShader = params.image.makeShaderOptions(
      TileMode.Clamp,
      TileMode.Clamp,
      FilterMode.Linear,
      MipmapMode.None,
      Skia.Matrix([sx, 0, 0, 0, sy, 0, 0, 0, 1])
    );
    const lutShader = lutImg.makeShaderOptions(
      TileMode.Clamp,
      TileMode.Clamp,
      FilterMode.Linear,
      MipmapMode.None
    );
    const curveShader = curveImg.makeShaderOptions(
      TileMode.Clamp,
      TileMode.Clamp,
      FilterMode.Linear,
      MipmapMode.None
    );

    const cols = matrixToShaderCols(params.filterMatrix);
    const a = params.adjustments;
    const cal = params.calibration;
    // THỨ TỰ phải khớp CHÍNH XÁC khai báo uniform trong EDITOR_SKSL.
    const uniforms = [
      ...cols.colorMat,
      ...cols.colorBias,
      params.lutSize,
      params.lutIntensity,
      width,
      height,
      a.exposure,
      a.brightness,
      a.contrast,
      a.saturationAdj,
      a.temperature,
      a.tintAdj,
      a.highlights,
      a.shadows,
      a.whites,
      a.blacks,
      a.vibrance,
      a.sharpness,
      a.clarity,
      a.blurAmt,
      a.grain,
      a.vignette,
      cal.shadowTint,
      cal.redHue,
      cal.redSat,
      cal.greenHue,
      cal.greenSat,
      cal.blueHue,
      cal.blueSat,
      // 24 HSL theo đúng thứ tự HSL_KEYS (= thứ tự khai báo SkSL).
      ...HSL_KEYS.map((k) => params.hsl[k]),
      // maskMode, maskCenter: luôn 0 khi export (preview mới hiện vùng tác động).
      0,
      0,
      params.curveActive,
    ];

    paint.setShader(
      effect.makeShaderWithChildren(uniforms, [
        imageShader,
        lutShader,
        curveShader,
      ])
    );
    canvas.drawPaint(paint);
  } else {
    // Fallback: chỉ áp filter color matrix (không LUT/adjustment).
    paint.setColorFilter(Skia.ColorFilter.MakeMatrix(params.filterMatrix));
    canvas.drawImageRect(
      params.image,
      Skia.XYWHRect(0, 0, imgW, imgH),
      Skia.XYWHRect(0, 0, width, height),
      paint
    );
  }

  const edited = surface.makeImageSnapshot();

  // Ghép vào khung mạng xã hội (contain + nền) nếu được yêu cầu.
  let finalImage = edited;
  let socialSurface: ReturnType<typeof Skia.Surface.MakeOffscreen> | null = null;
  let finalWidth = width;
  let finalHeight = height;
  if (params.socialFrame) {
    const longSide = Math.max(width, height);
    const canvasSize = socialCanvasSize(params.socialFrame.aspect, longSide);
    socialSurface = Skia.Surface.MakeOffscreen(canvasSize.width, canvasSize.height);
    if (socialSurface) {
      const sc = socialSurface.getCanvas();
      sc.drawColor(Skia.Color(params.socialFrame.background));
      const fit = fitContain(
        edited.width(),
        edited.height(),
        canvasSize.width,
        canvasSize.height
      );
      const framePaint = Skia.Paint();
      framePaint.setAntiAlias(true);
      sc.drawImageRect(
        edited,
        Skia.XYWHRect(0, 0, edited.width(), edited.height()),
        Skia.XYWHRect(fit.x, fit.y, fit.width, fit.height),
        framePaint
      );
      finalImage = socialSurface.makeImageSnapshot();
      finalWidth = canvasSize.width;
      finalHeight = canvasSize.height;
    }
  }

  const isPng = params.format === 'png';
  const bytes = finalImage.encodeToBytes(
    isPng ? ImageFormat.PNG : ImageFormat.JPEG,
    isPng ? 100 : 95
  );

  if (finalImage !== edited) finalImage.dispose();
  edited.dispose();
  surface.dispose();
  if (socialSurface) socialSurface.dispose();
  if (ownLut && lutImg) lutImg.dispose();
  if (ownCurve && curveImg) curveImg.dispose();

  const file = new File(Paths.cache, `export-${Date.now()}.${isPng ? 'png' : 'jpg'}`);
  if (file.exists) file.delete();
  file.create();
  file.write(bytes);

  return { uri: file.uri, width: finalWidth, height: finalHeight };
}

/** Lưu ảnh vào thư viện thiết bị (yêu cầu quyền media đã được cấp). */
export async function saveToGallery(uri: string): Promise<void> {
  await MediaLibrary.saveToLibraryAsync(uri);
}

/** Chia sẻ ảnh qua sheet hệ thống. */
export async function shareImage(uri: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
  }
}
