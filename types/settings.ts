/**
 * Kiểu dữ liệu cho cấu hình ứng dụng (persist qua MMKV).
 */

export type ColorMode = 'light' | 'dark' | 'system';

/** Số giây đếm ngược trước mỗi lần chụp. */
export type CountdownSeconds = 3 | 5 | 10;

/** Số ảnh chụp trong một phiên photobooth. */
export type PhotoCount = 1 | 2 | 3 | 4;

/** Độ phân giải khi export. */
export type ExportResolution = 'original' | '2k' | '4k';

/** Định dạng file khi export. */
export type ExportFormat = 'jpeg' | 'png';

/** Tỉ lệ khung ngắm camera. */
export type CameraAspect = 'full' | '3:4' | '1:1' | '9:16';

/** Kiểu lưới hỗ trợ bố cục khi chụp. */
export type CameraGrid = 'off' | 'thirds' | 'golden' | 'center';
