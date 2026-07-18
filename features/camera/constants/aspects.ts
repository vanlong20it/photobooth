import type { CameraAspect } from '@/types/settings';

export interface CameraAspectOption {
  value: CameraAspect;
  label: string;
  /** width / height; null = full màn hình (không khung). */
  ratio: number | null;
}

export const CAMERA_ASPECTS: readonly CameraAspectOption[] = [
  { value: 'full', label: 'Full', ratio: null },
  { value: '3:4', label: '3:4', ratio: 3 / 4 },
  { value: '1:1', label: '1:1', ratio: 1 },
  { value: '9:16', label: '9:16', ratio: 9 / 16 },
] as const;

export function aspectRatioValue(aspect: CameraAspect): number | null {
  return CAMERA_ASPECTS.find((a) => a.value === aspect)?.ratio ?? null;
}
