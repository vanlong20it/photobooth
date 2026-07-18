import type { ExportResolution } from '@/types/settings';

export interface ResolutionOption {
  value: ExportResolution;
  label: string;
  /** Cạnh dài mục tiêu (px); null = giữ nguyên kích thước gốc. */
  longSide: number | null;
}

export const RESOLUTIONS: readonly ResolutionOption[] = [
  { value: 'original', label: 'Gốc', longSide: null },
  { value: '2k', label: '2K', longSide: 2048 },
  { value: '4k', label: '4K', longSide: 3840 },
] as const;

/** Tính kích thước xuất theo tuỳ chọn, giữ tỉ lệ. */
export function outputSize(
  imgW: number,
  imgH: number,
  resolution: ExportResolution
): { width: number; height: number } {
  const opt = RESOLUTIONS.find((r) => r.value === resolution);
  if (!opt || opt.longSide === null) {
    return { width: imgW, height: imgH };
  }
  const scale = opt.longSide / Math.max(imgW, imgH);
  return { width: Math.round(imgW * scale), height: Math.round(imgH * scale) };
}
