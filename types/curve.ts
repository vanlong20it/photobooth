/** Kiểu dữ liệu cho Tone Curve (Master + R/G/B). */

export type CurveChannel = 'master' | 'red' | 'green' | 'blue';

export interface CurvePoint {
  /** Toạ độ chuẩn hoá 0..1: x = input (tông vào), y = output (tông ra). */
  x: number;
  y: number;
}
