import type { HslBandConfig, HslKey } from '@/types/hsl';

/**
 * 8 dải màu chuẩn (kiểu Lightroom Color Mixer). `center` = hue chuẩn hoá 0..1
 * (Red 0°, Orange 30°, Yellow 60°, Green 120°, Aqua 180°, Blue 240°,
 * Purple 290°, Magenta 330°). Mỗi dải chỉnh Hue/Sat/Lum, mặc định 0 = không đổi.
 */
export const HSL_BANDS: readonly HslBandConfig[] = [
  {
    band: 'red',
    label: 'Đỏ',
    center: 0.0,
    color: '#E5484D',
    hueKey: 'hslRedH',
    satKey: 'hslRedS',
    lumKey: 'hslRedL',
    hueGradient: ['#E5488E', '#E5484D', '#E5794D'],
  },
  {
    band: 'orange',
    label: 'Cam',
    center: 0.08333,
    color: '#E5844D',
    hueKey: 'hslOrangeH',
    satKey: 'hslOrangeS',
    lumKey: 'hslOrangeL',
    hueGradient: ['#E5544D', '#E5844D', '#E5B44D'],
  },
  {
    band: 'yellow',
    label: 'Vàng',
    center: 0.16667,
    color: '#E5C84D',
    hueKey: 'hslYellowH',
    satKey: 'hslYellowS',
    lumKey: 'hslYellowL',
    hueGradient: ['#E5A44D', '#E5C84D', '#C8E54D'],
  },
  {
    band: 'green',
    label: 'Lục',
    center: 0.33333,
    color: '#46A758',
    hueKey: 'hslGreenH',
    satKey: 'hslGreenS',
    lumKey: 'hslGreenL',
    hueGradient: ['#8AD24A', '#46A758', '#2FB38A'],
  },
  {
    band: 'aqua',
    label: 'Lam lục',
    center: 0.5,
    color: '#2FB3B3',
    hueKey: 'hslAquaH',
    satKey: 'hslAquaS',
    lumKey: 'hslAquaL',
    hueGradient: ['#2FB37A', '#2FB3B3', '#2F8AD2'],
  },
  {
    band: 'blue',
    label: 'Lam',
    center: 0.66667,
    color: '#3E7BFA',
    hueKey: 'hslBlueH',
    satKey: 'hslBlueS',
    lumKey: 'hslBlueL',
    hueGradient: ['#3EB0E0', '#3E7BFA', '#6B4DE0'],
  },
  {
    band: 'purple',
    label: 'Tím',
    center: 0.80556,
    color: '#8A4DE0',
    hueKey: 'hslPurpleH',
    satKey: 'hslPurpleS',
    lumKey: 'hslPurpleL',
    hueGradient: ['#5A4DE0', '#8A4DE0', '#C24DE0'],
  },
  {
    band: 'magenta',
    label: 'Hồng',
    center: 0.91667,
    color: '#E24D9E',
    hueKey: 'hslMagentaH',
    satKey: 'hslMagentaS',
    lumKey: 'hslMagentaL',
    hueGradient: ['#E04DC2', '#E24D9E', '#E24D6E'],
  },
] as const;

/**
 * 24 khoá theo ĐÚNG thứ tự [Hue, Sat, Lum] của từng dải — dùng làm nguồn duy
 * nhất cho mảng uniform export (khớp thứ tự khai báo SkSL) và object uniform.
 */
export const HSL_KEYS: readonly HslKey[] = HSL_BANDS.flatMap((b) => [
  b.hueKey,
  b.satKey,
  b.lumKey,
]);
