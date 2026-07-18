import { Skia, type SkRuntimeEffect } from '@shopify/react-native-skia';

/** SkSL tối giản để preview LUT: chỉ áp LUT 3D lên ảnh (cường độ tối đa). */
const LUT_PREVIEW_SKSL = `
uniform shader image;
uniform shader lut;
uniform float lutSize;

half4 main(float2 xy) {
  half4 s = image.eval(xy);
  half3 c = s.rgb;
  float bColor = float(c.b) * (lutSize - 1.0);
  float bLow = floor(bColor);
  float bHigh = min(bLow + 1.0, lutSize - 1.0);
  float bFrac = bColor - bLow;
  float rx = float(c.r) * (lutSize - 1.0) + 0.5;
  float py = float(c.g) * (lutSize - 1.0) + 0.5;
  half3 loC = lut.eval(float2(bLow * lutSize + rx, py)).rgb;
  half3 hiC = lut.eval(float2(bHigh * lutSize + rx, py)).rgb;
  return half4(mix(loC, hiC, half(bFrac)), s.a);
}
`;

let cached: SkRuntimeEffect | null | undefined;

export function getLutPreviewEffect(): SkRuntimeEffect | null {
  if (cached === undefined) {
    cached = Skia.RuntimeEffect.Make(LUT_PREVIEW_SKSL);
  }
  return cached;
}
