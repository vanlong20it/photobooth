/**
 * Kiểu dữ liệu cho Image Adjustments.
 * `key` trùng tên uniform trong editorShader để map 1:1, không cần bảng chuyển.
 */

export type AdjustmentKey =
  | 'exposure'
  | 'brightness'
  | 'contrast'
  | 'highlights'
  | 'shadows'
  | 'whites'
  | 'blacks'
  | 'saturationAdj'
  | 'vibrance'
  | 'temperature'
  | 'tintAdj'
  | 'sharpness'
  | 'clarity'
  | 'grain'
  | 'vignette'
  | 'blurAmt';

export interface AdjustmentConfig {
  key: AdjustmentKey;
  /** Tên hiển thị. */
  name: string;
  min: number;
  max: number;
}
