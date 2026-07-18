import type { PhotoLayout } from '@/types/layout';
import type { PhotoCount } from '@/types/settings';
import { gridSlots } from '@/features/layout/utils/geometry';

const WHITE = '#FFFFFF';

interface GridLayoutConfig {
  id: string;
  name: string;
  columns: number;
  rows: number;
  aspectRatio: number;
  padding: number;
  spacing: number;
  footer?: number;
  background?: string;
}

/**
 * Dựng một layout dạng lưới đều từ config. Số ô = columns * rows và phải
 * nằm trong 1..4 (PhotoCount). Giữ registry declarative, không lặp phép tính.
 */
function makeGridLayout(cfg: GridLayoutConfig): PhotoLayout {
  const photoCount = (cfg.columns * cfg.rows) as PhotoCount;
  return {
    id: cfg.id,
    name: cfg.name,
    photoCount,
    aspectRatio: cfg.aspectRatio,
    padding: cfg.padding,
    spacing: cfg.spacing,
    background: cfg.background ?? WHITE,
    columns: cfg.columns,
    rows: cfg.rows,
    footer: cfg.footer ?? 0,
    slots: gridSlots({
      columns: cfg.columns,
      rows: cfg.rows,
      aspectRatio: cfg.aspectRatio,
      padding: cfg.padding,
      spacing: cfg.spacing,
      footer: cfg.footer,
    }),
  };
}

/**
 * Registry layout. Thêm layout mới = thêm một object config ở đây, không cần
 * sửa logic render/preview/merge (đều đọc từ `slots`).
 */
export const LAYOUTS: readonly PhotoLayout[] = [
  makeGridLayout({
    id: 'single',
    name: '1 Ảnh',
    columns: 1,
    rows: 1,
    aspectRatio: 1,
    padding: 0.06,
    spacing: 0,
  }),
  makeGridLayout({
    id: 'vertical-2',
    name: '2 Dọc',
    columns: 1,
    rows: 2,
    aspectRatio: 3 / 4,
    padding: 0.06,
    spacing: 0.05,
  }),
  makeGridLayout({
    id: 'horizontal-2',
    name: '2 Ngang',
    columns: 2,
    rows: 1,
    aspectRatio: 4 / 3,
    padding: 0.06,
    spacing: 0.05,
  }),
  makeGridLayout({
    id: 'grid-4',
    name: '4 Ô',
    columns: 2,
    rows: 2,
    aspectRatio: 1,
    padding: 0.06,
    spacing: 0.05,
  }),
  makeGridLayout({
    id: 'film-strip-4',
    name: 'Film Strip',
    columns: 1,
    rows: 4,
    aspectRatio: 1 / 3,
    padding: 0.08,
    spacing: 0.05,
    footer: 0.16,
  }),
  makeGridLayout({
    id: 'passport-4',
    name: 'Passport',
    columns: 2,
    rows: 2,
    aspectRatio: 3 / 4,
    padding: 0.04,
    spacing: 0.03,
  }),
  makeGridLayout({
    id: 'instagram-3',
    name: 'Instagram',
    columns: 1,
    rows: 3,
    aspectRatio: 4 / 5,
    padding: 0.05,
    spacing: 0.035,
    footer: 0.1,
  }),
] as const;

/** Layout mặc định khi chưa chọn. */
export const DEFAULT_LAYOUT_ID = 'grid-4';

/** Tra layout theo id. */
export function getLayoutById(id: string): PhotoLayout | undefined {
  return LAYOUTS.find((l) => l.id === id);
}
