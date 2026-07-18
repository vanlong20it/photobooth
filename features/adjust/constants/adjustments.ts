import type { AdjustmentConfig, AdjustmentKey } from '@/types/adjustment';

/**
 * Cấu hình các thông số chỉnh sửa (mặc định = 0 = không đổi).
 * Nhóm màu dùng dải [-1, 1]; nhóm chi tiết/hiệu ứng dùng [0, 1].
 */
export const ADJUSTMENTS: readonly AdjustmentConfig[] = [
  { key: 'exposure', name: 'Phơi sáng', min: -1, max: 1 },
  { key: 'brightness', name: 'Độ sáng', min: -1, max: 1 },
  { key: 'contrast', name: 'Tương phản', min: -1, max: 1 },
  { key: 'highlights', name: 'Vùng sáng', min: -1, max: 1 },
  { key: 'shadows', name: 'Vùng tối', min: -1, max: 1 },
  { key: 'whites', name: 'Trắng', min: -1, max: 1 },
  { key: 'blacks', name: 'Đen', min: -1, max: 1 },
  { key: 'saturationAdj', name: 'Bão hoà', min: -1, max: 1 },
  { key: 'vibrance', name: 'Rực rỡ', min: -1, max: 1 },
  { key: 'temperature', name: 'Nhiệt độ', min: -1, max: 1 },
  { key: 'tintAdj', name: 'Tông màu', min: -1, max: 1 },
  { key: 'sharpness', name: 'Nét', min: 0, max: 1 },
  { key: 'clarity', name: 'Trong trẻo', min: 0, max: 1 },
  { key: 'grain', name: 'Hạt', min: 0, max: 1 },
  { key: 'vignette', name: 'Tối góc', min: 0, max: 1 },
  { key: 'blurAmt', name: 'Làm mờ', min: 0, max: 1 },
] as const;

/** Danh sách khoá theo đúng thứ tự hiển thị. */
export const ADJUSTMENT_KEYS: readonly AdjustmentKey[] = ADJUSTMENTS.map(
  (a) => a.key
);
