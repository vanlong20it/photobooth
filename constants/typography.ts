/**
 * Thang chữ dùng chung (class NativeWind) — Be Vietnam Pro, tối giản, rõ phân cấp.
 * Dùng: <Text className={TYPO.subtitle}>…</Text>
 */
export const TYPO = {
  /** Tiêu đề lớn ở màn hình chính (Home). */
  hero: 'text-3xl font-bold tracking-tight text-foreground',
  /** Tiêu đề màn hình (trên header). */
  title: 'text-lg font-semibold tracking-tight text-foreground',
  /** Mô tả phụ dưới tiêu đề. */
  subtitle: 'text-sm leading-5 text-muted-foreground',
  /** Nhãn nhóm/mục. */
  sectionLabel: 'text-sm font-semibold text-foreground',
  /** Nhãn nhóm dạng overline (chữ hoa, nhỏ). */
  overline: 'text-xs font-semibold uppercase tracking-wide text-muted-foreground',
  /** Chú thích nhỏ. */
  caption: 'text-xs text-muted-foreground',
} as const;
