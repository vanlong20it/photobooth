import { useEffect, useMemo, useRef } from 'react';
import { Skia, type SkImage } from '@shopify/react-native-skia';

/**
 * Thu nhỏ ảnh về cạnh dài tối đa `maxSide` (render offscreen). Trả lại ảnh gốc
 * nếu vốn đã nhỏ hơn. Dùng để các ô thumbnail sample ảnh nhỏ thay vì full-res.
 */
export function downscaleImage(image: SkImage, maxSide: number): SkImage {
  const w = image.width();
  const h = image.height();
  const scale = Math.min(1, maxSide / Math.max(w, h));
  if (scale >= 1) return image;
  const dw = Math.max(1, Math.round(w * scale));
  const dh = Math.max(1, Math.round(h * scale));
  const surface = Skia.Surface.MakeOffscreen(dw, dh);
  if (!surface) return image;
  const canvas = surface.getCanvas();
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  canvas.drawImageRect(
    image,
    Skia.XYWHRect(0, 0, w, h),
    Skia.XYWHRect(0, 0, dw, dh),
    paint
  );
  const snap = surface.makeImageSnapshot();
  // Ảnh snapshot gắn với GPU context của offscreen surface → không vẽ được ở
  // Canvas khác. Chuyển sang ảnh CPU để dùng chung mọi nơi.
  const cpu = snap.makeNonTextureImage();
  snap.dispose();
  surface.dispose();
  return cpu;
}

/**
 * Ảnh preview thu nhỏ dùng CHUNG cho một dải thumbnail (filter/LUT): mỗi ô sample
 * ~maxSide px thay vì ảnh gốc full-res → giảm mạnh cost + bộ nhớ khi mở tab.
 * Dispose ảnh thu nhỏ khi unmount (an toàn vì các Canvas con unmount trước cha).
 */
export function useThumbnailImage(image: SkImage, maxSide = 160): SkImage {
  const thumb = useMemo(() => downscaleImage(image, maxSide), [image, maxSide]);
  const disposeRef = useRef<(() => void) | null>(null);
  disposeRef.current = () => {
    if (thumb !== image) thumb.dispose();
  };
  useEffect(() => () => disposeRef.current?.(), []);
  return thumb;
}
