import type {
  CalibrationConfig,
  CalibrationKey,
  CalibrationPrimary,
} from '@/types/calibration';

/**
 * Cấu hình Color Calibration (mặc định = 0 = không đổi). Tất cả dùng dải
 * [-1, 1]. shadowTint dịch trục lục↔magenta trong vùng tối; mỗi primary có
 * cặp Hue (xoay sắc) + Sat (độ bão hoà).
 */
export const CALIBRATION: readonly CalibrationConfig[] = [
  { key: 'shadowTint', name: 'Tông vùng tối', min: -1, max: 1 },
  { key: 'redHue', name: 'Sắc độ Đỏ', min: -1, max: 1 },
  { key: 'redSat', name: 'Bão hoà Đỏ', min: -1, max: 1 },
  { key: 'greenHue', name: 'Sắc độ Lục', min: -1, max: 1 },
  { key: 'greenSat', name: 'Bão hoà Lục', min: -1, max: 1 },
  { key: 'blueHue', name: 'Sắc độ Lam', min: -1, max: 1 },
  { key: 'blueSat', name: 'Bão hoà Lam', min: -1, max: 1 },
] as const;

export const CALIBRATION_KEYS: readonly CalibrationKey[] = CALIBRATION.map(
  (c) => c.key
);

export interface PrimaryConfig {
  primary: CalibrationPrimary;
  label: string;
  hueKey: CalibrationKey;
  satKey: CalibrationKey;
  /** Tâm hue chuẩn hoá 0..1 (cho preview vùng tác động). */
  center: number;
  /** Dải màu cho slider Hue (trái = kéo âm, phải = kéo dương). */
  hueGradient: string[];
  /** Dải màu cho slider Sat (xám → màu bão hoà). */
  satGradient: string[];
}

/** Nhóm 3 màu gốc để UI chọn kênh (Hue + Sat mỗi kênh). */
export const CALIBRATION_PRIMARIES: readonly PrimaryConfig[] = [
  {
    primary: 'red',
    label: 'Đỏ',
    hueKey: 'redHue',
    satKey: 'redSat',
    center: 0.0,
    hueGradient: ['#E54894', '#E5484D', '#E5844D'],
    satGradient: ['#8A8A8A', '#E5484D'],
  },
  {
    primary: 'green',
    label: 'Lục',
    hueKey: 'greenHue',
    satKey: 'greenSat',
    center: 0.33333,
    hueGradient: ['#B4D24A', '#46A758', '#2FB39A'],
    satGradient: ['#8A8A8A', '#46A758'],
  },
  {
    primary: 'blue',
    label: 'Lam',
    hueKey: 'blueHue',
    satKey: 'blueSat',
    center: 0.66667,
    hueGradient: ['#3EC6E0', '#3E7BFA', '#8A4DE0'],
    satGradient: ['#8A8A8A', '#3E7BFA'],
  },
] as const;

/** Dải màu cho Shadow tint (magenta ↔ lục). */
export const SHADOW_TINT_GRADIENT = ['#C25BB0', '#8A8A8A', '#5FB35F'];
