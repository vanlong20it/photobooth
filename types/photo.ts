/**
 * Kiểu dữ liệu cho ảnh trong pipeline chụp/ghép/edit.
 */

/** Một ảnh đã chụp, lưu trên disk (cache dir). */
export interface CapturedPhoto {
  /** Định danh duy nhất trong phiên. */
  id: string;
  /** Đường dẫn file (file://...). */
  uri: string;
  /** Chiều rộng pixel gốc. */
  width: number;
  /** Chiều cao pixel gốc. */
  height: number;
}
