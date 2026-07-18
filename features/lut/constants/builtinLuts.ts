import type { LutData } from '@/types/lut';
import { generateLut } from '@/features/lut/utils/lutTexture';

const LUT_SIZE = 17;
/** LUT lớn hơn cho Classic Negative để giữ chi tiết nhánh theo vùng sáng/tối. */
const FILM_LUT_SIZE = 33;

function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** smoothstep GLSL: nội suy mượt giữa edge0..edge1. */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

type Rgb = [number, number, number];

// ─── Mô phỏng film Fujifilm (port từ SkSL, biến đổi màu thuần) ───

function provia(r: number, g: number, b: number): Rgb {
  return [
    smoothstep(0, 1, r) * 1.02,
    smoothstep(0, 1, g) * 1.02,
    smoothstep(0, 1, b) * 1.02,
  ];
}

function velvia(r: number, g: number, b: number): Rgb {
  let cr = Math.min(1, r * 1.05);
  let cg = Math.min(1, g * 1.05);
  let cb = Math.min(1, b * 1.05);
  const luma = luminance(cr, cg, cb);
  cr = luma + (cr - luma) * 1.45;
  cg = luma + (cg - luma) * 1.45;
  cb = luma + (cb - luma) * 1.45;
  cg = Math.pow(Math.max(0, cg), 0.9);
  cb = Math.pow(Math.max(0, cb), 0.85);
  return [cr, cg, cb];
}

function astia(r: number, g: number, b: number): Rgb {
  let cr = Math.pow(r, 0.92);
  let cg = Math.pow(g, 0.92);
  const cb = Math.pow(b, 0.92);
  const skinWeight = Math.max(0, cr - cb) * (1 - Math.max(0, cg - cb));
  if (skinWeight > 0.1) {
    cr += 0.03;
    cg += 0.01;
  }
  const luma = luminance(cr, cg, cb);
  return [luma + (cr - luma) * 1.1, luma + (cg - luma) * 1.1, luma + (cb - luma) * 1.1];
}

function classicChrome(r: number, g: number, b: number): Rgb {
  let cr = Math.pow(r, 1.25);
  let cg = Math.pow(g, 1.25);
  let cb = Math.pow(b, 1.25);
  const luma = luminance(cr, cg, cb);
  cr = cr + (luma - cr) * 0.35;
  cg = cg + (luma - cg) * 0.35;
  cb = cb + (luma - cb) * 0.35;
  const blueWeight = Math.max(0, cb - Math.max(cr, cg));
  cg += blueWeight * 0.08;
  cb -= blueWeight * 0.1;
  return [cr, cg, cb];
}

function realaAce(r: number, g: number, b: number): Rgb {
  const f = (v: number) => smoothstep(-0.05, 1.05, v * 0.95 + 0.02);
  return [f(r), f(g), f(b)];
}

function nostalgicNeg(r: number, g: number, b: number): Rgb {
  const luma = luminance(r, g, b);
  return [
    Math.pow(r, 1.1) + luma * 0.05,
    Math.pow(g, 1.1) + luma * 0.02,
    Math.pow(b, 1.1) - luma * 0.04,
  ];
}

function eterna(r: number, g: number, b: number): Rgb {
  const luma = luminance(r, g, b);
  return [
    (r + (luma - r) * 0.2) * 0.85 + 0.08,
    (g + (luma - g) * 0.2) * 0.85 + 0.08,
    (b + (luma - b) * 0.2) * 0.85 + 0.08,
  ];
}

function bleachBypass(r: number, g: number, b: number): Rgb {
  const luma = luminance(r, g, b);
  const cr = r + (luma - r) * 0.75;
  const cg = g + (luma - g) * 0.75;
  const cb = b + (luma - b) * 0.75;
  return [
    Math.pow(smoothstep(0.05, 0.95, cr), 1.3),
    Math.pow(smoothstep(0.05, 0.95, cg), 1.3),
    Math.pow(smoothstep(0.05, 0.95, cb), 1.3),
  ];
}

function monochrome(r: number, g: number, b: number): Rgb {
  const gray = 0.299 * r + 0.587 * g + 0.114 * b;
  return [gray, gray, gray];
}

/**
 * Fujifilm "Classic Negative" — port từ thuật toán SkSL (biến đổi màu thuần).
 * Nén vùng tối, tách xử lý kênh xanh lá theo độ sáng (điểm đặc trưng), giảm
 * bão hoà xanh, và ám ấm/lạnh nhẹ theo sáng/tối.
 */
