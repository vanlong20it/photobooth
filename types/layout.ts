import type { PhotoCount } from '@/types/settings';

/**
 * Kiểu dữ liệu cho Layout Engine (config-driven).
 *
 * Hệ toạ độ "đơn vị": khung có chiều rộng = 1 đơn vị, chiều cao =
 * `1 / aspectRatio` đơn vị. Toạ độ x và y dùng CHUNG một tỉ lệ (theo chiều
 * rộng khung), nên lề/khoảng cách bằng nhau về mặt thị giác trên mọi cạnh.
 * Khi render ra pixel: px = giá_trị_đơn_vị * frameWidthPx (xem `features/layout/utils/geometry`).
 */

/** Một ô ảnh trong layout, toạ độ theo hệ đơn vị mô tả ở trên. */
export interface LayoutSlot {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Định nghĩa một layout photobooth. */
export interface PhotoLayout {
  /** Định danh duy nhất, vd 'film-strip-4'. */
  id: string;
  /** Tên hiển thị. */
  name: string;
  /** Số ảnh cần chụp = số ô (mỗi ô là một lần chụp riêng). */
  photoCount: PhotoCount;
  /** Tỉ lệ khung tổng (width / height). */
  aspectRatio: number;
  /** Danh sách ô ảnh (hệ toạ độ đơn vị) ở độ dày mặc định. */
  slots: readonly LayoutSlot[];
  /** Lề quanh khung (đơn vị = tỉ lệ theo chiều rộng khung). */
  padding: number;
  /** Khoảng cách giữa các ô (đơn vị = tỉ lệ theo chiều rộng khung). */
  spacing: number;
  /** Màu nền khung (hex). */
  background: string;
  /** Số cột (để tính lại slot khi đổi độ dày viền). */
  columns: number;
  /** Số hàng. */
  rows: number;
  /** Vùng chân khung (đơn vị theo chiều rộng), vd cho branding. */
  footer: number;
}
