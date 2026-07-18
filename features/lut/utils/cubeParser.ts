import type { LutData } from '@/types/lut';

/**
 * Mở rộng LUT 1D (N mục RGB, áp curve theo từng kênh độc lập) thành lattice 3D
 * để dùng chung shader với LUT 3D.
 */
function expand1DTo3D(values: number[], n: number): LutData {
  const data = new Float32Array(n * n * n * 3);
  for (let b = 0; b < n; b++) {
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < n; r++) {
        const i = ((b * n + g) * n + r) * 3;
        data[i] = values[r * 3];
        data[i + 1] = values[g * 3 + 1];
        data[i + 2] = values[b * 3 + 2];
      }
    }
  }
  return { size: n, data };
}

/**
 * Parse nội dung file Adobe `.cube` (LUT 1D hoặc 3D) thành `LutData`.
 * Bỏ qua comment (#), TITLE và DOMAIN_*; đọc LUT_3D_SIZE / LUT_1D_SIZE và
 * các dòng dữ liệu "R G B".
 */
export function parseCube(text: string): LutData {
  const lines = text.split(/\r?\n/);
  let size3d = 0;
  let size1d = 0;
  let title: string | undefined;
  const values: number[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;

    if (line.startsWith('TITLE')) {
      const m = line.match(/"([^"]*)"/);
      if (m) title = m[1];
      continue;
    }
    if (line.startsWith('LUT_3D_SIZE')) {
      size3d = parseInt(line.split(/\s+/)[1], 10);
      continue;
    }
    if (line.startsWith('LUT_1D_SIZE')) {
      size1d = parseInt(line.split(/\s+/)[1], 10);
      continue;
    }
    if (line.startsWith('DOMAIN_') || line.startsWith('LUT_')) continue;
    // Bỏ qua mọi keyword chữ cái khác.
    if (/^[A-Za-z_]/.test(line)) continue;

    const parts = line.split(/\s+/).map(Number);
    if (parts.length >= 3 && parts.slice(0, 3).every((n) => !Number.isNaN(n))) {
      values.push(parts[0], parts[1], parts[2]);
    }
  }

  if (size3d > 1) {
    const expected = size3d * size3d * size3d * 3;
    if (values.length < expected) {
      throw new Error('File .cube 3D thiếu dữ liệu.');
    }
    return {
      size: size3d,
      data: Float32Array.from(values.slice(0, expected)),
      title,
    };
  }

  if (size1d > 1) {
    if (values.length < size1d * 3) {
      throw new Error('File .cube 1D thiếu dữ liệu.');
    }
    return { ...expand1DTo3D(values, size1d), title };
  }

  throw new Error('Không nhận diện được kích thước LUT trong file .cube.');
}
