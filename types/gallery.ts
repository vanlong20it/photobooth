import type { ExportFormat } from '@/types/settings';

/** Một ảnh đã export, lưu bền trong document dir + metadata MMKV. */
export interface GalleryItem {
  id: string;
  /** Ảnh export (document dir). */
  uri: string;
  width: number;
  height: number;
  format: ExportFormat;
  /** Mốc thời gian tạo (ms). */
  createdAt: number;
  /** Bản sao ảnh ghép nguồn (document dir) để mở lại editor — nếu còn. */
  projectUri?: string;
}
