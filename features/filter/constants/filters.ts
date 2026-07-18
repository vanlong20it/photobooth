import type { FilterPreset } from '@/types/filter';
import {
  brightness,
  compose,
  contrast,
  grayscale,
  IDENTITY,
  saturation,
  scaleRGB,
  temperature,
  tint,
} from '@/features/filter/utils/colorMatrix';

/**
 * Registry preset filter (config-driven). Mỗi preset ghép từ các builder color
 * matrix. Thêm filter mới = thêm một entry ở đây, không cần sửa render/strip.
 * Danh sách theo docs Phase 6 + tuỳ chọn "Gốc" để hoàn tác.
 */
export const FILTERS: readonly FilterPreset[] = [
  { id: 'original', name: 'Gốc', matrix: IDENTITY },
  {
    id: 'natural',
    name: 'Natural',
    matrix: compose(contrast(1.05), saturation(1.06), temperature(0.02)),
  },
  {
    id: 'soft',
    name: 'Soft',
    matrix: compose(contrast(0.92), saturation(0.95), brightness(0.03)),
  },
  {
    id: 'korean',
    name: 'Korean',
    matrix: compose(
      brightness(0.06),
      contrast(0.95),
      saturation(0.9),
      temperature(0.05)
    ),
  },
  {
    id: 'vintage',
    name: 'Vintage',
    matrix: compose(
      saturation(0.7),
      contrast(0.9),
      temperature(0.08),
      scaleRGB(1.05, 1.0, 0.9)
    ),
  },
  {
    id: 'classic',
    name: 'Classic',
    matrix: compose(contrast(1.12), saturation(1.05)),
  },
  {
    id: 'warm',
    name: 'Warm',
    matrix: compose(temperature(0.12), brightness(0.02)),
  },
  {
    id: 'cool',
    name: 'Cool',
    matrix: compose(temperature(-0.12), brightness(0.02)),
  },
  {
    id: 'film',
    name: 'Film',
    matrix: compose(
      saturation(0.88),
      contrast(1.06),
      temperature(-0.03),
      tint(0.02)
    ),
  },
  {
    id: 'matte',
    name: 'Matte',
    matrix: compose(contrast(0.88), brightness(0.05), saturation(0.92)),
  },
  {
    id: 'fade',
    name: 'Fade',
    matrix: compose(contrast(0.82), brightness(0.06), saturation(0.9)),
  },
  {
    id: 'bright',
    name: 'Bright',
    matrix: compose(brightness(0.1), contrast(1.04), saturation(1.02)),
  },
  {
    id: 'portrait',
    name: 'Portrait',
    matrix: compose(
      saturation(1.05),
      temperature(0.04),
      contrast(1.02),
      brightness(0.03)
    ),
  },
  {
    id: 'cream',
    name: 'Cream',
    matrix: compose(temperature(0.08), brightness(0.05), saturation(0.95)),
  },
  {
    id: 'bw',
    name: 'B&W',
    matrix: compose(grayscale(), contrast(1.08)),
  },
] as const;

/** Filter mặc định. */
export const DEFAULT_FILTER_ID = 'original';
