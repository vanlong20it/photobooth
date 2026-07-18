import { File, Paths } from 'expo-file-system';
import type { SkImage } from '@shopify/react-native-skia';
import { ClipOp, ImageFormat, Skia } from '@shopify/react-native-skia';
import type { PhotoLayout } from '@/types/layout';
import type { CapturedPhoto } from '@/types/photo';
import { gridSlots, slotToPixel } from '@/features/layout';

/** Chiều rộng khung cơ sở khi ghép (px). */
const BASE_WIDTH = 1800;
/** Giới hạn chiều cao để tránh surface quá lớn (vd film strip rất cao). */
const MAX_HEIGHT = 5400;
/** Chất lượng JPEG khi ghép (giữ cao để không mất chi tiết trước khi edit). */
const MERGE_JPEG_QUALITY = 95;

export interface MergeResult {
  uri: string;
  width: number;
  height: number;
}

/** Kích thước pixel của khung ghép, giữ tỉ lệ, có giới hạn chiều cao. */
export function computeFrameSize(aspectRatio: number): {
  width: number;
  height: number;
} {
  let width = BASE_WIDTH;
  let height = width / aspectRatio;
  if (height > MAX_HEIGHT) {
    height = MAX_HEIGHT;
    width = height * aspectRatio;
  }
  return { width: Math.round(width), height: Math.round(height) };
}

/**
 * Tính src rect (cover-crop, canh giữa) để ảnh nguồn lấp đầy ô đích mà không
 * méo — phần thừa bị cắt đều hai bên.
 */
function coverCropSrc(
  srcW: number,
  srcH: number,
  destW: number,
  destH: number
) {
  const destAspect = destW / destH;
  const srcAspect = srcW / srcH;
  let sw: number;
  let sh: number;
  if (srcAspect > destAspect) {
    sh = srcH;
    sw = sh * destAspect;
  } else {
    sw = srcW;
    sh = sw / destAspect;
  }
  const sx = (srcW - sw) / 2;
  const sy = (srcH - sh) / 2;
  return Skia.XYWHRect(sx, sy, sw, sh);
}

async function loadSkiaImage(uri: string): Promise<SkImage | null> {
  const data = await Skia.Data.fromURI(uri);
  return Skia.Image.MakeImageFromEncoded(data);
}

/**
 * Ghép các ảnh đã chụp vào các ô của layout bằng Skia offscreen, xuất ra một
 * file JPEG chất lượng cao. Đây là input cho Editor (Phase 5+).
 */
export interface MergeOptions {
  /** Màu nền khung (hex). */
  background?: string;
  /** Hệ số độ dày viền (nhân padding/spacing; mặc định 1). */
  thickness?: number;
  /** Tỉ lệ bo góc các ô (theo cạnh ngắn; mặc định 0.04). */
  radius?: number;
  /** Ảnh Skia đã decode sẵn (theo thứ tự ô) để ghép lại nhanh (không decode lại). */
  images?: readonly (SkImage | null)[];
}

/** Decode trước ảnh của các ô để tái sử dụng khi ghép lại (vd kéo chỉnh khung). */
export async function loadPhotoImages(
  photos: readonly CapturedPhoto[]
): Promise<(SkImage | null)[]> {
  return Promise.all(photos.map((p) => loadSkiaImage(p.uri)));
}

export async function mergePhotos(
  layout: PhotoLayout,
  photos: readonly CapturedPhoto[],
  options?: MergeOptions
): Promise<MergeResult> {
  const { width, height } = computeFrameSize(layout.aspectRatio);
  const thickness = options?.thickness ?? 1;
  const radiusFraction = options?.radius ?? 0.04;

  // Tính lại slot theo độ dày viền (thickness=1 dùng slot mặc định).
  const slots =
    thickness === 1
      ? layout.slots
      : gridSlots({
          columns: layout.columns,
          rows: layout.rows,
          aspectRatio: layout.aspectRatio,
          padding: layout.padding * thickness,
          spacing: layout.spacing * thickness,
          footer: layout.footer,
        });

  const surface = Skia.Surface.MakeOffscreen(width, height);
  if (!surface) {
    throw new Error('Không tạo được Skia surface để ghép ảnh.');
  }

  const canvas = surface.getCanvas();
  canvas.drawColor(Skia.Color(options?.background ?? layout.background));

  const paint = Skia.Paint();
  paint.setAntiAlias(true);

  const preloaded = options?.images;

  for (let i = 0; i < slots.length; i++) {
    const photo = photos[i];
    if (!photo) continue;

    const image = preloaded ? preloaded[i] : await loadSkiaImage(photo.uri);
    if (!image) continue;

    const dest = slotToPixel(slots[i], width);
    const radius = Math.min(dest.width, dest.height) * radiusFraction;
    const destRect = Skia.XYWHRect(dest.x, dest.y, dest.width, dest.height);
    const srcRect = coverCropSrc(
      image.width(),
      image.height(),
      dest.width,
      dest.height
    );

    canvas.save();
    canvas.clipRRect(Skia.RRectXY(destRect, radius, radius), ClipOp.Intersect, true);
    canvas.drawImageRect(image, srcRect, destRect, paint);
    canvas.restore();
    if (!preloaded) image.dispose();
  }

  const snapshot = surface.makeImageSnapshot();
  const bytes = snapshot.encodeToBytes(ImageFormat.JPEG, MERGE_JPEG_QUALITY);
  snapshot.dispose();
  surface.dispose();

  const file = new File(Paths.cache, `merged-${Date.now()}.jpg`);
  if (file.exists) {
    file.delete();
  }
  file.create();
  file.write(bytes);

  return { uri: file.uri, width, height };
}

/** Xoá best-effort một file ảnh ghép cũ (dọn cache khi chụp lại/ghép lại). */
export function deleteMergedFile(uri: string): void {
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Bỏ qua lỗi dọn dẹp — không ảnh hưởng luồng chính.
  }
}
