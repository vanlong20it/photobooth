import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@/store/settings';

/**
 * Chuyển `colorMode` trong settings (light/dark/system) thành scheme cụ thể.
 * Khi ở 'system', bám theo OS và tự cập nhật khi người dùng đổi theme hệ thống.
 */
export function useResolvedColorScheme(): 'light' | 'dark' {
  const colorMode = useSettingsStore((s) => s.colorMode);
  const system = useColorScheme() ?? 'light';
  return colorMode === 'system' ? system : colorMode;
}
