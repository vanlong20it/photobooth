/**
 * Kiểu dữ liệu cho Color Calibration (kiểu Lightroom).
 * `key` trùng tên uniform trong editorShader để map 1:1, không cần bảng chuyển.
 */

export type CalibrationKey =
  | 'shadowTint'
  | 'redHue'
  | 'redSat'
  | 'greenHue'
  | 'greenSat'
  | 'blueHue'
  | 'blueSat';

export interface CalibrationConfig {
  key: CalibrationKey;
  /** Tên hiển thị. */
  name: string;
  min: number;
  max: number;
}

export type CalibrationPrimary = 'red' | 'green' | 'blue';