function classicNegative(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  // 1. Tăng tương phản vùng tối + cân chỉnh dải sáng
  let cr = Math.pow(r, 1.15) * 1.05 - 0.02;
  let cg = Math.pow(g, 1.15) * 1.05 - 0.02;
  let cb = Math.pow(b, 1.15) * 1.05 - 0.02;

  const luma = luminance(cr, cg, cb);

  // 2. Tách & xử lý riêng kênh xanh lá theo độ sáng
  const greenWeight = Math.max(0, cg - Math.max(cr, cb));
  if (greenWeight > 0) {
    if (luma > 0.5) {
      cr += greenWeight * 0.12;
      cg -= greenWeight * 0.05;
      cb -= greenWeight * 0.15;
    } else {
      cr -= greenWeight * 0.15;
      cg -= greenWeight * 0.02;
      cb += greenWeight * 0.18;
    }
    // Giảm bão hoà riêng vùng xanh (muted green) cho chất analog
    const greenLuma = luminance(cr, cg, cb);
    const m = greenWeight * 0.35;
    cr += (greenLuma - cr) * m;
    cg += (greenLuma - cg) * m;
    cb += (greenLuma - cb) * m;
  }

  // 3. Ám ấm ở vùng sáng, lạnh nhẹ ở vùng tối
  cr += (1 - luma) * 0.02;
  cb -= (1 - luma) * 0.01;

  return [cr, cg, cb];
}

export interface BuiltinLut {
  id: string;
  name: string;
  build: () => LutData;
}

/**
 * Bộ LUT dựng sẵn (sinh bằng code) để minh hoạ pipeline mà không cần file ngoài.
 * User có thể import thêm .cube (xem lutLibrary).
 */
export const BUILTIN_LUTS: readonly BuiltinLut[] = [
  {
    id: 'provia',
    name: 'PROVIA',
    build: () => generateLut(FILM_LUT_SIZE, provia),
  },
  {
    id: 'velvia',
    name: 'Velvia',
    build: () => generateLut(FILM_LUT_SIZE, velvia),
  },
  {
    id: 'astia',
    name: 'ASTIA',
    build: () => generateLut(FILM_LUT_SIZE, astia),
  },
  {
    id: 'classic-chrome',
    name: 'Classic Chrome',
    build: () => generateLut(FILM_LUT_SIZE, classicChrome),
  },
  {
    id: 'classic-negative',
    name: 'Classic Neg',
    build: () => generateLut(FILM_LUT_SIZE, classicNegative),
  },
  {
    id: 'reala-ace',
    name: 'Reala ACE',
    build: () => generateLut(FILM_LUT_SIZE, realaAce),
  },
  {
    id: 'nostalgic-neg',
    name: 'Nostalgic Neg',
    build: () => generateLut(FILM_LUT_SIZE, nostalgicNeg),
  },
  {
    id: 'eterna',
    name: 'ETERNA',
    build: () => generateLut(FILM_LUT_SIZE, eterna),
  },
  {
    id: 'bleach-bypass',
    name: 'Bleach Bypass',
    build: () => generateLut(FILM_LUT_SIZE, bleachBypass),
  },
  {
    id: 'monochrome',
    name: 'Mono',
    build: () => generateLut(FILM_LUT_SIZE, monochrome),
  },
  {
    id: 'teal-orange',
    name: 'Teal & Cam',
    build: () =>
      generateLut(LUT_SIZE, (r, g, b) => {
        const lum = luminance(r, g, b);
        const warm = lum;
        const cool = 1 - lum;
        return [
          r + 0.1 * warm - 0.02 * cool,
          g + 0.03 * warm + 0.02 * cool,
          b - 0.06 * warm + 0.1 * cool,
        ];
      }),
  },
  {
    id: 'warm-film',
    name: 'Warm Film',
    build: () =>
      generateLut(LUT_SIZE, (r, g, b) => [
        r * 0.95 + 0.06,
        g * 0.95 + 0.04,
        b * 0.9 + 0.03,
      ]),
  },
  {
    id: 'moody-blue',
    name: 'Moody',
    build: () =>
      generateLut(LUT_SIZE, (r, g, b) => {
        const lum = luminance(r, g, b);
        return [
          r * 0.92 + 0.02 * (1 - lum),
          g * 0.96,
          b * 1.06 + 0.04 * (1 - lum),
        ];
      }),
  },
] as const;

const BUILTIN_MAP = new Map(BUILTIN_LUTS.map((l) => [l.id, l]));

export function getBuiltinLut(id: string): BuiltinLut | undefined {
  return BUILTIN_MAP.get(id);
}
