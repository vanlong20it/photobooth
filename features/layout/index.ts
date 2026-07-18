/** Public API của Layout Engine. */
export { LayoutSelectGrid } from '@/features/layout/components/LayoutSelectGrid';
export { LayoutPreview } from '@/features/layout/components/LayoutPreview';
export {
  LAYOUTS,
  DEFAULT_LAYOUT_ID,
  getLayoutById,
} from '@/features/layout/constants/layouts';
export {
  fitFrame,
  gridSlots,
  slotToPixel,
  frameHeight,
} from '@/features/layout/utils/geometry';
export type { PixelRect, FittedSize } from '@/features/layout/utils/geometry';
