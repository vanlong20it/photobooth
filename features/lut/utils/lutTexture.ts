import {
  AlphaType,
  ColorType,
  Skia,
  type SkImage,
} from '@shopify/react-native-skia';
import type { LutData } from '@/types/lut';

function clamp255(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v * 255)));
}

/**
 * Encode LUT 3D thành ảnh 2D để sample trong shader: các "slice" theo kênh lam
 * xếp ngang nhau. Kích thước ảnh = (N*N) × N; slice b tại cột [b*N, b*N+N),
 * trong slice: red theo x, green theo y.
 */
export function buildLutImage(lut: LutData): SkImage | null {
  const n = lut.size;
  const width = n * n;
  const height = n;
  const pixels = new Uint8Array(width * height * 4);

  for (let b = 0; b < n; b++) {
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < n; r++) {
        const di = ((b * n + g) * n + r) * 3;
        const px = b * n + r;
        const py = g;
        const pos = (py * width + px) * 4;
        pixels[pos] = clamp255(lut.data[di]);
        pixels[pos + 1] = clamp255(lut.data[di + 1]);
        pixels[pos + 2] = clamp255(lut.data[di + 2]);
        pixels[pos + 3] = 255;
      }
    }
  }

  const data = Skia.Data.fromBytes(pixels);
  return Skia.Image.MakeImage(
    {
      width,
      height,
      colorType: ColorType.RGBA_8888,
      alphaType: AlphaType.Opaque,
    },
    data,
    width * 4
  );
}

/** LUT đơn vị (không đổi màu), dùng làm child mặc định khi chưa chọn LUT. */
export function identityLut(size = 2): LutData {
  const n = size;
  const data = new Float32Array(n * n * n * 3);
  for (let b = 0; b < n; b++) {
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < n; r++) {
        const i = ((b * n + g) * n + r) * 3;
        data[i] = r / (n - 1);
        data[i + 1] = g / (n - 1);
        data[i + 2] = b / (n - 1);
      }
    }
  }
  return { size: n, data };
}

/**
 * Sinh LUT 3D bằng cách áp một hàm biến đổi màu lên lattice đơn vị. Dùng để
 * tạo các LUT built-in mà không cần file ngoài.
 */
export function generateLut(
  size: number,
  transform: (r: number, g: number, b: number) => [number, number, number]
): LutData {
  const n = size;
  const data = new Float32Array(n * n * n * 3);
  for (let b = 0; b < n; b++) {
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < n; r++) {
        const i = ((b * n + g) * n + r) * 3;
        const [or, og, ob] = transform(r / (n - 1), g / (n - 1), b / (n - 1));
        data[i] = Math.max(0, Math.min(1, or));
        data[i + 1] = Math.max(0, Math.min(1, og));
        data[i + 2] = Math.max(0, Math.min(1, ob));
      }
    }
  }
  return { size: n, data };
}
