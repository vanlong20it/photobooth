import type { LayoutSlot } from '@/types/layout';

/** Chiều cao khung (đơn vị) từ tỉ lệ khung. */
export function frameHeight(aspectRatio: number): number {
  return 1 / aspectRatio;
}

export interface GridOptions {
  columns: number;
  rows: number;
  /** Tỉ lệ khung (width / height) để suy ra chiều cao khung. */
  aspectRatio: number;
  /** Lề quanh khung (đơn vị theo chiều rộng). */
  padding: number;
  /** Khoảng cách giữa các ô (đơn vị theo chiều rộng). */
  spacing: number;
  /** Vùng chân khung dành riêng ở đáy (đơn vị theo chiều rộng), vd cho branding. */
  footer?: number;
}

/**
 * Sinh danh sách ô cho lưới đều `columns × rows`. Dùng trong file cấu hình
 * layout để khai báo declarative, tránh lặp phép tính toạ độ.
 * Ô được điền theo hàng (trái→phải, trên→xuống).
 */
export function gridSlots({
  columns,
  rows,
  aspectRatio,
  padding,
  spacing,
  footer = 0,
}: GridOptions): LayoutSlot[] {
  const fh = frameHeight(aspectRatio);
  const availW = 1 - 2 * padding - (columns - 1) * spacing;
  const availH = fh - 2 * padding - (rows - 1) * spacing - footer;
  const cellW = availW / columns;
  const cellH = availH / rows;

  const slots: LayoutSlot[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      slots.push({
        x: padding + col * (cellW + spacing),
        y: padding + row * (cellH + spacing),
        width: cellW,
        height: cellH,
      });
    }
  }
  return slots;
}

export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Chuyển một ô (hệ đơn vị) sang rect pixel theo chiều rộng khung px. */
export function slotToPixel(slot: LayoutSlot, frameWidthPx: number): PixelRect {
  return {
    x: slot.x * frameWidthPx,
    y: slot.y * frameWidthPx,
    width: slot.width * frameWidthPx,
    height: slot.height * frameWidthPx,
  };
}

export interface FittedSize {
  width: number;
  height: number;
}

/**
 * Tính kích thước pixel lớn nhất giữ đúng `aspectRatio` mà vẫn nằm gọn
 * trong khung chứa (maxWidth × maxHeight). Dùng để render preview.
 */
export function fitFrame(
  aspectRatio: number,
  maxWidth: number,
  maxHeight: number
): FittedSize {
  let width = maxWidth;
  let height = width / aspectRatio;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }
  return { width, height };
}
