import { Skia, type SkRuntimeEffect } from '@shopify/react-native-skia';

/**
 * SkSL cho pipeline editor hợp nhất (Phase 5–7):
 *   nguồn → detail (sharpness/clarity/blur) → color adjustments →
 *   filter color matrix → LUT 3D → vignette → grain.
 * Mọi tham số là uniform, blend/điều chỉnh trên UI thread → realtime.
 */
export const EDITOR_SKSL = `
uniform shader image;
uniform shader lut;
uniform shader curveLut;
uniform float4x4 colorMat;
uniform float4 colorBias;
uniform float lutSize;
uniform float lutIntensity;
uniform float2 resolution;
uniform float exposure;
uniform float brightness;
uniform float contrast;
uniform float saturationAdj;
uniform float temperature;
uniform float tintAdj;
uniform float highlights;
uniform float shadows;
uniform float whites;
uniform float blacks;
uniform float vibrance;
uniform float sharpness;
uniform float clarity;
uniform float blurAmt;
uniform float grain;
uniform float vignette;
uniform float shadowTint;
uniform float redHue;
uniform float redSat;
uniform float greenHue;
uniform float greenSat;
uniform float blueHue;
uniform float blueSat;
uniform float hslRedH;
uniform float hslRedS;
uniform float hslRedL;
uniform float hslOrangeH;
uniform float hslOrangeS;
uniform float hslOrangeL;
uniform float hslYellowH;
uniform float hslYellowS;
uniform float hslYellowL;
uniform float hslGreenH;
uniform float hslGreenS;
uniform float hslGreenL;
uniform float hslAquaH;
uniform float hslAquaS;
uniform float hslAquaL;
uniform float hslBlueH;
uniform float hslBlueS;
uniform float hslBlueL;
uniform float hslPurpleH;
uniform float hslPurpleS;
uniform float hslPurpleL;
uniform float hslMagentaH;
uniform float hslMagentaS;
uniform float hslMagentaL;
uniform float maskMode;
uniform float maskCenter;
uniform float curveActive;

half lum3(half3 c) { return dot(c, half3(0.2126, 0.7152, 0.0722)); }

half3 rgb2hsv(half3 c) {
  half4 K = half4(0.0, -1.0/3.0, 2.0/3.0, -1.0);
  half4 p = mix(half4(c.bg, K.wz), half4(c.gb, K.xy), step(c.b, c.g));
  half4 q = mix(half4(p.xyw, c.r), half4(c.r, p.yzx), step(p.x, c.r));
  half d = q.x - min(q.w, q.y);
  half e = 1.0e-4; // half không biểu diễn được 1e-10 (underflow về 0)
  return half3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

half3 hsv2rgb(half3 c) {
  half4 K = half4(1.0, 2.0/3.0, 1.0/3.0, 3.0);
  half3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

// Trọng số quanh một hue tâm (vòng tròn), gaussian mềm.
half hueWeight(half h, half center) {
  half dd = abs(h - center);
  dd = min(dd, 1.0 - dd);
  return half(exp(-(float(dd) * float(dd)) / (2.0 * 0.16 * 0.16)));
}

// Trọng số hẹp hơn cho 8 dải HSL (các dải gần nhau hơn calibration).
half bandWeight(half h, half center) {
  half dd = abs(h - center);
  dd = min(dd, 1.0 - dd);
  return half(exp(-(float(dd) * float(dd)) / (2.0 * 0.055 * 0.055)));
}

half3 srcAt(float2 p) { return image.eval(p).rgb; }

half3 blur9(float2 p, float r) {
  half3 s = half3(0.0);
  s += srcAt(p + float2(-r, -r));
  s += srcAt(p + float2(0.0, -r));
  s += srcAt(p + float2(r, -r));
  s += srcAt(p + float2(-r, 0.0));
  s += srcAt(p);
  s += srcAt(p + float2(r, 0.0));
  s += srcAt(p + float2(-r, r));
  s += srcAt(p + float2(0.0, r));
  s += srcAt(p + float2(r, r));
  return s / 9.0;
}

half3 lutLookup(half3 c) {
  float bColor = float(c.b) * (lutSize - 1.0);
  float bLow = floor(bColor);
  float bHigh = min(bLow + 1.0, lutSize - 1.0);
  float bFrac = bColor - bLow;
  float rx = float(c.r) * (lutSize - 1.0) + 0.5;
  float py = float(c.g) * (lutSize - 1.0) + 0.5;
  half3 loC = lut.eval(float2(bLow * lutSize + rx, py)).rgb;
  half3 hiC = lut.eval(float2(bHigh * lutSize + rx, py)).rgb;
  return mix(loC, hiC, half(bFrac));
}

half4 main(float2 xy) {
  half4 srcPix = image.eval(xy);
  half3 c = srcPix.rgb;

  // Detail
  if (sharpness > 0.0) {
    c = c + (c - blur9(xy, 1.5)) * half(sharpness);
  }
  if (clarity > 0.0) {
    c = c + (c - blur9(xy, 6.0)) * half(clarity * 0.5);
  }
  if (blurAmt > 0.0) {
    c = mix(c, blur9(xy, 1.0 + blurAmt * 8.0), half(blurAmt));
  }

  // Color calibration (shadow tint + hue/sat cho 3 primary)
  {
    half sw = half(smoothstep(0.5, 0.0, float(lum3(c))));
    c.g = c.g + half(shadowTint * 0.1) * sw;
    c.r = c.r - half(shadowTint * 0.05) * sw;
    c.b = c.b - half(shadowTint * 0.05) * sw;
    // Chỉ chuyển HSV khi có chỉnh primary (tránh round-trip + trôi màu do half).
    half calibActive = abs(redHue) + abs(redSat) + abs(greenHue) +
      abs(greenSat) + abs(blueHue) + abs(blueSat);
    if (calibActive > 0.0) {
      half3 hsv = rgb2hsv(clamp(c, 0.0, 1.0));
      half wr = hueWeight(hsv.x, 0.0);
      half wg = hueWeight(hsv.x, 0.33333);
      half wb = hueWeight(hsv.x, 0.66667);
      half hueShift = (redHue * wr + greenHue * wg + blueHue * wb) * 0.08;
      half satScale = 1.0 + (redSat * wr + greenSat * wg + blueSat * wb);
      hsv.x = fract(hsv.x + hueShift);
      hsv.y = clamp(hsv.y * satScale, 0.0, 1.0);
      c = hsv2rgb(hsv);
    }
  }

  // Exposure & brightness
  c = c * half(pow(2.0, exposure));
  c = c + half(brightness * 0.3);

  // Highlights / shadows / whites / blacks
  half L = lum3(c);
  c = c + half(highlights * 0.2) * half(smoothstep(0.5, 1.0, float(L)));
  c = c + half(shadows * 0.2) * half(smoothstep(0.5, 0.0, float(L)));
  c = c + half(whites * 0.15) * half(smoothstep(0.7, 1.0, float(L)));
  c = c + half(blacks * 0.15) * half(smoothstep(0.3, 0.0, float(L)));

  // Contrast
  c = (c - half3(0.5)) * half(1.0 + contrast) + half3(0.5);

  // Temperature & tint
  c.r = c.r + half(temperature * 0.1);
  c.b = c.b - half(temperature * 0.1);
  c.g = c.g + half(tintAdj * 0.1);

  // Tone curve (master + R/G/B đã bake vào texture 256x1) — bỏ qua khi identity
  if (curveActive > 0.5) {
    c = clamp(c, 0.0, 1.0);
    c.r = curveLut.eval(float2(float(c.r) * 255.0 + 0.5, 0.5)).r;
    c.g = curveLut.eval(float2(float(c.g) * 255.0 + 0.5, 0.5)).g;
    c.b = curveLut.eval(float2(float(c.b) * 255.0 + 0.5, 0.5)).b;
  }

  // Saturation
  c = mix(half3(lum3(c)), c, half(1.0 + saturationAdj));

  // Vibrance
  half mx = max(max(c.r, c.g), c.b);
  half mn = min(min(c.r, c.g), c.b);
  half sat = mx - mn;
  c = mix(half3(lum3(c)), c, half(1.0) + half(vibrance) * (half(1.0) - sat));

  // HSL color mixer (8 dải màu: Hue/Sat/Lum theo trọng số hue)
  {
    half hslAct =
      abs(hslRedH) + abs(hslRedS) + abs(hslRedL) +
      abs(hslOrangeH) + abs(hslOrangeS) + abs(hslOrangeL) +
      abs(hslYellowH) + abs(hslYellowS) + abs(hslYellowL) +
      abs(hslGreenH) + abs(hslGreenS) + abs(hslGreenL) +
      abs(hslAquaH) + abs(hslAquaS) + abs(hslAquaL) +
      abs(hslBlueH) + abs(hslBlueS) + abs(hslBlueL) +
      abs(hslPurpleH) + abs(hslPurpleS) + abs(hslPurpleL) +
      abs(hslMagentaH) + abs(hslMagentaS) + abs(hslMagentaL);
    if (hslAct > 0.0) {
      half3 hsv = rgb2hsv(clamp(c, 0.0, 1.0));
      half hh = hsv.x;
      half wRed = bandWeight(hh, 0.0);
      half wOra = bandWeight(hh, 0.08333);
      half wYel = bandWeight(hh, 0.16667);
      half wGre = bandWeight(hh, 0.33333);
      half wAqu = bandWeight(hh, 0.5);
      half wBlu = bandWeight(hh, 0.66667);
      half wPur = bandWeight(hh, 0.80556);
      half wMag = bandWeight(hh, 0.91667);
      half hShift = hslRedH * wRed + hslOrangeH * wOra + hslYellowH * wYel +
        hslGreenH * wGre + hslAquaH * wAqu + hslBlueH * wBlu +
        hslPurpleH * wPur + hslMagentaH * wMag;
      half sAcc = hslRedS * wRed + hslOrangeS * wOra + hslYellowS * wYel +
        hslGreenS * wGre + hslAquaS * wAqu + hslBlueS * wBlu +
        hslPurpleS * wPur + hslMagentaS * wMag;
      half lAcc = hslRedL * wRed + hslOrangeL * wOra + hslYellowL * wYel +
        hslGreenL * wGre + hslAquaL * wAqu + hslBlueL * wBlu +
        hslPurpleL * wPur + hslMagentaL * wMag;
      hsv.x = fract(hsv.x + hShift * 0.08);
      hsv.y = clamp(hsv.y * (1.0 + sAcc), 0.0, 1.0);
      hsv.z = clamp(hsv.z * (1.0 + lAcc * 0.5), 0.0, 1.0);
      c = hsv2rgb(hsv);
    }
  }

  c = clamp(c, 0.0, 1.0);

  // Filter color matrix
  float4 fm = colorMat * float4(c, srcPix.a) + colorBias;
  fm = clamp(fm, 0.0, 1.0);
  c = half3(fm.rgb);

  // LUT — bỏ qua 2 texture tap khi chưa chọn LUT
  if (lutIntensity > 0.0) {
    c = mix(c, lutLookup(c), half(lutIntensity));
  }

  // Vignette
  if (vignette > 0.0) {
    float2 uv = xy / resolution;
    float dist = length(uv - float2(0.5)) * 1.41421356;
    c = c * half(1.0 - vignette * smoothstep(0.4, 1.0, dist));
  }

  // Grain
  if (grain > 0.0) {
    float n = fract(sin(dot(xy, float2(12.9898, 78.233))) * 43758.5453);
    c = c + half((n - 0.5) * grain * 0.15);
  }

  c = clamp(c, 0.0, 1.0);

  // Preview vùng bị tác động (chỉ khi đang kéo slider màu / điểm curve): giữ
  // màu vùng ảnh hưởng, làm mờ + tối phần còn lại.
  if (maskMode > 0.5) {
    half w = 0.0;
    if (maskMode < 1.5) {
      // 1: HSL band hẹp (chỉ mode này + mode 3 mới cần hue → rgb2hsv)
      w = bandWeight(rgb2hsv(c).x, half(maskCenter));
    } else if (maskMode < 2.5) {
      // 2: curve theo luminance (tông gần điểm đang kéo)
      half Lm = lum3(c);
      half dd = Lm - half(maskCenter);
      w = half(exp(-(float(dd) * float(dd)) / (2.0 * 0.12 * 0.12)));
    } else if (maskMode < 3.5) {
      // 3: calibration primary (band rộng)
      w = hueWeight(rgb2hsv(c).x, half(maskCenter));
    } else {
      // 4: shadow tint (vùng tối)
      w = half(smoothstep(0.5, 0.0, float(lum3(c))));
    }
    w = clamp(w, 0.0, 1.0);
    half3 dim = half3(lum3(c)) * 0.3;
    c = mix(dim, c, w);
  }

  return half4(c, srcPix.a);
}
`;

let cachedEffect: SkRuntimeEffect | null | undefined;

/** Tạo (một lần) runtime effect của editor; trả null nếu SkSL lỗi biên dịch. */
export function getEditorEffect(): SkRuntimeEffect | null {
  if (cachedEffect === undefined) {
    cachedEffect = Skia.RuntimeEffect.Make(EDITOR_SKSL);
  }
  return cachedEffect;
}

/**
 * Chuyển color matrix 4x5 (row-major) → float4x4 (column-major) + float4 bias
 * cho uniform SkSL. Worklet để chạy trên UI thread.
 */
export function matrixToShaderCols(m: number[]): {
  colorMat: number[];
  colorBias: number[];
} {
  'worklet';
  return {
    colorMat: [
      m[0], m[5], m[10], m[15],
      m[1], m[6], m[11], m[16],
      m[2], m[7], m[12], m[17],
      m[3], m[8], m[13], m[18],
    ],
    colorBias: [m[4], m[9], m[14], m[19]],
  };
}
