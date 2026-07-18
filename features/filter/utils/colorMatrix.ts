/**
 * Tiện ích color matrix 4x5 (hàng RGBA, cột thứ 5 là bias trong không gian màu
 * chuẩn hoá 0..1). Dùng để dựng preset filter và blend cường độ.
 */

export const IDENTITY: number[] = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0,
];

/**
 * Nhân hai matrix: kết quả áp `b` trước rồi `a` (a ∘ b).
 * Coi hàng thứ 5 ngầm định là [0,0,0,0,1].
 */
export function multiply(a: number[], b: number[]): number[] {
  const out = new Array<number>(20).fill(0);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) {
        sum += a[row * 5 + k] * b[k * 5 + col];
      }
      if (col === 4) sum += a[row * 5 + 4];
      out[row * 5 + col] = sum;
    }
  }
  return out;
}

/** Ghép nhiều matrix: áp theo thứ tự truyền vào (mats[0] trước). */
export function compose(...mats: number[][]): number[] {
  return mats.reduce((acc, m) => multiply(m, acc), IDENTITY);
}

/** Độ bão hoà: s=1 giữ nguyên, s=0 thành xám. */
export function saturation(s: number): number[] {
  const lr = 0.213;
  const lg = 0.715;
  const lb = 0.072;
  const sr = (1 - s) * lr;
  const sg = (1 - s) * lg;
  const sb = (1 - s) * lb;
  return [
    sr + s, sg, sb, 0, 0,
    sr, sg + s, sb, 0, 0,
    sr, sg, sb + s, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

/** Tương phản quanh mức xám 0.5: c>1 tăng, c<1 giảm. */
export function contrast(c: number): number[] {
  const t = (1 - c) * 0.5;
  return [
    c, 0, 0, 0, t,
    0, c, 0, 0, t,
    0, 0, c, 0, t,
    0, 0, 0, 1, 0,
  ];
}

/** Độ sáng: cộng b (0..1) vào RGB. */
export function brightness(b: number): number[] {
  return [
    1, 0, 0, 0, b,
    0, 1, 0, 0, b,
    0, 0, 1, 0, b,
    0, 0, 0, 1, 0,
  ];
}

/** Nhiệt màu: t>0 ấm (tăng đỏ, giảm lam), t<0 lạnh. */
export function temperature(t: number): number[] {
  return [
    1 + t, 0, 0, 0, 0,
    0, 1, 0, 0, 0,
    0, 0, 1 - t, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

/** Tông màu (tint): g>0 ám xanh lá, g<0 ám hồng (magenta). */
export function tint(g: number): number[] {
  return [
    1, 0, 0, 0, 0,
    0, 1 + g, 0, 0, 0,
    0, 0, 1, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

/** Nhân từng kênh RGB. */
export function scaleRGB(r: number, g: number, b: number): number[] {
  return [
    r, 0, 0, 0, 0,
    0, g, 0, 0, 0,
    0, 0, b, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

/** Xám hoá (đen trắng). */
export function grayscale(): number[] {
  return saturation(0);
}

/**
 * Nội suy tuyến tính giữa hai matrix theo cường độ t (0..1). Chạy trên UI
 * thread (worklet) để cập nhật filter realtime khi kéo slider.
 */
export function lerpMatrix(from: number[], to: number[], t: number): number[] {
  'worklet';
  const out = new Array<number>(20);
  for (let i = 0; i < 20; i++) {
    out[i] = from[i] + (to[i] - from[i]) * t;
  }
  return out;
}
