import { Directory, File, Paths } from 'expo-file-system';

/**
 * Dọn các file tạm trong cache (ảnh ghép & ảnh export trung gian) còn sót lại
 * từ phiên trước. Gọi lúc khởi động app (chưa có phiên nào đang chạy).
 * Không đụng tới document dir (nơi lưu bền gallery).
 */
export function cleanupTempFiles(): void {
  try {
    const cache = new Directory(Paths.cache);
    if (!cache.exists) return;
    for (const entry of cache.list()) {
      if (
        entry instanceof File &&
        (entry.uri.includes('/merged-') || entry.uri.includes('/export-'))
      ) {
        try {
          entry.delete();
        } catch {
          // Bỏ qua lỗi xoá một file.
        }
      }
    }
  } catch {
    // Bỏ qua nếu không liệt kê được cache.
  }
}
