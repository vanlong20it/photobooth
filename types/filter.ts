/**
 * Kiểu dữ liệu cho Filter Engine.
 * Mỗi preset là một color matrix 4x5 (20 số, hàng RGBA) áp qua Skia ColorMatrix.
 */

/** Color matrix 4x5 row-major (20 phần tử). */
export type ColorMatrix = readonly number[];

export interface FilterPreset {
  /** Định danh duy nhất, vd 'korean'. */
  id: string;
  /** Tên hiển thị. */
  name: string;
  /** Color matrix áp ở cường độ tối đa. */
  matrix: ColorMatrix;
}
