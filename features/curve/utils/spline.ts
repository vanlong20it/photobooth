import type { CurvePoint } from '@/types/curve';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export type CurveSampler = (x: number) => number;

/**
 * Tạo hàm nội suy monotone-cubic (Fritsch–Carlson) từ danh sách điểm control.
 * Monotone → không "overshoot" (tránh cong lồi lõm giả) — phù hợp tone curve.
 * `pts` không cần sort trước; x,y ∈ [0,1]. Kết quả eval được clamp [0,1].
 */
export function makeCurveSampler(pts: CurvePoint[]): CurveSampler {
  const points = [...pts].sort((a, b) => a.x - b.x);
  const n = points.length;
  if (n === 0) return (x) => x;
  if (n === 1) {
    const y = clamp01(points[0].y);
    return () => y;
  }

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);

  // Secants (độ dốc từng đoạn).
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const h = xs[i + 1] - xs[i];
    d.push(h === 0 ? 0 : (ys[i + 1] - ys[i]) / h);
  }

  // Tangents ban đầu.
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = (d[i - 1] + d[i]) / 2;
  }

  // Điều chỉnh để giữ tính đơn điệu (Fritsch–Carlson).
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }

  return (x) => {
    if (x <= xs[0]) return clamp01(ys[0]);
    if (x >= xs[n - 1]) return clamp01(ys[n - 1]);
    let i = 0;
    while (i < n - 1 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    const y =
      h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
    return clamp01(y);
  };
}
