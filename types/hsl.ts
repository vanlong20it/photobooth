/**
 * Kiểu dữ liệu cho HSL / Color Mixer (8 dải màu × Hue/Sat/Lum).
 * `key` trùng tên uniform trong editorShader để map 1:1. Prefix `hsl` để tránh
 * trùng với calibration (redHue/redSat...).
 */

export type HslBand =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'aqua'
  | 'blue'
  | 'purple'
  | 'magenta';

export type HslKey =
  | 'hslRedH' | 'hslRedS' | 'hslRedL'
  | 'hslOrangeH' | 'hslOrangeS' | 'hslOrangeL'
  | 'hslYellowH' | 'hslYellowS' | 'hslYellowL'
  | 'hslGreenH' | 'hslGreenS' | 'hslGreenL'
  | 'hslAquaH' | 'hslAquaS' | 'hslAquaL'
  | 'hslBlueH' | 'hslBlueS' | 'hslBlueL'
  | 'hslPurpleH' | 'hslPurpleS' | 'hslPurpleL'
  | 'hslMagentaH' | 'hslMagentaS' | 'hslMagentaL';

export interface HslBandConfig {
  band: HslBand;
  label: string;
  /** Tâm hue chuẩn hoá 0..1 (dùng cho trọng số trong shader). */
  center: number;
  /** Màu đại diện dải (cho UI + gradient). */
  color: string;
  hueKey: HslKey;
  satKey: HslKey;
  lumKey: HslKey;
  /** Dải màu cho slider Hue (trái→phải = kéo âm→dương). */
  hueGradient: string[];
}
