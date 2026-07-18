/**
 * Kiểu dữ liệu cho LUT Engine.
 * Mọi LUT (1D hoặc 3D) đều được chuẩn hoá về một lattice 3D để áp bằng cùng
 * một shader. `data` xếp theo thứ tự red chạy nhanh nhất, rồi green, rồi blue.
 */

export interface LutData {
  /** Kích thước lattice 3D (N). Tổng số điểm = N^3. */
  size: number;
  /** N^3 * 3 số float 0..1 (R,G,B), red fastest → green → blue. */
  data: Float32Array;
  title?: string;
}

export type LutSource = 'builtin' | 'user';

export interface LutEntry {
  /** Định danh duy nhất. */
  id: string;
  /** Tên hiển thị. */
  name: string;
  source: LutSource;
  /** builtin: khoá generator. user: đường dẫn file .cube đã lưu. */
  ref: string;
}
