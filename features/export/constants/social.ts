export type SocialFrameId = 'none' | 'square' | 'portrait' | 'story';

export interface SocialFrameOption {
  id: SocialFrameId;
  label: string;
  /** width / height của khung; null = giữ nguyên tỉ lệ ảnh. */
  aspect: number | null;
}

/**
 * Khung chuẩn mạng xã hội: đặt ảnh vào canvas đúng tỉ lệ (contain + nền) để khi
 * đăng không bị crop/méo ("vỡ" khung).
 */
export const SOCIAL_FRAMES: readonly SocialFrameOption[] = [
  { id: 'none', label: 'Gốc', aspect: null },
  { id: 'square', label: 'Vuông 1:1', aspect: 1 },
  { id: 'portrait', label: 'Dọc 4:5', aspect: 4 / 5 },
  { id: 'story', label: 'Story 9:16', aspect: 9 / 16 },
] as const;

/** Kích thước canvas khung MXH theo tỉ lệ + cạnh dài. */
export function socialCanvasSize(
  aspect: number,
  longSide: number
): { width: number; height: number } {
  return aspect >= 1
    ? { width: longSide, height: Math.round(longSide / aspect) }
    : { width: Math.round(longSide * aspect), height: longSide };
}

/** Rect contain-centered của ảnh nguồn trong canvas. */
export function fitContain(
  srcW: number,
  srcH: number,
  boxW: number,
  boxH: number
): { x: number; y: number; width: number; height: number } {
  const scale = Math.min(boxW / srcW, boxH / srcH);
  const w = srcW * scale;
  const h = srcH * scale;
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, width: w, height: h };
}
