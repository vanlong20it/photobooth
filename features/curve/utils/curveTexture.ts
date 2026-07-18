import {
  AlphaType,
  ColorType,
  Skia,
  type SkImage,
} from '@shopify/react-native-skia';
import type { CurvePoint } from '@/types/curve';
import { makeCurveSampler } from '@/features/curve/utils/spline';

/** Số mẫu của texture curve (256 mức, khớp phạm vi 8-bit). */
const N = 256;

export interface CurvePointsByChannel {
  master: CurvePoint[];
  red: CurvePoint[];
  green: CurvePoint[];
  blue: CurvePoint[];
}

function to255(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v * 255)));
}

/** Đường thẳng đơn vị (0,0)→(1,1). Tạo mảng mới mỗi lần gọi (không share ref). */
function identityLine(): CurvePoint[] {
  return [
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ];
}

export function defaultCurvePoints(): CurvePointsByChannel {
  return {
    master: identityLine(),
    red: identityLine(),
    green: identityLine(),
    blue: identityLine(),
  };
}

/**
 * Bake 4 đường cong (master + R/G/B) thành 1 texture RGBA 256×1 để sample trong
 * shader. Master áp TRƯỚC, rồi tới per-channel:
 *   pixel[x] = [curveR(master(x)), curveG(master(x)), curveB(master(x)), 255].
 */
export function buildCurveImage(points: CurvePointsByChannel): SkImage | null {
  const master = makeCurveSampler(points.master);
  const r = makeCurveSampler(points.red);
  const g = makeCurveSampler(points.green);
  const b = makeCurveSampler(points.blue);

  const pixels = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) {
    const m = master(i / (N - 1));
    pixels[i * 4] = to255(r(m));
    pixels[i * 4 + 1] = to255(g(m));
    pixels[i * 4 + 2] = to255(b(m));
    pixels[i * 4 + 3] = 255;
  }

  const data = Skia.Data.fromBytes(pixels);
  return Skia.Image.MakeImage(
    {
      width: N,
      height: 1,
      colorType: ColorType.RGBA_8888,
      alphaType: AlphaType.Opaque,
    },
    data,
    N * 4
  );
}

/** Texture curve đơn vị (không đổi màu), dùng làm mặc định. */
export function identityCurveImage(): SkImage | null {
  return buildCurveImage(defaultCurvePoints());
}
